import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Users,
  UserPlus,
  PhoneCall,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  Plus,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import { useLeads } from '../hooks/useLeads';
import { formatDate } from '../utils/format';
import type { Lead } from '../types/lead';

const PIE_COLORS = ['#3366ff', '#f59e0b', '#10b981'];

export default function DashboardPage() {
  const { leads, loading } = useLeads();

  const stats = useMemo(() => {
    const total = leads.length;
    const newLeads = leads.filter((l) => l.status === 'New').length;
    const contacted = leads.filter((l) => l.status === 'Contacted').length;
    const converted = leads.filter((l) => l.status === 'Converted').length;
    const conversionRate = total > 0 ? Math.round((converted / total) * 100) : 0;
    return { total, newLeads, contacted, converted, conversionRate };
  }, [leads]);

  const pieData = useMemo(() => ([
    { name: 'New', value: stats.newLeads },
    { name: 'Contacted', value: stats.contacted },
    { name: 'Converted', value: stats.converted },
  ]), [stats]);

  const sourceData = useMemo(() => {
    const counts: Record<string, number> = {};
    leads.forEach((l) => { counts[l.source] = (counts[l.source] ?? 0) + 1; });
    return Object.entries(counts).map(([source, count]) => ({ source, count }));
  }, [leads]);

  const recentLeads = useMemo(() => [...leads].slice(0, 5), [leads]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Spinner size={36} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Dashboard</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Overview of your lead pipeline and performance.</p>
        </div>
        <Link to="/leads/new" className="btn-primary self-start sm:self-auto">
          <Plus className="w-4 h-4" /> Add Lead
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Leads" value={stats.total} icon={Users} color="violet" />
        <StatCard label="New Leads" value={stats.newLeads} icon={UserPlus} color="blue" />
        <StatCard label="Contacted" value={stats.contacted} icon={PhoneCall} color="amber" />
        <StatCard label="Converted" value={stats.converted} icon={CheckCircle2} color="emerald" />
      </div>

      {/* Conversion rate banner */}
      <div className="card p-5 flex items-center gap-4 bg-gradient-to-r from-brand-600 to-brand-500 border-0">
        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
          <TrendingUp className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-brand-100">Conversion Rate</p>
          <p className="text-2xl font-extrabold text-white">{stats.conversionRate}%</p>
        </div>
        <p className="text-sm text-brand-100 text-right hidden sm:block">
          {stats.converted} of {stats.total} leads converted
        </p>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart — leads by source */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Leads by Source</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Distribution of lead acquisition channels</p>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:opacity-20" vertical={false} />
                <XAxis dataKey="source" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    fontSize: '13px',
                  }}
                />
                <Bar dataKey="count" fill="#3366ff" radius={[6, 6, 0, 0]} name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie chart — status distribution */}
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Lead Status Distribution</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Breakdown of current lead statuses</p>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    fontSize: '13px',
                  }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '13px', paddingTop: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent leads */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Leads</h3>
          <Link to="/leads" className="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {recentLeads.length === 0 ? (
          <EmptyState title="No leads yet" description="Add your first lead to start tracking." action={<Link to="/leads/new" className="btn-primary"><Plus className="w-4 h-4" /> Add Lead</Link>} />
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50 dark:bg-slate-800/50">
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3 hidden md:table-cell">Source</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 hidden sm:table-cell">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentLeads.map((lead: Lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-3.5">
                      <Link to={`/leads/${lead.id}`} className="font-semibold text-slate-900 dark:text-slate-100 hover:text-brand-600 dark:hover:text-brand-400">
                        {lead.name}
                      </Link>
                      <p className="text-xs text-slate-400 dark:text-slate-500">{lead.email}</p>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">{lead.company || '—'}</td>
                    <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300 hidden md:table-cell">{lead.source}</td>
                    <td className="px-6 py-3.5"><StatusBadge status={lead.status} /></td>
                    <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400 hidden sm:table-cell">{formatDate(lead.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
