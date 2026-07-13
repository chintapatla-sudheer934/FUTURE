import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area,
} from 'recharts';
import {
  Users, UserPlus, PhoneCall, CheckCircle2, Target, Zap, Award,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import { useLeads } from '../hooks/useLeads';
import { LEAD_STATUSES } from '../types/lead';

const PIE_COLORS = ['#3366ff', '#f59e0b', '#10b981'];

export default function AnalyticsPage() {
  const { leads, loading } = useLeads();

  const stats = useMemo<Record<string, number>>(() => {
    const total = leads.length;
    const byStatus = LEAD_STATUSES.reduce((acc, s) => ({ ...acc, [s]: leads.filter((l) => l.status === s).length }), {} as Record<string, number>);
    const conversionRate = total > 0 ? Math.round((byStatus.Converted / total) * 100) : 0;
    return { total, ...byStatus, conversionRate };
  }, [leads]);

  const statusData = useMemo(() => LEAD_STATUSES.map((s) => ({ name: s, value: (stats as Record<string, number>)[s] })), [stats]);

  const sourceData = useMemo(() => {
    const counts: Record<string, number> = {};
    leads.forEach((l) => { counts[l.source] = (counts[l.source] ?? 0) + 1; });
    return Object.entries(counts).map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count);
  }, [leads]);

  const trendData = useMemo(() => {
    const days: Record<string, { date: string; leads: number; converted: number }> = {};
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      days[key] = { date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), leads: 0, converted: 0 };
    }
    leads.forEach((l) => {
      const key = new Date(l.created_at).toISOString().split('T')[0];
      if (days[key]) {
        days[key].leads += 1;
        if (l.status === 'Converted') days[key].converted += 1;
      }
    });
    return Object.values(days);
  }, [leads]);

  if (loading) {
    return <div className="flex items-center justify-center py-32"><Spinner size={36} /></div>;
  }

  if (leads.length === 0) {
    return (
      <div className="card">
        <EmptyState icon={Users} title="No data to analyze" description="Add leads to see analytics and insights here." />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Analytics</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Deep dive into your lead pipeline performance.</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Leads" value={stats.total} icon={Users} color="violet" />
        <StatCard label="Conversion Rate" value={stats.conversionRate} suffix="%" icon={Target} color="emerald" />
        <StatCard label="In Pipeline" value={stats.New + stats.Contacted} icon={Zap} color="blue" />
        <StatCard label="Won" value={stats.Converted} icon={Award} color="amber" />
      </div>

      {/* Trend area chart */}
      <div className="card p-6">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Lead Activity — Last 14 Days</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Daily new leads and conversions</p>
        <div className="mt-5 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="leadGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3366ff" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#3366ff" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="convGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '13px' }} />
              <Area type="monotone" dataKey="leads" stroke="#3366ff" strokeWidth={2.5} fill="url(#leadGradient)" name="New Leads" />
              <Area type="monotone" dataKey="converted" stroke="#10b981" strokeWidth={2.5} fill="url(#convGradient)" name="Converted" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart — sources */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Leads by Source</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Top performing acquisition channels</p>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="source" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '13px' }} />
                <Bar dataKey="count" fill="#3366ff" radius={[0, 6, 6, 0]} name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie — status distribution */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Status Distribution</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Current pipeline breakdown</p>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={95} label={({ value }) => `${value}`}>
                  {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', fontSize: '13px' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', paddingTop: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center"><UserPlus className="w-6 h-6 text-blue-500" /></div>
          <div><p className="text-sm text-slate-500 dark:text-slate-400">New Leads</p><p className="text-2xl font-extrabold text-slate-900 dark:text-white">{stats.New}</p></div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center"><PhoneCall className="w-6 h-6 text-amber-500" /></div>
          <div><p className="text-sm text-slate-500 dark:text-slate-400">Contacted</p><p className="text-2xl font-extrabold text-slate-900 dark:text-white">{stats.Contacted}</p></div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center"><CheckCircle2 className="w-6 h-6 text-emerald-500" /></div>
          <div><p className="text-sm text-slate-500 dark:text-slate-400">Converted</p><p className="text-2xl font-extrabold text-slate-900 dark:text-white">{stats.Converted}</p></div>
        </div>
      </div>
    </div>
  );
}
