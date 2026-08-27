import React, { useEffect } from 'react';
import Link from 'next/link';
import { X, CheckCheck, AlertTriangle, CheckCircle, Info, Flame, BellOff } from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';

export default function NotificationDrawer() {
  const { notifications, unreadCount, isOpen, setIsOpen, markAsRead, markAllAsRead, fetchNotifications, initSocketListener } =
    useNotificationStore();

  useEffect(() => {
    fetchNotifications();
    const unsub = initSocketListener?.();
    return () => unsub?.();
  }, []);

  if (!isOpen) return null;

  const getTypeIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case 'failure':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'escalation':
        return <Flame className="w-4 h-4 text-amber-400" />;
      default:
        return <Info className="w-4 h-4 text-indigo-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => setIsOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0F172A] border-l border-[#1E293B] shadow-2xl flex flex-col justify-between">
          {/* Header */}
          <div className="p-5 border-b border-[#1E293B] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-white">Notifications</h2>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-slate-400 hover:text-indigo-400 flex items-center gap-1 font-medium transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark all read</span>
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#1E293B] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {notifications.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                <BellOff className="w-12 h-12 mb-3 text-slate-600" />
                <p className="text-sm font-medium text-slate-400">No notifications yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Automated workflow updates and agent escalations will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notif) => {
                const id = notif._id || notif.id;
                return (
                  <div
                    key={id}
                    onClick={() => markAsRead(id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      notif.read
                        ? 'bg-[#131D33]/40 border-[#1E293B]/60 text-slate-400'
                        : 'bg-[#131D33] border-indigo-500/30 text-slate-200 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5">{getTypeIcon(notif.type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-semibold text-white tracking-tight">{notif.title}</h4>
                          <span className="text-[10px] text-slate-500">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{notif.message}</p>

                        {notif.executionId && (
                          <div className="mt-2 flex items-center gap-2">
                            <Link
                              href={`/executions/${notif.executionId}`}
                              onClick={() => setIsOpen(false)}
                              className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300 underline"
                            >
                              View Execution Timeline &rarr;
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
