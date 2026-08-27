import { create } from 'zustand';
import api from '../services/api';
import { getSocket } from '../services/socket';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  initialize: async () => {
    if (typeof window === 'undefined') return;

    try {
      const storedToken = localStorage.getItem('agentflow_token');
      const storedUser = localStorage.getItem('agentflow_user');

      if (storedToken && storedUser) {
        set({
          token: storedToken,
          user: JSON.parse(storedUser),
          isAuthenticated: true,
          isLoading: false,
        });

        // Background check token validity with /auth/me
        try {
          const res = await api.get('/auth/me');
          if (res.data?.data?.user) {
            set({ user: res.data.data.user });
            localStorage.setItem('agentflow_user', JSON.stringify(res.data.data.user));
            
            const socket = getSocket();
            if (socket) socket.emit('join:user', res.data.data.user._id || res.data.data.user.id);
          }
        } catch (e) {
          // Token invalid
          get().logout();
        }
      } else {
        set({ isLoading: false });
      }
    } catch (e) {
      set({ isLoading: false });
    }
  },

  login: async ({ email, password }) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/auth/login', { email, password });
      const { user, token } = res.data.data;

      localStorage.setItem('agentflow_token', token);
      localStorage.setItem('agentflow_user', JSON.stringify(user));

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      const socket = getSocket();
      if (socket) socket.emit('join:user', user._id || user.id);

      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Login failed';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  register: async ({ name, email, password, role }) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/auth/register', { name, email, password, role });
      const { user, token } = res.data.data;

      localStorage.setItem('agentflow_token', token);
      localStorage.setItem('agentflow_user', JSON.stringify(user));

      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      const socket = getSocket();
      if (socket) socket.emit('join:user', user._id || user.id);

      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Registration failed';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('agentflow_token');
      localStorage.removeItem('agentflow_user');
    }
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));
