import axios from 'axios';
import { API_URL } from '../config';

// Create axios instance with default config
const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Automatically attach JWT token to every request
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);


// Demo accounts are read-only: let the demo notice explain a refused change.
// Marking things as read happens on its own, so it stays silent.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const isDemoBlock = error.response?.data?.code === 'DEMO_READ_ONLY';
        if (isDemoBlock && !/\/read(-all)?$/.test(error.config.url)) {
            window.dispatchEvent(new CustomEvent('demo_read_only'));
        }
        return Promise.reject(error);
    }
);

// PROJECTS API
export const projectAPI = {
    getAll: (params) => api.get('/projects', { params }),
    search: (params) => api.get('/projects/search', { params }),
    getMyProjects: () => api.get('/projects/my-projects'),
    getById: (id) => api.get(`/projects/${id}`),
    create: (projectData) => api.post('/projects', projectData),
    update: (id, projectData) => api.put(`/projects/${id}`, projectData),
    delete: (id) => api.delete(`/projects/${id}`),
    toggleLike: (id) => api.post(`/projects/${id}/like`),
    addTeamMember: (projectId, userId) =>
        api.post(`/projects/${projectId}/team`, { userId }),
    removeTeamMember: (projectId, userId) =>
        api.delete(`/projects/${projectId}/team/${userId}`),
    inviteTeammate: (projectId, userId) => api.post(`/projects/${projectId}/invite`, { userId }),
    updateVisibility: (projectId, visibility) =>
        api.patch(`/projects/${projectId}/visibility`, { visibility }),
    // Micro-Bounty Endpoints
    createBounty: (id, data) => api.post(`/projects/${id}/bounties`, data),
    claimBounty: (id, bountyId) => api.post(`/projects/${id}/bounties/${bountyId}/claim`),
    completeBounty: (id, bountyId) => api.post(`/projects/${id}/bounties/${bountyId}/complete`),
};


// USERS API
export const userAPI = {
    getById: (id) => api.get(`/users/${id}`),
    updateProfile: (profileData) => api.put('/users/profile', profileData),
    search: (params) => api.get('/users/search', { params }),
    getMentors: (skill) => api.get('/users/mentors', { params: { skill } }),
    getUserProjects: (userId) => api.get(`/users/${userId}/projects`),
};


// CONNECTIONS API
export const connectionAPI = {
    getAll: (params) => api.get('/connections', { params }),
    getReceived: () => api.get('/connections/received'),
    getSent: () => api.get('/connections/sent'),
    getNetwork: () => api.get('/connections/network'),
    send: (data) => api.post('/connections', data),
    updateStatus: (id, status) => api.put(`/connections/${id}`, { status }),
    delete: (id) => api.delete(`/connections/${id}`),
};


// MESSAGES API
export const messageAPI = {
    getConversations: () => api.get('/messages/conversations'),
    getUnreadCount: () => api.get('/messages/unread-count'),
    getConversation: (userId) => api.get(`/messages/conversation/${userId}`),
    send: (recipientId, content) =>
        api.post('/messages', { recipient: recipientId, content }),
    markAsRead: (messageId) => api.put(`/messages/${messageId}/read`),
    markConversationAsRead: (userId) =>
        api.put(`/messages/conversation/${userId}/read`),
    delete: (messageId) => api.delete(`/messages/${messageId}`),
};

// COMMENTS API
export const commentAPI = {
    getAll: (projectId) => api.get(`/projects/${projectId}/comments`),
    add: (projectId, content) => api.post(`/projects/${projectId}/comments`, { content }),
    edit: (projectId, commentId, content) => api.put(`/projects/${projectId}/comments/${commentId}`, { content }),
    delete: (projectId, commentId) => api.delete(`/projects/${projectId}/comments/${commentId}`),
};

// NOTIFICATIONS API
export const notificationAPI = {
    getAll: () => api.get('/notifications'),
    markAsRead: (id) => api.put(`/notifications/${id}/read`),
    markAllAsRead: () => api.put('/notifications/read-all'),
    delete: (id) => api.delete(`/notifications/${id}`),
};


// LEARNING GOALS API
export const learningGoalAPI = {
    getAll: () => api.get('/learning-goals'),
    add: (skill, target) => api.post('/learning-goals', { skill, target }),
    delete: (id) => api.delete(`/learning-goals/${id}`),
};


// NOTES API
export const noteAPI = {
    getAll: (menteeId) => api.get(`/notes/${menteeId}`),
    add: (menteeId, content) => api.post(`/notes/${menteeId}`, { content }),
    edit: (id, content) => api.put(`/notes/${id}`, { content }),
    delete: (id) => api.delete(`/notes/${id}`),
};


// APPLICATIONS API
export const applicationAPI = {
  apply: (projectId, data) => api.post(`/projects/${projectId}/apply`, data),
  getApplications: (projectId) => api.get(`/projects/${projectId}/applications`),
  getMyApplications: () => api.get('/applications/my'),
  updateStatus: (id, status) => api.put(`/applications/${id}`, { status }),
};

// AUTH API
export const authAPI = {
    demoLogin: (role) => api.post('/auth/demo', { role }),
    getMe: () => api.get('/auth/me'),
    completeOnboarding: (data) => api.patch('/auth/onboarding', data),
    changePassword: (data) => api.put('/auth/change-password', data),
    deleteAccount: () => api.delete('/auth/delete-account'),
};

// ── AI Suggestions ──────────────────────────────────
export const aiAPI = {
    suggestTeammates: (projectId) => api.post(`/ai/suggest-teammates/${projectId}`),
    suggestMentors: (projectId) => api.post(`/ai/suggest-mentors/${projectId}`),
};

// WATCHLIST API
export const watchlistAPI = {
    getWatchlist: () => api.get('/watchlist'),
    addToWatchlist: (projectId) => api.post(`/watchlist/${projectId}`),
    removeFromWatchlist: (projectId) => api.delete(`/watchlist/${projectId}`),
};

// PULSE API
export const pulseAPI = {
    getGlobalFeed: (params) => api.get('/pulse', { params }),
    getStats: () => api.get('/pulse/stats'),
    getPostById: (postId) => api.get(`/pulse/${postId}`),
    createPost: (data) => api.post('/pulse', data),
    updatePost: (postId, data) => api.put(`/pulse/${postId}`, data),
    deletePost: (postId) => api.delete(`/pulse/${postId}`),
    toggleUpvote: (postId) => api.post(`/pulse/${postId}/upvote`),
    resolvePost: (postId) => api.post(`/pulse/${postId}/resolve`),
    getPostsByProject: (projectId, limit = 4) =>
        api.get('/pulse', { params: { project: projectId, limit } }),
    addReply: (postId, data) => api.post(`/pulse/${postId}/replies`, data),
    updateReply: (postId, replyId, data) => api.put(`/pulse/${postId}/replies/${replyId}`, data),
    deleteReply: (postId, replyId) => api.delete(`/pulse/${postId}/replies/${replyId}`),
    acceptReply: (postId, replyId) => api.post(`/pulse/${postId}/replies/${replyId}/accept`),
    toggleReplyUpvote: (postId, replyId) => api.post(`/pulse/${postId}/replies/${replyId}/upvote`),
};

// FEEDBACK API
export const feedbackAPI = {
    getProjectFeedback: (projectId) => api.get(`/feedback/project/${projectId}`),
    addFeedback: (projectId, data) => api.post(`/feedback/project/${projectId}`, data),
    updateFeedback: (feedbackId, data) => api.put(`/feedback/${feedbackId}`, data),
    deleteFeedback: (feedbackId) => api.delete(`/feedback/${feedbackId}`),
};

export default api;