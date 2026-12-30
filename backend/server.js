require("dotenv").config();

// --- DNS Fix (querySrv ECONNREFUSED on some Windows/Jio setups) ---
// Force Node to use public DNS servers and prefer IPv4.
const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
dns.setDefaultResultOrder("ipv4first");

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const passport = require("./config/passport");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Message = require("./models/Message");
const { canViewProject } = require("./utils/projectVisibility");
const path = require("path");
const watchlistRoutes = require('./routes/Watchlistroutes');

// --- Environment Variable Checks ---
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("Missing MONGO_URI or JWT_SECRET in .env");
  process.exit(1);
}

const app = express();
app.set("trust proxy", 1);
const server = http.createServer(app);

// --- CORS Configuration ---
const corsOptions = {
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:3000",
    process.env.FRONTEND_URL,
  ].filter(Boolean),
  credentials: true,
};

const io = new Server(server, {
  cors: corsOptions,
});
module.exports = { app, server, io };
// Expose io to req.app.get('io') for use in other routes
app.set("io", io);

// --- Security & Utility Middleware ---
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

// Serve static files from the 'public' directory (for default images)
app.use(express.static(path.join(__dirname, "public")));

app.use(cors(corsOptions));
app.use(compression());
app.use(express.json({ limit: "10kb" }));
app.use(passport.initialize());

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// --- Rate Limiting ---
// One dashboard load makes about 20 requests
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  message: { message: "Too many requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: "Too many login attempts, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

// --- Input Sanitization ---
const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== "object") return;
  for (const key of Object.keys(obj)) {
    if (/[$.]/.test(key)) {
      delete obj[key];
    } else {
      sanitizeObject(obj[key]);
    }
  }
};

app.use((req, res, next) => {
  try {
    if (req.body && typeof req.body === "object") {
      sanitizeObject(req.body);
    }
    if (req.params && typeof req.params === "object") {
      sanitizeObject(req.params);
    }
  } catch (err) {
    console.error("Sanitize Error:", err);
  }
  next();
});

// --- Base & Health Check Routes ---
app.get("/", (req, res) => {
  res.json({ message: "Evolve API running", version: "1.0.0" });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: process.uptime(),
  });
});

// Cold Start Fix endpoint for cron-job.org / UptimeRobot
app.get("/api/health", (req, res) => {
  res.status(200).send("Server is awake");
});

// --- Routes ---
app.use("/api/", apiLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/demo", authLimiter);
app.use('/api/watchlist', watchlistRoutes);

app.use('/api/ai', require('./routes/ai'));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/users"));
app.use("/api/projects", require("./routes/projects"));
app.use("/api/messages", require("./routes/messages"));
app.use("/api/connections", require("./routes/connections"));
app.use('/api/projects/:id/comments', require('./routes/comments'));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/learning-goals", require("./routes/learningGoals"));
app.use("/api/notes", require("./routes/notes"));
app.use("/api/applications", require("./routes/applications"));
app.use("/api/pulse", require("./routes/pulseRoutes"));
app.use("/api/feedback", require("./routes/feedbackRoutes"));


// Catch-all 404 handler modified to pass to global error handler
app.use((req, res, next) => {
  const error = new Error(`Route ${req.originalUrl} not found`);
  res.status(404);
  next(error);
});

// Global error handler
app.use(require("./middleware/errorHandler"));

// --- Socket.io Auth Middleware ---
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error("No token"));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.userId;
    socket.isDemo = Boolean(decoded.isDemo);
    next();
  } catch (err) {
    next(new Error("Invalid token"));
  }
});

// --- Socket.io Events ---
io.on("connection", (socket) => {
  // Use the userId from the auth middleware
  if (socket.userId) {
    socket.join(socket.userId);
  }

  // --- Existing Messaging Logic ---
  socket.on("send_message", async ({ recipientId, content }) => {
    if (socket.isDemo) return;
    try {
      const message = new Message({
        sender: socket.userId,
        recipient: recipientId,
        content: content.trim(),
      });
      await message.save();
      await message.populate("sender recipient", "name profileImage");

      io.to(recipientId).emit("message_received", message);
      socket.emit("message_sent", message);
    } catch (err) {
      console.error("Socket send error:", err);
    }
  });

  // --- Existing Typing Logic ---
  socket.on("typing", ({ recipientId }) => {
    if (socket.isDemo) return;
    io.to(recipientId).emit("user_typing", { userId: socket.userId });
  });

  socket.on("stop_typing", ({ recipientId }) => {
    if (socket.isDemo) return;
    io.to(recipientId).emit("user_stop_typing", { userId: socket.userId });
  });

  // --- Existing Project Logic ---
  socket.on("join_project", async (projectId) => {
    try {
      if (await canViewProject(projectId, socket.userId)) {
        socket.join(`project:${projectId}`);
      }
    } catch (err) {
      console.error("Join project error:", err.message);
    }
  });

  socket.on("leave_project", (projectId) => {
    socket.leave(`project:${projectId}`);
  });
});

// Only connect and listen when started directly, so tests can import the app
if (require.main === module) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log("MongoDB connected");
      if (process.env.DEMO_MODE === "true") {
        require("./demo/seed")()
          .then(() => console.log("Demo data ready"))
          .catch((err) => console.error("Demo seed failed:", err.message));
      }
    })
    .catch((err) => {
      console.error("DB Error:", err.message);
      process.exit(1);
    });

  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}
