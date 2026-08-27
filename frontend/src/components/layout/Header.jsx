import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Bell, Sparkles, Activity, ShieldCheck, Plus } from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';
import { getSocket } from '../../services/socket';
import api from '../../services/api';

export default function Header() {
  const router = useRouter();
  const { unreadCount, toggleDrawer } = useNotificationStore();
  const [socketConnected, setSocketConnected] = useState(false);
  const [systemHealth, setSystemHealth] = useState(null);

  useEffect(() => {
    const socket = getSocket();
    if (socket) {
      setSocketConnected(socket.connected);
      const onConnect = () => setSocketConnected(true);
      const onDisconnect = () => setSocketConnected(false);

      socket.on('connect', onConnect);
      socket.on('disconnect', onDisconnect);

      return () => {
        socket.off('connect', onConnect);
        socket.off('disconnect', onDisconnect);
      };
    }
  }, []);

  useEffect(() => {
    api.get('/health')
      .then((res) => setSystemHealth(res.data))
      .catch(() => {});
  }, []);

  // Format breadcrumb title
  const path = router.pathname;
  let title = 'Operations Dashboard';
  if (path.includes('/workflows/builder')) title = 'AI Workflow Builder';
  else if (path.includes('/workflows/')) title = 'Workflow Canvas Editor';
  else if (path === '/workflows') title = 'Workflows Catalog';
  else if (path.includes('/executions/')) title = 'Execution Telemetry';
  else if (path === '/executions') title = 'Execution History';
  else if (path === '/integrations') title = 'Connected Integrations';
  else if (path === '/settings') title = 'System & Security Settings';

  return (
    <header className="h-16 bg-[#090D16]/90 backdrop-blur-md border-b border-[#1E293B] fixed top-0 right-0 left-64 z-20 px-8 flex items-center justify-between">
      {/* Title & Live Status */}
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold text-white tracking-tight">{title}</h1>
        
        {/* Real-time Socket Indicator */}
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#0F172A] border border-[#1E293B] text-xs">
          <span className={`w-2 h-2 rounded-full ${socketConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-slate-400 font-medium text-[11px]">
            {socketConnected ? 'Telemetry Live' : 'Connecting...'}
          </span>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-3">
        {/* AI Quick Builder CTA */}
        {router.pathname !== '/workflows/builder' && (
          <Link
            href="/workflows/builder"
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-md shadow-indigo-600/20 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate with AI</span>
          </Link>
        )}

        {/* Notifications Drawer Button */}
        <button
          onClick={toggleDrawer}
          className="relative p-2 rounded-lg bg-[#0F172A] border border-[#1E293B] text-slate-300 hover:text-white hover:bg-[#131D33] transition-colors"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-indigo-500 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
