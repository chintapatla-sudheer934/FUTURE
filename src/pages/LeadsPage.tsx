import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Download,
  Eye,
  Pencil,
  Trash2,
  ChevronDown,
  ArrowUpDown,
  Users,
  Filter,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import { useLeads } from '../hooks/useLeads';
import { useToast } from '../contexts/ToastContext';
import { formatDate, exportLeadsToCSV } from '../utils/format';
import { deleteLead } from '../services/leadService';
import { LEAD_STATUSES, type LeadStatus } from '../types/lead';

const PAGE_SIZE = 8;
type SortOrder = 'newest' | 'oldest';

export default function LeadsPage() {
  const { leads, loading, reload } = useLeads();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeadStatus | 'All'>('All');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredLeads = useMemo(() => {
    let result = [...leads];
    if (statusFilter !== 'All') {
      result = result.filter((l) => l.status === statusFilter);
    }
    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter((l) =>
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q)
      );
    }
    result.sort((a, b) => {
      const cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortOrder === 'newest' ? -cmp : cmp;
    });
    return result;
  }, [leads, search, statusFilter, sortOrder]);

  const totalPages = Math.ceil(filteredLeads.length / PAGE_SIZE);
  const currentPage = Math.min(page, totalPages || 1);
  const paginatedLeads = filteredLeads.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteLead(deleteId);
      await reload();
      showToast('Lead deleted successfully', 'success');
    } catch {
      showToast('Failed to delete lead', 'error');
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  const handleExport = () => {
    if (filteredLeads.length === 0) {
      showToast('No leads to export', 'info');
      return;
    }
    exportLeadsToCSV(filteredLeads);
    showToast(`Exported ${filteredLeads.length} leads to CSV`, 'success');
  };

  const leadToDelete = leads.find((l) => l.id === deleteId);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Leads</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{leads.length} total leads · manage your pipeline</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExport} className="btn-secondary">
            <Download className="w-4 h-4" /> <span className="hidden sm:inline">Export CSV</span>
          </button>
          <Link to="/leads/new" className="btn-primary">
            <Plus className="w-4 h-4" /> Add Lead
          </Link>
        </div>
      </div>

      {/* Toolbar */}
      <div className="card p-4">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name, email, company, or phone..."
              className="input-field pl-11"
            />
          </div>

          {/* Filter */}
          <div className="relative">
            <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as LeadStatus | 'All'); setPage(1); }}
              className="input-field pl-11 pr-9 appearance-none cursor-pointer min-w-[140px]"
            >
              <option value="All">All Status</option>
              {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>

          {/* Sort */}
          <div className="relative">
            <ArrowUpDown className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 pointer-events-none" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="input-field pl-11 pr-9 appearance-none cursor-pointer min-w-[140px]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-32"><Spinner size={36} /></div>
        ) : paginatedLeads.length === 0 ? (
          <EmptyState
            icon={Users}
            title={search || statusFilter !== 'All' ? 'No leads match your filters' : 'No leads yet'}
            description={search || statusFilter !== 'All' ? 'Try adjusting your search or filters.' : 'Add your first lead to get started.'}
            action={
              search || statusFilter !== 'All' ? (
                <button onClick={() => { setSearch(''); setStatusFilter('All'); }} className="btn-secondary">Clear filters</button>
              ) : (
                <Link to="/leads/new" className="btn-primary"><Plus className="w-4 h-4" /> Add Lead</Link>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider bg-slate-50 dark:bg-slate-800/50">
                    <th className="px-6 py-3.5">Name</th>
                    <th className="px-6 py-3.5 hidden md:table-cell">Phone</th>
                    <th className="px-6 py-3.5 hidden lg:table-cell">Company</th>
                    <th className="px-6 py-3.5 hidden xl:table-cell">Source</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 hidden sm:table-cell">Created</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group">
                      <td className="px-6 py-3.5">
                        <Link to={`/leads/${lead.id}`} className="font-semibold text-slate-900 dark:text-slate-100 hover:text-brand-600 dark:hover:text-brand-400">
                          {lead.name}
                        </Link>
                        <p className="text-xs text-slate-400 dark:text-slate-500">{lead.email}</p>
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300 hidden md:table-cell">{lead.phone || '—'}</td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300 hidden lg:table-cell">{lead.company || '—'}</td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300 hidden xl:table-cell">{lead.source}</td>
                      <td className="px-6 py-3.5"><StatusBadge status={lead.status} /></td>
                      <td className="px-6 py-3.5 text-slate-500 dark:text-slate-400 hidden sm:table-cell">{formatDate(lead.created_at)}</td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => navigate(`/leads/${lead.id}`)} className="p-2 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/30 transition-colors" title="View">
                            <Eye className="w-[18px] h-[18px]" />
                          </button>
                          <button onClick={() => navigate(`/leads/${lead.id}/edit`)} className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors" title="Edit">
                            <Pencil className="w-[18px] h-[18px]" />
                          </button>
                          <button onClick={() => setDeleteId(lead.id)} className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors" title="Delete">
                            <Trash2 className="w-[18px] h-[18px]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing <span className="font-semibold text-slate-700 dark:text-slate-300">{paginatedLeads.length}</span> of{' '}
                <span className="font-semibold text-slate-700 dark:text-slate-300">{filteredLeads.length}</span> leads
              </p>
            </div>
          </>
        )}
      </div>

      {!loading && totalPages > 1 && (
        <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
      )}

      {/* Delete confirmation */}
      <Modal
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        title="Delete Lead"
        footer={
          <>
            <button onClick={() => setDeleteId(null)} className="btn-secondary">Cancel</button>
            <button onClick={handleDelete} disabled={deleting} className="btn-danger">
              {deleting ? <Spinner size={16} className="text-white" /> : <Trash2 className="w-4 h-4" />}
              Delete
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete <span className="font-semibold text-slate-900 dark:text-white">{leadToDelete?.name}</span>? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
