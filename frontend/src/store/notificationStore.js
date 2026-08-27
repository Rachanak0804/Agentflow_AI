import { create } from 'zustand';
import api from '../services/api';
import { getSocket } from '../services/socket';

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isOpen: false,
  isLoading: false,

  setIsOpen: (isOpen) => set({ isOpen }),
  toggleDrawer: () => set((state) => ({ isOpen: !state.isOpen })),

  fetchNotifications: async () => {
    try {
      const res = await api.get('/notifications');
      set({
        notifications: res.data.data.notifications || [],
        unreadCount: res.data.data.unreadCount || 0,
      });
    } catch (e) {
      console.warn('Failed to fetch notifications:', e);
    }
  },

  markAsRead: async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      set((state) => {
        const updated = state.notifications.map((n) =>
          n._id === id || n.id === id ? { ...n, read: true } : n
        );
        const newUnread = updated.filter((n) => !n.read).length;
        return { notifications: updated, unreadCount: newUnread };
      });
    } catch (e) {}
  },

  markAllAsRead: async () => {
    try {
      await api.put('/notifications/all/read');
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      }));
    } catch (e) {}
  },

  initSocketListener: () => {
    const socket = getSocket();
    if (!socket) return;

    const handleNewNotif = (notif) => {
      set((state) => ({
        notifications: [notif, ...state.notifications],
        unreadCount: state.unreadCount + 1,
      }));
    };

    socket.on('notification:new', handleNewNotif);

    return () => {
      socket.off('notification:new', handleNewNotif);
    };
  },
}));
