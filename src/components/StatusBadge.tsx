import type { LeadStatus } from '../types/lead';
import { STATUS_COLORS } from '../types/lead';

export default function StatusBadge({ status, size = 'sm' }: { status: LeadStatus; size?: 'sm' | 'md' }) {
  const colors = STATUS_COLORS[status];
  const padding = size === 'md' ? 'px-3 py-1.5 text-sm' : 'px-2.5 py-1 text-xs';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${colors.bg} ${colors.text} ${padding}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
      {status}
    </span>
  );
}
