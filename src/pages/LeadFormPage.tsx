import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, User, Mail, Phone, Building2, Globe, Tag, FileText, ChevronDown } from 'lucide-react';
import Spinner, { FullPageSpinner } from '../components/Spinner';
import { useToast } from '../contexts/ToastContext';
import { createLead, updateLead, fetchLeadById } from '../services/leadService';
import { LEAD_STATUSES, LEAD_SOURCES, type LeadStatus, type LeadInput } from '../types/lead';

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  source?: string;
  status?: string;
}

export default function LeadFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const isEdit = Boolean(id);

  const [form, setForm] = useState<LeadInput>({
    name: '', email: '', phone: '', company: '', source: 'Website', status: 'New', notes: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchLeadById(id)
      .then((lead) => {
        if (lead) {
          setForm({
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            company: lead.company,
            source: lead.source,
            status: lead.status,
            notes: '',
          });
        }
      })
      .catch(() => { showToast('Failed to load lead', 'error'); navigate('/leads'); })
      .finally(() => setLoading(false));
  }, [id, navigate, showToast]);

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.name.trim()) e.name = 'Name is required';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address';
    if (form.phone && !/^[\d\s+()-]{7,}$/.test(form.phone)) e.phone = 'Enter a valid phone number';
    if (!form.source) e.source = 'Source is required';
    if (!form.status) e.status = 'Status is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim(), email: form.email.trim() };
      if (isEdit && id) {
        await updateLead(id, payload);
        showToast('Lead updated successfully', 'success');
        navigate(`/leads/${id}`);
      } else {
        const created = await createLead(payload);
        showToast('Lead created successfully', 'success');
        navigate(`/leads/${created.id}`);
      }
    } catch (err) {
      showToast(isEdit ? 'Failed to update lead' : 'Failed to create lead', 'error');
      setSaving(false);
    }
  };

  const set = (field: keyof LeadInput, value: string) => {
    setForm((p) => ({ ...p, [field]: value }));
    setErrors((p) => ({ ...p, [field]: undefined }));
  };

  if (loading) return <FullPageSpinner label="Loading lead..." />;

  const fields: { key: keyof LeadInput; label: string; icon: typeof User; type: string; placeholder: string; required?: boolean; full?: boolean }[] = [
    { key: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'John Smith', required: true },
    { key: 'email', label: 'Email Address', icon: Mail, type: 'email', placeholder: 'john@company.com', required: true },
    { key: 'phone', label: 'Phone Number', icon: Phone, type: 'tel', placeholder: '+1 555-000-0000' },
    { key: 'company', label: 'Company', icon: Building2, type: 'text', placeholder: 'Acme Inc.' },
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <Link to="/leads" className="btn-ghost px-2.5">
          <ArrowLeft className="w-[18px] h-[18px]" /> Back to Leads
        </Link>
      </div>

      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{isEdit ? 'Edit Lead' : 'Add New Lead'}</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {isEdit ? 'Update the lead information below.' : 'Fill in the details to create a new lead.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 lg:p-8 space-y-6" noValidate>
        {/* Primary fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {fields.map((field) => (
            <div key={field.key} className={field.full ? 'sm:col-span-2' : ''}>
              <label className="label-text" htmlFor={field.key}>
                {field.label} {field.required && <span className="text-rose-500">*</span>}
              </label>
              <div className="relative">
                <field.icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400" />
                <input
                  id={field.key}
                  type={field.type}
                  value={form[field.key] as string}
                  onChange={(e) => set(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className={`input-field pl-11 ${errors[field.key as keyof FormErrors] ? 'border-rose-400 focus:ring-rose-400/30 focus:border-rose-400' : ''}`}
                />
              </div>
              {errors[field.key as keyof FormErrors] && (
                <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{errors[field.key as keyof FormErrors]}</p>
              )}
            </div>
          ))}
        </div>

        {/* Selects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="label-text" htmlFor="source">
              Lead Source <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 pointer-events-none" />
              <select
                id="source"
                value={form.source}
                onChange={(e) => set('source', e.target.value)}
                className={`input-field pl-11 pr-9 appearance-none cursor-pointer ${errors.source ? 'border-rose-400' : ''}`}
              >
                {LEAD_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
            {errors.source && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{errors.source}</p>}
          </div>

          <div>
            <label className="label-text" htmlFor="status">
              Status <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 pointer-events-none" />
              <select
                id="status"
                value={form.status}
                onChange={(e) => set('status', e.target.value as LeadStatus)}
                className={`input-field pl-11 pr-9 appearance-none cursor-pointer ${errors.status ? 'border-rose-400' : ''}`}
              >
                {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
            {errors.status && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{errors.status}</p>}
          </div>
        </div>

        {/* Notes */}
        {!isEdit && (
          <div>
            <label className="label-text" htmlFor="notes">
              <span className="inline-flex items-center gap-1.5"><FileText className="w-4 h-4" /> Initial Notes</span>
            </label>
            <textarea
              id="notes"
              value={form.notes ?? ''}
              onChange={(e) => set('notes', e.target.value)}
              placeholder="Add any initial notes about this lead..."
              rows={4}
              className="input-field resize-none"
            />
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <Link to="/leads" className="btn-secondary">Cancel</Link>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? <Spinner size={16} className="text-white" /> : <Save className="w-4 h-4" />}
            {isEdit ? 'Save Changes' : 'Create Lead'}
          </button>
        </div>
      </form>
    </div>
  );
}
