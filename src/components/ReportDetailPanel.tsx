import { Calendar, MapPin, Navigation, User, Wrench, X } from 'lucide-react';
import type { RoadReport } from '../types/report';
import { ReportPhoto } from './ReportPhoto';
import { SeverityIndicator, StatusIndicator } from './StatusAndSeverity';

interface ReportDetailContentProps {
  report: RoadReport;
  onClose?: () => void;
  onFocusOnMap?: (report: RoadReport) => void;
}

function formatActionDate(dateStr: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function ReportDetailContent({
  report,
  onClose,
  onFocusOnMap,
}: ReportDetailContentProps) {
  const repairHistory = report.repairHistory ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
            <span className="font-mono font-medium tabular-nums text-slate-600">
              {report.id}
            </span>
            <span aria-hidden="true">·</span>
            <span>{report.createdAt}</span>
          </div>
          <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-900">
            {report.damageType}
          </h3>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            aria-label="Tutup detail laporan"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-slate-100 py-2.5">
        <SeverityIndicator severity={report.severity} showPrefix />
        <span className="text-slate-300" aria-hidden="true">
          |
        </span>
        <StatusIndicator status={report.status} />
      </div>

      <ReportPhoto
        photoUrl={report.photoUrl}
        alt={`Foto kondisi ${report.damageType} - ${report.description}`}
        className="h-52 w-full"
      />

      <p className="text-sm leading-relaxed text-slate-700">
        {report.description}
      </p>

      <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="truncate font-medium text-slate-800">
            {report.reporterName}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="font-mono tabular-nums text-slate-700">
            {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
          </span>
        </div>
      </div>

      {/* Riwayat Perbaikan Section */}
      <section
        className="border-t border-slate-100 pt-3.5"
        aria-label="Riwayat perbaikan"
      >
        <div className="flex items-center justify-between gap-2">
          <h4 className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <Wrench className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Riwayat Perbaikan</span>
          </h4>
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {repairHistory.length} catatan
          </span>
        </div>

        {repairHistory.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            Belum ada catatan perbaikan untuk laporan ini.
          </p>
        ) : (
          <div className="mt-2.5 divide-y divide-slate-100">
            {repairHistory.map((entry) => (
              <div key={entry.id} className="py-2.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                    <Calendar
                      className="h-3.5 w-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                    {formatActionDate(entry.actionDate)}
                  </span>
                  <span className="font-semibold text-blue-700">
                    {entry.workStatus}
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span>Status: {entry.reportStatus}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-700">
                    Biaya: {entry.estimatedCost}
                  </span>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {entry.note}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {onFocusOnMap && (
        <button
          type="button"
          onClick={() => onFocusOnMap(report)}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <Navigation className="h-4 w-4" aria-hidden="true" />
          <span>Lihat Titik di Peta Beranda</span>
        </button>
      )}
    </div>
  );
}

interface ReportDetailModalProps {
  report: RoadReport | null;
  onClose: () => void;
  onFocusOnMap?: (report: RoadReport) => void;
}

export function ReportDetailModal({
  report,
  onClose,
  onFocusOnMap,
}: ReportDetailModalProps) {
  if (!report) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail laporan ${report.id}`}
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 shadow-xl sm:max-w-lg sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle indicator */}
        <div
          className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden"
          aria-hidden="true"
        />
        <ReportDetailContent
          report={report}
          onClose={onClose}
          onFocusOnMap={onFocusOnMap}
        />
      </div>
    </div>
  );
}
