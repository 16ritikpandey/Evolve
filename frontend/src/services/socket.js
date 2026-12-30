import { io } from 'socket.io-client';
import { API_URL } from '../config';

let socket;

export const initSocket = (token) => {
    // 1. If a socket already exists, disconnect it to prevent duplicate connections
    if (socket) {
        socket.disconnect();
    }

    socket = io(API_URL, {
        auth: { token },
        transports: ['websocket'], // Force websocket for reliability
        reconnection: true,        // Enable auto-reconnect
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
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