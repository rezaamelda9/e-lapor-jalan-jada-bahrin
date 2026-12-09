import { Calendar, Check, MapPin, Wrench } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  REPORT_STATUSES,
  WORK_PROGRESS_STATUSES,
  type RepairLogEntry,
  type ReportStatus,
  type RoadReport,
  type WorkProgressStatus,
} from '../types/report';
import { ReportPhoto } from './ReportPhoto';
import { SeverityIndicator, StatusIndicator } from './StatusAndSeverity';

interface OfficerViewProps {
  reports: RoadReport[];
  onUpdateStatus: (
    reportId: string,
    newStatus: ReportStatus,
    repairInput: Omit<RepairLogEntry, 'id' | 'reportStatus'>
  ) => void;
  onFocusOnMap: (report: RoadReport) => void;
}

type StatusFilter = 'Semua' | ReportStatus;

interface RepairFormState {
  reportId: string;
  targetStatus: ReportStatus;
  actionDate: string;
  workStatus: WorkProgressStatus;
  estimatedCost: string;
  note: string;
}

function getDefaultDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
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

export function OfficerView({
  reports,
  onUpdateStatus,
  onFocusOnMap,
}: OfficerViewProps) {
  const [filter, setFilter] = useState<StatusFilter>('Semua');
  const [repairForm, setRepairForm] = useState<RepairFormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const counts = useMemo(() => {
    const map: Record<ReportStatus, number> = {
      Baru: 0,
      Diverifikasi: 0,
      Diperbaiki: 0,
      Ditolak: 0,
    };
    for (const r of reports) {
      map[r.status] += 1;
    }
    return map;
  }, [reports]);

  const visibleReports = useMemo(() => {
    if (filter === 'Semua') return reports;
    return reports.filter((r) => r.status === filter);
  }, [reports, filter]);

  const handleOpenStatusForm = (
    report: RoadReport,
    selectedStatus: ReportStatus
  ) => {
    setFormError(null);
    const defaultWorkStatus: WorkProgressStatus =
      selectedStatus === 'Diperbaiki'
        ? 'Selesai'
        : selectedStatus === 'Diverifikasi'
          ? 'Dijadwalkan'
          : 'Dijadwalkan';

    setRepairForm({
      reportId: report.id,
      targetStatus: selectedStatus,
      actionDate: getDefaultDateString(),
      workStatus: defaultWorkStatus,
      estimatedCost: '',
      note: '',
    });
  };

  const handleSubmitRepairForm = (e: FormEvent) => {
    e.preventDefault();
    if (!repairForm) return;

    if (!repairForm.actionDate) {
      setFormError('Mohon pilih tanggal tindakan.');
      return;
    }
    if (!repairForm.note.trim()) {
      setFormError('Mohon isi catatan singkat tindakan perbaikan.');
      return;
    }

    onUpdateStatus(repairForm.reportId, repairForm.targetStatus, {
      actionDate: repairForm.actionDate,
      workStatus: repairForm.workStatus,
      estimatedCost: repairForm.estimatedCost.trim() || 'Rp 0',
      note: repairForm.note.trim(),
    });

    setSavedNotice(
      `Status ${repairForm.reportId} diubah menjadi "${repairForm.targetStatus}" dan catatan perbaikan disimpan`
    );
    setRepairForm(null);
    setFormError(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Halaman Petugas Desa
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pilih status baru pada laporan untuk mengisi catatan perbaikan dan memperbarui progres lapangan.
          </p>
        </div>

        {savedNotice && (
          <div
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800"
            role="status"
          >
            <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{savedNotice}</span>
          </div>
        )}
      </div>

      {/* 4-Column Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {REPORT_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(filter === status ? 'Semua' : status)}
            className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-colors ${
              filter === status
                ? 'border-blue-700 bg-blue-50/60'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <StatusIndicator status={status} />
            <span className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900">
              {counts[status]}
            </span>
            <span className="mt-0.5 text-xs text-slate-500">
              Laporan {status.toLowerCase()}
            </span>
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex gap-1.5 overflow-x-auto">
          {(['Semua', ...REPORT_STATUSES] as StatusFilter[]).map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`min-h-[40px] shrink-0 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
        <span className="hidden text-xs font-medium tabular-nums text-slate-500 sm:inline">
          Menampilkan {visibleReports.length} dari {reports.length} laporan
        </span>
      </div>

      {/* Officer Action List */}
      <div className="space-y-3">
        {visibleReports.map((report) => {
          const isEditingThisReport = repairForm?.reportId === report.id;
          const latestRepair = report.repairHistory?.[0];

          return (
            <div
              key={report.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start gap-3.5">
                  <ReportPhoto
                    photoUrl={report.photoUrl}
                    alt={`Foto ${report.damageType}`}
                    className="h-20 w-20 shrink-0 sm:h-24 sm:w-24"
                    compact
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-mono font-semibold tabular-nums text-slate-700">
                        {report.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <SeverityIndicator severity={report.severity} />
                      <span aria-hidden="true">·</span>
                      <span>{report.createdAt}</span>
                    </div>

                    <h3 className="mt-1 text-base font-bold text-slate-900">
                      {report.damageType} — {report.reporterName}
                    </h3>

                    <p className="mt-1 text-sm text-slate-700">
                      {report.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => onFocusOnMap(report)}
                        className="inline-flex min-h-[32px] items-center gap-1 font-mono tabular-nums text-blue-700 hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
                        </span>
                      </button>

                      {report.repairHistory && report.repairHistory.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-slate-600 tabular-nums">
                          <Wrench className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          <span>
                            {report.repairHistory.length} catatan perbaikan
                          </span>
                        </span>
                      )}
                    </div>

                    {latestRepair && !isEditingThisReport && (
                      <div className="mt-2.5 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium text-slate-800">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            {formatActionDate(latestRepair.actionDate)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Pengerjaan: {latestRepair.workStatus}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {latestRepair.estimatedCost}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-600">{latestRepair.note}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Status Switcher Buttons */}
                <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-3 lg:shrink-0 lg:border-t-0 lg:pt-0">
                  <span className="text-xs font-medium text-slate-500">
                    Ubah Status Laporan
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                    {REPORT_STATUSES.map((status) => {
                      const isCurrent = report.status === status;
                      const isPendingTarget =
                        isEditingThisReport &&
                        repairForm?.targetStatus === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => handleOpenStatusForm(report, status)}
                          className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                            isPendingTarget
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : isCurrent
                                ? 'border-blue-700 bg-blue-700 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {status}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Inline Repair Note Form triggered when changing status */}
              {isEditingThisReport && repairForm && (
                <form
                  onSubmit={handleSubmitRepairForm}
                  className="mt-4 space-y-4 border-t border-slate-200 pt-4"
                  noValidate
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">
                        Form Catatan Perbaikan · Status "{repairForm.targetStatus}"
                      </h4>
                      <p className="text-xs text-slate-500">
                        Lengkapi rincian tindakan sebelum menyimpan perubahan status.
                      </p>
                    </div>
                  </div>

                  {formError && (
                    <p className="text-xs font-semibold text-red-700" role="alert">
                      {formError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor={`action-date-${report.id}`}
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Tanggal Tindakan
                      </label>
                      <input
                        id={`action-date-${report.id}`}
                        type="date"
                        value={repairForm.actionDate}
                        onChange={(e) =>
                          setRepairForm((prev) =>
                            prev ? { ...prev, actionDate: e.target.value } : null
                          )
                        }
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-slate-700">
                        Status Pengerjaan
                      </span>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {WORK_PROGRESS_STATUSES.map((ws) => {
                          const active = repairForm.workStatus === ws;
                          return (
                            <button
                              key={ws}
                              type="button"
                              onClick={() =>
                                setRepairForm((prev) =>
                                  prev ? { ...prev, workStatus: ws } : null
                                )
                              }
                              className={`min-h-[44px] rounded-xl border px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                                active
                                  ? 'border-blue-700 bg-blue-50 text-blue-800'
                                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              {ws}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`estimated-cost-${report.id}`}
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Perkiraan Biaya
                      </label>
                      <input
                        id={`estimated-cost-${report.id}`}
                        type="text"
                        value={repairForm.estimatedCost}
                        onChange={(e) =>
                          setRepairForm((prev) =>
                            prev
                              ? { ...prev, estimatedCost: e.target.value }
                              : null
                          )
                        }
                        placeholder="Contoh: Rp 1.500.000"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`repair-note-${report.id}`}
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Catatan Singkat
                    </label>
                    <textarea
                      id={`repair-note-${report.id}`}
                      rows={2}
                      value={repairForm.note}
                      onChange={(e) =>
                        setRepairForm((prev) =>
                          prev ? { ...prev, note: e.target.value } : null
                        )
                      }
                      placeholder="Tuliskan ringkasan tindakan, material yang disiapkan, atau alasan status..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none"
                      required
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap"
                    >
                      Simpan Status & Catatan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRepairForm(null);
                        setFormError(null);
                      }}
                      className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}

        {visibleReports.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center text-sm text-slate-500">
            Belum ada laporan dengan status "{filter}".
          </div>
        )}
      </div>
    </div>
  );
}
