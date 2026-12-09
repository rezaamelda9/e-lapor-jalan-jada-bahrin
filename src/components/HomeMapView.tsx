import { ChevronRight, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  REPORT_STATUSES,
  SEVERITY_LEVELS,
  type ReportStatus,
  type RoadReport,
  type SeverityLevel,
} from '../types/report';
import { ReportDetailContent, ReportDetailModal } from './ReportDetailPanel';
import { RoadMap } from './RoadMap';
import { SeverityIndicator, StatusIndicator } from './StatusAndSeverity';

interface HomeMapViewProps {
  reports: RoadReport[];
  selectedReportId: string | null;
  onSelectReportId: (id: string | null) => void;
  onGoToForm: () => void;
}

export function HomeMapView({
  reports,
  selectedReportId,
  onSelectReportId,
  onGoToForm,
}: HomeMapViewProps) {
  const [mobileModalReport, setMobileModalReport] = useState<RoadReport | null>(
    null
  );

  const summary = useMemo(() => {
    const byStatus: Record<ReportStatus, number> = {
      Baru: 0,
      Diverifikasi: 0,
      Diperbaiki: 0,
      Ditolak: 0,
    };
    const bySeverity: Record<SeverityLevel, number> = {
      Ringan: 0,
      Sedang: 0,
      Berat: 0,
    };

    for (const report of reports) {
      byStatus[report.status] += 1;
      bySeverity[report.severity] += 1;
    }

    return {
      total: reports.length,
      byStatus,
      bySeverity,
    };
  }, [reports]);

  const selectedReport =
    reports.find((r) => r.id === selectedReportId) ?? null;

  const handleMarkerClick = (report: RoadReport) => {
    onSelectReportId(report.id);
  };

  const handleListRowClick = (report: RoadReport) => {
    onSelectReportId(report.id);
    if (window.innerWidth < 1024) {
      setMobileModalReport(report);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Peta Kondisi Jalan Desa Jada Bahrin
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Ruas perbatasan Desa Jada Bahrin dan Balunijuk dekat MA Sabilul Muhtadin. Ketuk titik warna pada peta untuk melihat detail laporan.
        </p>
      </div>

      {/* Summary Cards Above Map */}
      <section
        className="grid grid-cols-1 gap-3 lg:grid-cols-12"
        aria-label="Ringkasan laporan jalan"
      >
        {/* Total Laporan */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3.5 lg:col-span-3 lg:flex-col lg:items-start lg:justify-between lg:p-4">
          <div>
            <span className="text-xs font-medium text-slate-500">
              Total Laporan
            </span>
            <p className="mt-0.5 text-xs text-slate-400 hidden lg:block">
              Titik tercatat di ruas jalan
            </p>
          </div>
          <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 lg:mt-2 lg:text-3xl">
            {summary.total}
          </span>
        </div>

        {/* Jumlah per Status */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-5">
          <span className="block text-xs font-medium text-slate-500">
            Jumlah per Status
          </span>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
            {REPORT_STATUSES.map((status) => (
              <div key={status} className="flex flex-col gap-1">
                <StatusIndicator status={status} />
                <span className="font-mono text-xl font-bold tabular-nums text-slate-900">
                  {summary.byStatus[status]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Jumlah per Tingkat Keparahan */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-4">
          <span className="block text-xs font-medium text-slate-500">
            Tingkat Keparahan
          </span>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {SEVERITY_LEVELS.map((severity) => (
              <div key={severity} className="flex flex-col gap-1">
                <SeverityIndicator severity={severity} />
                <span className="font-mono text-xl font-bold tabular-nums text-slate-900">
                  {summary.bySeverity[severity]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
        {/* Map Viewport */}
        <div className="lg:col-span-8">
          <RoadMap
            mode="explore"
            reports={reports}
            selectedReportId={selectedReportId}
            onSelectReport={handleMarkerClick}
            heightClassName="h-[400px] sm:h-[480px] lg:h-[600px]"
          />
        </div>

        {/* Right Inspector Panel (Desktop) / Compact List (Mobile) */}
        <aside className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 lg:col-span-4 lg:h-[600px]">
          {selectedReport ? (
            <div className="hidden h-full overflow-y-auto lg:block">
              <ReportDetailContent
                report={selectedReport}
                onClose={() => onSelectReportId(null)}
              />
            </div>
          ) : null}

          <div
            className={`flex h-full flex-col ${
              selectedReport ? 'lg:hidden' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Titik Laporan Terbaru
                </h2>
                <p className="text-xs text-slate-500">
                  Pilih item untuk melihat detail dan lokasi
                </p>
              </div>
              <button
                type="button"
                onClick={onGoToForm}
                className="min-h-[36px] rounded-lg px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50 whitespace-nowrap lg:hidden"
              >
                + Lapor
              </button>
            </div>

            <div className="mt-2 flex-1 divide-y divide-slate-100 overflow-y-auto">
              {reports.map((report) => {
                const isSelected = report.id === selectedReportId;
                return (
                  <button
                    key={report.id}
                    type="button"
                    onClick={() => handleListRowClick(report)}
                    className={`flex min-h-[64px] w-full items-center justify-between gap-3 py-3 px-2 text-left transition-colors hover:bg-slate-50 rounded-xl ${
                      isSelected ? 'bg-blue-50/70' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 truncate">
                          {report.damageType}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <SeverityIndicator severity={report.severity} />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        {report.description}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500">
                        <StatusIndicator status={report.status} />
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <MapPin className="h-3 w-3" aria-hidden="true" />
                          {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
                        </span>
                      </div>
                    </div>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Sheet for Marker / Row Details */}
      <ReportDetailModal
        report={mobileModalReport}
        onClose={() => setMobileModalReport(null)}
      />
    </div>
  );
}
