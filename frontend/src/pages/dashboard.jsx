import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AppShell from '../components/layout/AppShell';
import MetricGrid from '../components/dashboard/MetricGrid';
import RecentWorkflows from '../components/dashboard/RecentWorkflows';
import AIActivityFeed from '../components/dashboard/AIActivityFeed';
import api from '../services/api';

export default function DashboardPage() {
  const router = useRouter();
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/workflows/dashboard');
      setMetrics(res.data.data);
    } catch (e) {
      console.warn('Dashboard fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleTriggerExecution = async (workflowId) => {
    try {
      const res = await api.post(`/workflows/${workflowId}/execute`, {});
      const executionId = res.data.data.execution._id || res.data.data.execution.id;
      router.push(`/executions/${executionId}`);
    } catch (e) {
      console.error('Trigger execution error:', e);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Metric Grid */}
        <MetricGrid metrics={metrics || {}} />

        {/* 2-Column Main Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Workflows Column (7 cols) */}
          <div className="lg:col-span-7">
            <RecentWorkflows
              workflows={metrics?.recentWorkflows || []}
              onTriggerExecution={handleTriggerExecution}
            />
          </div>

          {/* Real-Time Agent Telemetry Column (5 cols) */}
          <div className="lg:col-span-5">
            <AIActivityFeed initialLogs={metrics?.recentLogs || []} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
