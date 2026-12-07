import { io } from 'socket.io-client';

let socket;

export const initSocket = (token) => {
    // 1. If a socket already exists, disconnect it to prevent duplicate connections
    if (socket) {
        socket.disconnect();
    }

    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const SOCKET_URL = isLocalhost ? 'http://localhost:5000' : 'https://evolve-website.onrender.com';

    socket = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket'], // Force websocket for reliability
        reconnection: true,        // Enable auto-reconnect
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
        console.log('Socket Connected:', socket.id);
    });

    socket.on('connect_error', (err) => {
        console.error('Socket Connection Error:', err.message);
    });

    return socket;
};

export const disconnectSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
};

export const getSocket = () => socket;