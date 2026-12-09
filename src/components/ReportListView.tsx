import { MapPin, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  REPORT_STATUSES,
  type ReportStatus,
  type RoadReport,
} from '../types/report';
import { ReportDetailModal } from './ReportDetailPanel';
import { ReportPhoto } from './ReportPhoto';
import { SeverityIndicator, StatusIndicator } from './StatusAndSeverity';

interface ReportListViewProps {
  reports: RoadReport[];
  onFocusOnMap: (report: RoadReport) => void;
  onGoToForm: () => void;
}

type StatusFilter = 'Semua' | ReportStatus;

export function ReportListView({
  reports,
  onFocusOnMap,
  onGoToForm,
}: ReportListViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeReport, setActiveReport] = useState<RoadReport | null>(null);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      Semua: reports.length,
      Baru: 0,
      Diverifikasi: 0,
      Diperbaiki: 0,
      Ditolak: 0,
    };
    for (const r of reports) {
      counts[r.status] += 1;
    }
    return counts;
  }, [reports]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      const matchesStatus =
        statusFilter === 'Semua' || r.status === statusFilter;
      const matchesQuery =
        !q ||
        r.description.toLowerCase().includes(q) ||
        r.damageType.toLowerCase().includes(q) ||
        r.reporterName.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [reports, statusFilter, searchQuery]);

  const filterTabs: StatusFilter[] = ['Semua', ...REPORT_STATUSES];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Daftar Laporan Warga
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau perkembangan verifikasi dan perbaikan titik kerusakan jalan desa.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari lokasi, jenis, atau pelapor..."
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            aria-label="Cari laporan kerusakan"
          />
        </div>
      </div>

      {/* Interactive Status Filter Controls */}
      <div
        className="flex gap-1.5 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Filter status laporan"
      >
        {filterTabs.map((tab) => {
          const active = statusFilter === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(tab)}
              className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`font-mono tabular-nums ${
                  active ? 'text-blue-100' : 'text-slate-400'
                }`}
              >
                {statusCounts[tab]}
              </span>
            </button>
          );
        })}
      </div>

      {filteredReports.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-slate-900">
            Tidak ada laporan untuk filter "{statusFilter}"
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Coba pilih status lain atau buat laporan baru jika Anda menemukan kerusakan jalan.
          </p>
          <button
            type="button"
            onClick={onGoToForm}
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800"
          >
            Laporkan Kerusakan Baru
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredReports.map((report) => (
            <article
              key={report.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300"
            >
              <div
                onClick={() => setActiveReport(report)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveReport(report);
                  }
                }}
                role="button"
                tabIndex={0}
                className="cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <ReportPhoto
                  photoUrl={report.photoUrl}
                  alt={`Foto ${report.damageType}`}
                  className="h-40 w-full"
                />

                <div className="mt-3.5 flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-slate-900">
                    {report.damageType}
                  </span>
                  <StatusIndicator status={report.status} />
                </div>

                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                  {report.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <SeverityIndicator severity={report.severity} />
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{report.reporterName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{report.createdAt}</span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
                </span>

                <button
                  type="button"
                  onClick={() => onFocusOnMap(report)}
                  className="inline-flex min-h-[36px] items-center rounded-lg px-2.5 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 whitespace-nowrap shrink-0"
                >
                  Lihat di Peta
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ReportDetailModal
        report={activeReport}
        onClose={() => setActiveReport(null)}
        onFocusOnMap={(r) => {
          setActiveReport(null);
          onFocusOnMap(r);
        }}
      />
    </div>
  );
}
