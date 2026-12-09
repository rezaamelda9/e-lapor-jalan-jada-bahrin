import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { ReportStatus, SeverityLevel } from '../types/report';

export function SeverityIndicator({
  severity,
  showPrefix = false,
}: {
  severity: SeverityLevel;
  showPrefix?: boolean;
}) {
  const config: Record<
    SeverityLevel,
    { text: string; dotColor: string; Icon: typeof AlertCircle }
  > = {
    Ringan: {
      text: 'text-emerald-700',
      dotColor: 'bg-emerald-600',
      Icon: CheckCircle2,
    },
    Sedang: {
      text: 'text-orange-700',
      dotColor: 'bg-orange-600',
      Icon: AlertTriangle,
    },
    Berat: {
      text: 'text-red-700',
      dotColor: 'bg-red-600',
      Icon: AlertCircle,
    },
  };

  const { text, dotColor } = config[severity];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${text}`}>
      <span className={`h-2 w-2 rounded-xs ${dotColor}`} aria-hidden="true" />
      <span>
        {showPrefix ? `Keparahan ${severity}` : severity}
      </span>
    </span>
  );
}

export function StatusIndicator({ status }: { status: ReportStatus }) {
  const config: Record<
    ReportStatus,
    { text: string; Icon: typeof Clock }
  > = {
    Baru: {
      text: 'text-blue-700',
      Icon: Clock,
    },
    Diverifikasi: {
      text: 'text-amber-700',
      Icon: ShieldCheck,
    },
    Diperbaiki: {
      text: 'text-emerald-700',
      Icon: CheckCircle2,
    },
    Ditolak: {
      text: 'text-slate-600',
      Icon: XCircle,
    },
  };

  const { text, Icon } = config[status];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${text}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
