import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Globe,
  Calendar,
  Pencil,
  Trash2,
  Send,
  MessageSquare,
  Clock,
  ChevronDown,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import Spinner, { FullPageSpinner } from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import { fetchLeadById, updateLeadStatus, addLeadNote, deleteLead } from '../services/leadService';
import { useToast } from '../contexts/ToastContext';
import { formatDate, formatDateTime } from '../utils/format';
import { LEAD_STATUSES, type Lead, type LeadStatus } from '../types/lead';

export default function LeadDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchLeadById(id)
      .then((data) => setLead(data))
      .catch(() => { showToast('Failed to load lead', 'error'); navigate('/leads'); })
      .finally(() => setLoading(false));
  }, [id, navigate, showToast]);

  const handleStatusChange = async (status: LeadStatus) => {
    if (!id || !lead || lead.status === status) return;
    setStatusUpdating(true);
    try {
      await updateLeadStatus(id, status);
      setLead({ ...lead, status });
      showToast(`Status updated to ${status}`, 'success');
    } catch {
      showToast('Failed to update status', 'error');
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleAddNote = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!id || !noteText.trim()) return;
    setNoteSaving(true);
    try {
      await addLeadNote(id, noteText.trim());
      const refreshed = await fetchLeadById(id);
      setLead(refreshed);
      setNoteText('');
      showToast('Note added', 'success');
    } catch {
      showToast('Failed to add note', 'error');
    } finally {
      setNoteSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteLead(id);
      showToast('Lead deleted successfully', 'success');
      navigate('/leads');
    } catch {
      showToast('Failed to delete lead', 'error');
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (loading) return <FullPageSpinner label="Loading lead..." />;
  if (!lead) return <EmptyState title="Lead not found" description="This lead may have been deleted." action={<Link to="/leads" className="btn-primary">Back to Leads</Link>} />;

  const infoItems = [
    { icon: Mail, label: 'Email', value: lead.email, href: `mailto:${lead.email}` },
    { icon: Phone, label: 'Phone', value: lead.phone || '—', href: lead.phone ? `tel:${lead.phone}` : undefined },
    { icon: Building2, label: 'Company', value: lead.company || '—' },
    { icon: Globe, label: 'Source', value: lead.source },
    { icon: Calendar, label: 'Created', value: formatDate(lead.created_at) },
    { icon: Calendar, label: 'Updated', value: formatDate(lead.updated_at) },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back bar */}
      <div className="flex items-center justify-between gap-4">
        <Link to="/leads" className="btn-ghost px-2.5">
          <ArrowLeft className="w-[18px] h-[18px]" /> Back to Leads
        </Link>
        <div className="flex items-center gap-2">
          <Link to={`/leads/${lead.id}/edit`} className="btn-secondary">
            <Pencil className="w-4 h-4" /> <span className="hidden sm:inline">Edit</span>
          </Link>
          <button onClick={() => setDeleteOpen(true)} className="btn-danger">
            <Trash2 className="w-4 h-4" /> <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — lead info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile header */}
          <div className="card p-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-400 flex items-center justify-center text-white font-extrabold text-2xl shrink-0 shadow-sm">
                {lead.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{lead.name}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{lead.company || 'Independent'}</p>
                <div className="mt-2">
                  <StatusBadge status={lead.status} size="md" />
                </div>
              </div>
            </div>

            {/* Status changer */}
            <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
              <label className="label-text">Change Status</label>
              <div className="relative inline-block w-full sm:w-56">
                <select
                  value={lead.status}
                  onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
                  disabled={statusUpdating}
                  className="input-field pr-9 appearance-none cursor-pointer"
                >
                  {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Info grid */}
          <div className="card p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">Contact Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {infoItems.map((item) => (
                <div key={item.label} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                    <item.icon className="w-[18px] h-[18px] text-slate-500 dark:text-slate-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{item.label}</p>
                    {item.href ? (
                      <a href={item.href} className="text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-brand-600 dark:hover:text-brand-400 break-all">
                        {item.value}
                      </a>
                    ) : (
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 break-all">{item.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right — notes timeline */}
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Follow-up Notes</h3>
            </div>

            {/* Add note form */}
            <form onSubmit={handleAddNote} className="mb-5">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a follow-up note..."
                rows={3}
                className="input-field resize-none"
              />
              <button type="submit" disabled={!noteText.trim() || noteSaving} className="btn-primary w-full mt-2 text-sm">
                {noteSaving ? <Spinner size={16} className="text-white" /> : <Send className="w-3.5 h-3.5" />}
                Add Note
              </button>
            </form>

            {/* Timeline */}
            {lead.notes.length === 0 ? (
              <div className="py-8 text-center">
                <Clock className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-sm text-slate-400 dark:text-slate-500">No notes yet. Add the first follow-up note above.</p>
              </div>
            ) : (
              <div className="relative space-y-4 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200 dark:before:bg-slate-700">
                {[...lead.notes].reverse().map((note, i) => (
                  <div key={i} className="relative pl-10">
                    <div className="absolute left-0 top-0.5 w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-950/50 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                    </div>
                    <div className="card p-3.5 bg-slate-50/50 dark:bg-slate-800/30 border-slate-200/50">
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{note.text}</p>
                      <p className="mt-2 text-xs font-medium text-slate-400 dark:text-slate-500">{formatDateTime(note.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete modal */}
      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Lead"
        footer={
          <>
            <button onClick={() => setDeleteOpen(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleDelete} disabled={deleting} className="btn-danger">
              {deleting ? <Spinner size={16} className="text-white" /> : <Trash2 className="w-4 h-4" />}
              Delete
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Are you sure you want to delete <span className="font-semibold text-slate-900 dark:text-white">{lead.name}</span>? This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
