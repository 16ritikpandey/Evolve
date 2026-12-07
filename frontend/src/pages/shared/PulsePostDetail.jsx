import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { pulseAPI } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronUp,
  MessageSquare,
  ArrowLeft,
  Send,
  CheckCircle2,
  Clock,
  Loader2,
  ExternalLink,
  Zap,
  HelpCircle,
  Trophy,
  Megaphone,
  Tag,
  BrainCircuit,
  Activity,
  Trash2,
  Users,
  TrendingUp
} from 'lucide-react';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const timeAgo = (date) => {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60)    return `${Math.floor(diff)}s ago`;
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

// ─── Type meta (consistent with PulseFeed) ───────────────────────────────────

const TYPE_META = {
  update:       { label: "BUILD",    color: "#e87315", dim: "rgba(232,115,21,0.08)",  border: "rgba(232,115,21,0.25)",  icon: Zap        },
  help:         { label: "HELP",     color: "#f43f5e", dim: "rgba(244,63,94,0.08)",   border: "rgba(244,63,94,0.25)",   icon: HelpCircle },
  milestone:    { label: "WIN",      color: "#22c55e", dim: "rgba(34,197,94,0.08)",   border: "rgba(34,197,94,0.25)",   icon: Trophy     },
  feedback:     { label: "FEEDBACK", color: "#818cf8", dim: "rgba(129,140,248,0.08)", border: "rgba(129,140,248,0.25)", icon: MessageSquare },
  office_hours: { label: "HOURS",    color: "#eab308", dim: "rgba(234,179,8,0.08)",   border: "rgba(234,179,8,0.25)",   icon: Users      },
  insight:      { label: "INSIGHT",  color: "#818cf8", dim: "rgba(129,140,248,0.08)", border: "rgba(129,140,248,0.25)", icon: BrainCircuit },
  thesis:       { label: "THESIS",   color: "#22c55e", dim: "rgba(34,197,94,0.08)",   border: "rgba(34,197,94,0.25)",   icon: TrendingUp },
  question:     { label: "GENERAL",  color: "#94a3b8", dim: "rgba(148,163,184,0.06)", border: "rgba(148,163,184,0.2)",  icon: Megaphone  },
};

// ─── ReplyCard ────────────────────────────────────────────────────────────────

const ReplyCard = ({ reply, index, canAccept, onUpvote, onAccept, onDelete, isOwnReply, postMeta }) => {
  const [hovered, setHovered] = useState(false);
  const isAccepted = reply.isAcceptedAnswer;
  const isMentor = reply.author?.role === 'mentor';
  const isInvestor = reply.author?.role === 'investor';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      key={reply._id}
      className="relative overflow-hidden"
      style={{
        background:   isAccepted ? "rgba(34,197,94,0.04)" : isMentor ? "rgba(129,140,248,0.04)" : isInvestor ? "rgba(34,197,94,0.04)" : (hovered ? "rgba(255,255,255,0.015)" : "#0a0a0a"),
        border:       `1px solid ${isAccepted ? "rgba(34,197,94,0.25)" : isMentor ? "rgba(129,140,248,0.2)" : isInvestor ? "rgba(34,197,94,0.2)" : (hovered ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.06)")}`,
        borderLeft:   isAccepted ? "3px solid #22c55e" : isMentor ? "3px solid #818cf8" : isInvestor ? "3px solid #22c55e" : `3px solid ${hovered ? postMeta.color : "rgba(255,255,255,0.08)"}`,
        transition:   "all 0.3s ease",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Sweep line */}
      <div style={{
        position:   'absolute', top: 0, left: 0,
        height:     '1px',
        width:      hovered ? '100%' : '0px',
        background: isAccepted ? '#22c55e' : isMentor ? '#818cf8' : isInvestor ? '#22c55e' : postMeta.color,
        transition: 'width 0.6s cubic-bezier(0.22,1,0.36,1)',
        zIndex:     10,
      }} />

      {/* Badges */}
      {isAccepted ? (
        <div
          className="absolute top-0 right-4 flex items-center gap-1.5 px-3 py-1"
          style={{
            background:   "rgba(34,197,94,0.08)",
            borderBottom: "1px solid rgba(34,197,94,0.2)",
            borderLeft:   "1px solid rgba(34,197,94,0.2)",
            borderRight:  "1px solid rgba(34,197,94,0.2)",
          }}
        >
          <CheckCircle2 size={9} style={{ color: "#22c55e" }} />
          <span style={{ color: "#22c55e", fontSize: 9, fontWeight: 900, letterSpacing: "0.22em", textTransform: "uppercase" }}>
            Accepted Solution
          </span>
        </div>
      ) : isMentor ? (
        <div
          className="absolute top-0 right-4 flex items-center gap-1.5 px-3 py-1"
          style={{
            background:   "rgba(129,140,248,0.08)",
            borderBottom: "1px solid rgba(129,140,248,0.2)",
            borderLeft:   "1px solid rgba(129,140,248,0.2)",
            borderRight:  "1px solid rgba(129,140,248,0.2)",
          }}
        >
          <BrainCircuit size={9} style={{ color: "#818cf8" }} />
          <span style={{ color: "#818cf8", fontSize: 9, fontWeight: 900, letterSpacing: "0.22em", textTransform: "uppercase" }}>
            Mentor Insight
          </span>
        </div>
      ) : isInvestor ? (
        <div
          className="absolute top-0 right-4 flex items-center gap-1.5 px-3 py-1"
          style={{
            background:   "rgba(34,197,94,0.08)",
            borderBottom: "1px solid rgba(34,197,94,0.2)",
            borderLeft:   "1px solid rgba(34,197,94,0.2)",
            borderRight:  "1px solid rgba(34,197,94,0.2)",
          }}
        >
          <Activity size={9} style={{ color: "#22c55e" }} />
          <span style={{ color: "#22c55e", fontSize: 9, fontWeight: 900, letterSpacing: "0.22em", textTransform: "uppercase" }}>
            Investor Perspective
          </span>
        </div>
      ) : null}

      <div style={{ padding: "20px 24px" }}>
        {/* Author row */}
        <div className="flex items-center justify-between mb-4" style={{ marginTop: (isAccepted || isMentor || isInvestor) ? 18 : 0 }}>
          <div className="flex items-center gap-3">
            <div style={{ width: 36, height: 36, border: "1px solid rgba(255,255,255,0.1)", overflow: "hidden", flexShrink: 0 }}>
              <img
                src={reply.author?.profileImage || `https://ui-avatars.com/api/?background=111111&color=e87315&size=72&name=${encodeURIComponent(reply.author?.name || "U")}&bold=true`}
                alt={reply.author?.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={e => { e.target.src = `https://ui-avatars.com/api/?background=111111&color=e87315&size=72&name=${encodeURIComponent(reply.author?.name || "U")}&bold=true`; }}
              />
            </div>
            <div>
              <p style={{ color: "#fff", fontSize: 12, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                {reply.author?.name}
              </p>
              
              <div className="flex items-center gap-2">
                {reply.author?.role && (
                  <span style={{
                    color:         reply.author.role === "mentor" ? "#818cf8" : reply.author.role === "investor" ? "#22c55e" : "rgba(255,255,255,0.4)",
                    fontSize:      9,
                    fontWeight:    900,
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    fontStyle:     "italic",
                  }}>
                    [{reply.author.role}]
                  </span>
                )}
                {/* ── REPUTATION METRIC ── */}
                {reply.author?.verifiedSolutions > 0 && (
                  <span className="flex items-center gap-1 text-[9px] font-black text-[#22c55e] uppercase tracking-widest bg-[#22c55e]/10 px-1.5 py-0.5 border border-[#22c55e]/20">
                     <CheckCircle2 size={9} /> {reply.author.verifiedSolutions} Solutions
                  </span>
                )}
              </div>

            </div>
          </div>
          <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: 500 }}>
            {timeAgo(reply.createdAt)}
          </span>
        </div>

        {/* Content */}
        <div
          style={{
            paddingLeft:  16,
            borderLeft:   `2px solid ${isAccepted ? "rgba(34,197,94,0.5)" : isMentor ? "rgba(129,140,248,0.3)" : isInvestor ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.07)"}`,
            marginBottom: 16,
          }}
        >
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: 13.5, fontWeight: 400, lineHeight: 1.85, whiteSpace: "pre-wrap" }}>
            {reply.content}
          </p>
        </div>

        {/* Footer actions */}
        <div
          className="flex items-center gap-4 pt-3.5"
          style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
        >
          <button
            onClick={() => onUpvote(reply._id)}
            className="flex items-center gap-2 transition-all duration-200 group/up"
            style={{
              color:         reply.hasUpvoted ? postMeta.color : "rgba(255,255,255,0.45)",
              fontSize:      11,
              fontWeight:    800,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            <div
              className="flex items-center justify-center transition-all duration-200 group-hover/up:scale-110"
              style={{
                width:     26, height: 26,
                border:    `1px solid ${reply.hasUpvoted ? postMeta.color : "rgba(255,255,255,0.1)"}`,
                background: reply.hasUpvoted ? postMeta.dim : "transparent",
                boxShadow:  reply.hasUpvoted ? `0 0 10px ${postMeta.color}20` : "none",
              }}
            >
              <ChevronUp size={13} strokeWidth={reply.hasUpvoted ? 3 : 2} />
            </div>
            
            <span className="flex items-center">
              {reply.upvoteCount ?? 0} boosts
              {reply.investorUpvotes > 0 ? (
                <span className="text-[#22c55e] normal-case tracking-normal ml-1.5 opacity-80" style={{ fontSize: 9, fontStyle: 'italic' }}>
                  (incl. {reply.investorUpvotes} investor{reply.investorUpvotes !== 1 ? 's' : ''})
                </span>
              ) : reply.mentorUpvotes > 0 ? (
                <span className="text-[#818cf8] normal-case tracking-normal ml-1.5 opacity-80" style={{ fontSize: 9, fontStyle: 'italic' }}>
                  (incl. {reply.mentorUpvotes} mentor{reply.mentorUpvotes !== 1 ? 's' : ''})
                </span>
              ) : null}
            </span>
          </button>

          {/* ── DELETE BUTTON — only for reply author ── */}
          {isOwnReply && (
            <button
              onClick={() => onDelete(reply._id)}
              className="flex items-center gap-1.5 transition-all duration-200 ml-auto"
              style={{
                color:         "rgba(244,63,94,0.5)",
                fontSize:      10,
                fontWeight:    900,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                border:        "1px solid rgba(244,63,94,0.15)",
                padding:       "6px 12px",
                background:    "transparent",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.color = "#f43f5e";
                e.currentTarget.style.background = "rgba(244,63,94,0.08)";
                e.currentTarget.style.borderColor = "rgba(244,63,94,0.35)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = "rgba(244,63,94,0.5)";
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.borderColor = "rgba(244,63,94,0.15)";
              }}
            >
              <Trash2 size={11} /> Delete
            </button>
          )}
  
          {canAccept && (
            <button
              onClick={() => onAccept(reply._id)}
              className="ml-auto flex items-center gap-1.5 transition-all duration-200"
              style={{
                color:         "rgba(34,197,94,0.7)",
                fontSize:      10,
                fontWeight:    900,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                border:        "1px solid rgba(34,197,94,0.2)",
                padding:       "6px 12px",
                background:    "rgba(34,197,94,0.04)",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.color = "#22c55e";
                e.currentTarget.style.background = "rgba(34,197,94,0.1)";
                e.currentTarget.style.borderColor = "rgba(34,197,94,0.35)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.color = "rgba(34,197,94,0.7)";
                e.currentTarget.style.background = "rgba(34,197,94,0.04)";
                e.currentTarget.style.borderColor = "rgba(34,197,94,0.2)";
              }}
            >
              <CheckCircle2 size={11} /> Accept Solution
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const PulsePostDetail = () => {
  const { postId }  = useParams();
  const { user }    = useAuth();
  const navigate    = useNavigate();

  const [post,       setPost]       = useState(null);
  const [replies,    setReplies]    = useState([]);
  const [newReply,   setNewReply]   = useState('');
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState('');

  const fetchPostDetails = useCallback(async () => {
    try {
      const res = await pulseAPI.getPostById(postId);
      setPost(res.data.post);
      setReplies(res.data.replies || []);
    } catch (err) {
      setError('Could not retrieve discussion stream.');
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchPostDetails();
  }, [fetchPostDetails]);

  const handlePostUpvote = async () => {
    try {
      const res = await pulseAPI.toggleUpvote(post._id);
      setPost(prev => ({ 
        ...prev, 
        upvoteCount: res.data.upvoteCount, 
        hasUpvoted: res.data.hasUpvoted,
        mentorUpvotes: res.data.mentorUpvotes,
        investorUpvotes: res.data.investorUpvotes
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleReplyUpvote = async (replyId) => {
    try {
      const res = await pulseAPI.toggleReplyUpvote(post._id, replyId);
      setReplies(prev =>
        prev.map(r => r._id === replyId ? { 
          ...r, 
          upvoteCount: res.data.upvoteCount, 
          hasUpvoted: res.data.hasUpvoted,
          mentorUpvotes: res.data.mentorUpvotes,
          investorUpvotes: res.data.investorUpvotes
        } : r)
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddReply = async (e) => {
    e.preventDefault();
    if (!newReply.trim()) return;
    setSubmitting(true);
    try {
      const res = await pulseAPI.addReply(post._id, { content: newReply.trim() });
      setReplies(prev => [...prev, res.data]);
      setNewReply('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptAnswer = async (replyId) => {
    try {
      await pulseAPI.acceptReply(post._id, replyId);
      fetchPostDetails();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReply = async (replyId) => {
    try {
      await pulseAPI.deleteReply(post._id, replyId);
      setReplies(prev => prev.filter(r => r._id !== replyId));
    } catch (err) {
      console.error(err);
    }
  };

  // ── UNRESOLVE TOGGLE ──
  const handleToggleResolve = async () => {
    try {
      await pulseAPI.resolvePost(post._id);
      setPost(prev => ({ ...prev, isResolved: !prev.isResolved }));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-4" style={{ background: "#050505", minHeight: "60vh" }}>
        <Loader2 size={22} style={{ color: "#e87315" }} className="animate-spin" />
        <span style={{ color: "#e87315", fontSize: 10, fontWeight: 900, letterSpacing: "0.35em", textTransform: "uppercase" }}>
          Loading Thread
        </span>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center" style={{ background: "#050505", minHeight: "60vh" }}>
        <p style={{ color: "#f43f5e", fontSize: 13, fontWeight: 900, letterSpacing: "0.3em", textTransform: "uppercase" }}>
          {error || 'Thread Not Found'}
        </p>
        <button
          onClick={() => navigate('/dashboard/pulse')}
          className="mt-6 flex items-center gap-2 transition-colors hover:opacity-70"
          style={{ color: "#e87315", fontSize: 10, fontWeight: 900, letterSpacing: "0.3em", textTransform: "uppercase" }}
        >
          <ArrowLeft size={12} /> Back to Pulse
        </button>
      </div>
    );
  }

  const meta       = TYPE_META[post.postType] || TYPE_META.question;
  const TypeIcon   = meta.icon;
  const isAuthor   = post.author?._id === user?._id;

  return (
    <>
      <style>{`
        @keyframes pulseGlow {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.35; }
        }
        .ev-pulse-dot { animation: pulseGlow 2s ease-in-out infinite; }
        .reply-textarea::placeholder { color: rgba(255,255,255,0.25); }
        .reply-textarea:focus { border-color: rgba(232,115,21,0.35) !important; }
      `}</style>

      <div style={{ background: "#050505", minHeight: "100vh" }}>
        <div className="max-w-3xl mx-auto px-6 pb-24 pt-10">

          {/* ── BREADCRUMB / BACK ── */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 mb-10"
          >
            <button
              onClick={() => navigate('/dashboard/pulse')}
              className="flex items-center gap-2 transition-all duration-200 group"
              style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, fontWeight: 900, letterSpacing: "0.35em", textTransform: "uppercase" }}
              onMouseEnter={e => e.currentTarget.style.color = '#e87315'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
            >
              <ArrowLeft size={12} />
              Pulse Stream
            </button>
            <span style={{ color: "rgba(255,255,255,0.15)", fontSize: 10 }}>/</span>
            <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 10, fontWeight: 700, letterSpacing: "0.15em", textTransform: "uppercase" }}>
              Thread
            </span>
            <span style={{ color: "rgba(255,255,255,0.15)", fontSize: 10 }}>/</span>
            <span
              style={{
                color:         meta.color,
                fontSize:      9,
                fontWeight:    900,
                letterSpacing: "0.25em",
                textTransform: "uppercase",
                padding:       "2px 8px",
                background:    meta.dim,
                border:        `1px solid ${meta.border}`,
              }}
            >
              [{meta.label}]
            </span>
          </motion.div>

          {/* ── MAIN POST CARD ── */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden mb-6"
            style={{
              background: "#0c0c0c",
              border:     `1px solid ${meta.border}`,
              borderLeft: `4px solid ${meta.color}`,
              boxShadow:  `0 8px 48px rgba(0,0,0,0.5), 0 0 0 1px ${meta.color}08`,
            }}
          >
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(ellipse at 80% 0%, ${meta.dim} 0%, transparent 55%)`,
              }}
            />

            {post.postType === "help" && post.isResolved && (
              <div
                className="absolute top-0 right-6 flex items-center gap-1.5 px-3 py-1"
                style={{
                  background:   "rgba(34,197,94,0.08)",
                  borderBottom: "1px solid rgba(34,197,94,0.2)",
                  borderLeft:   "1px solid rgba(34,197,94,0.2)",
                  borderRight:  "1px solid rgba(34,197,94,0.2)",
                }}
              >
                <CheckCircle2 size={9} style={{ color: "#22c55e" }} />
                <span style={{ color: "#22c55e", fontSize: 9, fontWeight: 900, letterSpacing: "0.22em", textTransform: "uppercase" }}>
                  Resolved
                </span>
              </div>
            )}

            <div style={{ padding: "28px 32px" }}>
              <div className="flex items-start justify-between gap-4 mb-6" style={{ marginTop: post.isResolved ? 18 : 0 }}>
                <div className="flex items-center gap-4">
                  <div style={{ width: 48, height: 48, border: `1px solid ${meta.border}`, overflow: "hidden", flexShrink: 0 }}>
                    <img
                      src={post.author?.profileImage || `https://ui-avatars.com/api/?background=111111&color=e87315&size=96&name=${encodeURIComponent(post.author?.name || "U")}&bold=true`}
                      alt={post.author?.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      onError={e => { e.target.src = `https://ui-avatars.com/api/?background=111111&color=e87315&size=96&name=${encodeURIComponent(post.author?.name || "U")}&bold=true`; }}
                    />
                  </div>
                  <div>
                    <p style={{ color: "#fff", fontSize: 13, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 4 }}>
                      {post.author?.name}
                    </p>
                    {post.author?.role && (
                      <span style={{
                        color:         post.author.role === "mentor" ? "#818cf8" : post.author.role === "investor" ? "#22c55e" : "rgba(255,255,255,0.4)",
                        fontSize:      9,
                        fontWeight:    900,
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        fontStyle:     "italic",
                      }}>
                        [{post.author.role}]
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <div
                    className="flex items-center gap-1.5 px-2.5 py-1"
                    style={{
                      background:    meta.dim,
                      border:        `1px solid ${meta.border}`,
                      color:         meta.color,
                      fontSize:      9,
                      fontWeight:    900,
                      letterSpacing: "0.22em",
                      textTransform: "uppercase",
                    }}
                  >
                    <TypeIcon size={10} strokeWidth={2.5} />
                    [{meta.label}]
                  </div>
                  <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: 500 }}>
                    {timeAgo(post.createdAt)}
                  </span>
                </div>
              </div>

              <h1
                style={{
                  color:         "#ffffff",
                  fontSize:      "clamp(20px, 3vw, 26px)",
                  fontWeight:    900,
                  letterSpacing: "-0.02em",
                  lineHeight:    1.3,
                  textTransform: "uppercase",
                  marginBottom:  20,
                }}
              >
                {post.headline}
              </h1>

              {/* ── Office Hours Details ── */}
              {post.postType === 'office_hours' && (post.capacity || post.timeWindow) && (
                <div className="flex gap-4 mb-6 p-4 rounded-md" style={{ background: "rgba(234,179,8,0.05)", border: "1px solid rgba(234,179,8,0.2)" }}>
                  {post.capacity && (
                    <div className="flex items-center gap-2 text-[11px] font-bold text-[#eab308] uppercase">
                      <Users size={14} /> Capacity: {post.capacity}
                    </div>
                  )}
                  {post.timeWindow && (
                    <div className="flex items-center gap-2 text-[11px] font-bold text-[#eab308] uppercase">
                      <Clock size={14} /> {new Date(post.timeWindow).toLocaleString()}
                    </div>
                  )}
                </div>
              )}

              {post.body && (
                <div
                  style={{
                    background:   "rgba(255,255,255,0.02)",
                    border:       "1px solid rgba(255,255,255,0.06)",
                    borderLeft:   `2px solid ${meta.color}40`,
                    padding:      "18px 20px",
                    marginBottom: 20,
                  }}
                >
                  <p style={{ color: "rgba(255,255,255,0.78)", fontSize: 14, fontWeight: 400, lineHeight: 1.9, whiteSpace: "pre-wrap" }}>
                    {post.body}
                  </p>
                </div>
              )}

              {post.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {post.tags.map(tag => (
                    <span
                      key={tag}
                      style={{ color: "rgba(232,115,21,0.85)", fontSize: 11, fontWeight: 700, fontFamily: "monospace", letterSpacing: "0.03em" }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {post.project && (
                <div
                  className="flex items-center justify-between mb-5"
                  style={{
                    padding:    "12px 16px",
                    background: "rgba(232,115,21,0.04)",
                    border:     "1px solid rgba(232,115,21,0.18)",
                    borderLeft: "3px solid #e87315",
                  }}
                >
                  <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 10, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase" }}>
                    Linked Project
                  </span>
                  <button
                    onClick={() => navigate(`/dashboard/project/${post.project._id}`)}
                    className="flex items-center gap-1.5 transition-colors"
                    style={{ color: "#e87315", fontSize: 11, fontWeight: 900, letterSpacing: "0.12em", textTransform: "uppercase" }}
                    onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                    onMouseLeave={e => e.currentTarget.style.color = '#e87315'}
                  >
                    {post.project.title}
                    <ExternalLink size={12} />
                  </button>
                </div>
              )}

              <div
                className="flex items-center gap-6 pt-4"
                style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}
              >
                <button
                  onClick={handlePostUpvote}
                  className="flex items-center gap-2 transition-all duration-200 group/up"
                  style={{
                    color:         post.hasUpvoted ? meta.color : "rgba(255,255,255,0.5)",
                    fontSize:      12,
                    fontWeight:    800,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                  }}
                >
                  <div
                    className="flex items-center justify-center transition-all duration-200 group-hover/up:scale-110"
                    style={{
                      width:      32, height: 32,
                      border:     `1px solid ${post.hasUpvoted ? meta.color : "rgba(255,255,255,0.1)"}`,
                      background: post.hasUpvoted ? meta.dim : "transparent",
                      boxShadow:  post.hasUpvoted ? `0 0 12px ${meta.color}25` : "none",
                    }}
                  >
                    <ChevronUp size={15} strokeWidth={post.hasUpvoted ? 3 : 2} />
                  </div>

                  <span className="flex items-center">
                    {post.upvoteCount ?? 0} upvotes
                    {post.investorUpvotes > 0 ? (
                      <span className="text-[#22c55e] normal-case tracking-normal ml-1.5 opacity-90" style={{ fontSize: 10, fontStyle: 'italic', fontWeight: 600 }}>
                        (incl. {post.investorUpvotes} investor{post.investorUpvotes !== 1 ? 's' : ''})
                      </span>
                    ) : post.mentorUpvotes > 0 ? (
                      <span className="text-[#818cf8] normal-case tracking-normal ml-1.5 opacity-90" style={{ fontSize: 10, fontStyle: 'italic', fontWeight: 600 }}>
                        (incl. {post.mentorUpvotes} mentor{post.mentorUpvotes !== 1 ? 's' : ''})
                      </span>
                    ) : null}
                  </span>
                </button>

                <div
                  className="flex items-center gap-2"
                  style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase" }}
                >
                  <MessageSquare size={13} />
                  {replies.length} {replies.length === 1 ? "reply" : "replies"}
                </div>
              </div>
              
              {/* ── UNRESOLVE ACTION ── */}
              {isAuthor && post.postType === "help" && post.isResolved && (
                <div className="pt-5 flex justify-end">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleToggleResolve(); }}
                    className="flex items-center gap-2 px-4 py-2 bg-[#050505] border border-white/10 hover:border-[#f43f5e] hover:bg-[#f43f5e]/10 text-white/40 hover:text-[#f43f5e] text-[9px] font-black uppercase tracking-widest transition-all"
                  >
                    Still need help? Unresolve Post
                  </button>
                </div>
              )}
            </div>
          </motion.div>

          {/* ── REPLY COMPOSER ── */}
          {!post.isResolved && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mb-10"
              style={{
                background: "#0a0a0a",
                border:     "1px solid rgba(255,255,255,0.07)",
                borderLeft: "3px solid rgba(232,115,21,0.5)",
              }}
            >
              <div
                className="flex items-center gap-3 px-6 py-4"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
              >
                <span
                  className="ev-pulse-dot inline-block w-1.5 h-1.5 bg-[#e87315]"
                  style={{ clipPath: "polygon(50% 0%,100% 50%,50% 100%,0% 50%)" }}
                />
                <span style={{ color: "rgba(255,255,255,0.55)", fontSize: 10, fontWeight: 900, letterSpacing: "0.4em", textTransform: "uppercase" }}>
                  Add your reply
                </span>
              </div>

              <form onSubmit={handleAddReply}>
                <div style={{ padding: "16px 24px 16px" }}>
                  <textarea
                    value={newReply}
                    onChange={(e) => setNewReply(e.target.value)}
                    placeholder={
                      post.postType === 'help'
                        ? "Share your solution, workaround, or advice..."
                        : "Contribute to the discussion..."
                    }
                    rows={4}
                    className="reply-textarea w-full focus:outline-none resize-none font-medium"
                    style={{
                      background:   "rgba(255,255,255,0.02)",
                      border:       "1px solid rgba(255,255,255,0.08)",
                      color:        "rgba(255,255,255,0.88)",
                      fontSize:     14,
                      lineHeight:   1.8,
                      padding:      "14px 16px",
                      caretColor:   "#e87315",
                      transition:   "border-color 0.2s",
                    }}
                  />
                </div>

                <div
                  className="flex items-center justify-between px-6 py-4"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.01)" }}
                >
                  <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                    {newReply.length > 0 ? `${newReply.length} chars` : "Be specific and helpful"}
                  </p>

                  <button
                    type="submit"
                    disabled={submitting || !newReply.trim()}
                    className="flex items-center gap-2.5 transition-all duration-200 disabled:cursor-not-allowed"
                    style={{
                      background:    newReply.trim() ? "#e87315" : "rgba(255,255,255,0.05)",
                      color:         newReply.trim() ? "#000" : "rgba(255,255,255,0.25)",
                      fontSize:      11,
                      fontWeight:    900,
                      letterSpacing: "0.2em",
                      textTransform: "uppercase",
                      padding:       "10px 22px",
                      boxShadow:     newReply.trim() ? "0 4px 18px rgba(232,115,21,0.3)" : "none",
                      transition:    "all 0.25s ease",
                    }}
                  >
                    {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                    {submitting ? "Posting..." : "Post Reply"}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* ── REPLIES ── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.15 }}
          >
            {/* Section header */}
            <div className="flex items-center gap-3 mb-5">
              <div className="w-[3px] h-4 bg-[#e87315]" />
              <MessageSquare size={13} style={{ color: "#e87315" }} />
              <span style={{ color: "#ffffff", fontSize: 11, fontWeight: 900, letterSpacing: "0.42em", textTransform: "uppercase" }}>
                Replies
              </span>
              <span
                style={{
                  color:         "rgba(255,255,255,0.5)",
                  fontSize:      10,
                  fontWeight:    800,
                  letterSpacing: "0.15em",
                  padding:       "1px 8px",
                  background:    "rgba(255,255,255,0.04)",
                  border:        "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {replies.length}
              </span>
              <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
            </div>

            <div className="space-y-2.5">
              <AnimatePresence mode="popLayout">
                {replies.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-16 text-center"
                    style={{ border: "1px dashed rgba(255,255,255,0.07)" }}
                  >
                    <MessageSquare size={20} style={{ color: "rgba(232,115,21,0.4)", marginBottom: 12 }} />
                    <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, fontWeight: 900, letterSpacing: "0.4em", textTransform: "uppercase", marginBottom: 6 }}>
                      No replies yet
                    </p>
                    <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase" }}>
                      Be the first to respond
                    </p>
                  </motion.div>
                ) : (
                  replies.map((reply, i) => {
                    const canAccept =
                      isAuthor &&
                      post.postType === 'help' &&
                      !reply.isAcceptedAnswer &&
                      !post.isResolved;

                    return (
                      <ReplyCard
                        key={reply._id}
                        reply={reply}
                        index={i}
                        canAccept={canAccept}
                        onUpvote={handleReplyUpvote}
                        onAccept={handleAcceptAnswer}
                        onDelete={handleDeleteReply}         
                        isOwnReply={reply.author?._id === user?._id} 
                        postMeta={meta}
                      />
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </motion.div>

        </div>
      </div>
    </>
  );
};

export default PulsePostDetail;