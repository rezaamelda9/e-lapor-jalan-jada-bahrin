import {
  ClipboardList,
  Map as MapIcon,
  PlusCircle,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { HomeMapView } from './components/HomeMapView';
import { OfficerView } from './components/OfficerView';
import { ReportFormView } from './components/ReportFormView';
import { ReportListView } from './components/ReportListView';
import {
  INITIAL_REPORTS,
  type RepairLogEntry,
  type ReportStatus,
  type RoadReport,
} from './types/report';

type ActivePage = 'beranda' | 'lapor' | 'daftar' | 'petugas';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('beranda');
  const [reports, setReports] = useState<RoadReport[]>(INITIAL_REPORTS);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const handleAddReport = (
    input: Omit<RoadReport, 'id' | 'status' | 'createdAt'>
  ): RoadReport => {
    const nextNumber = reports.length + 1;
    const formattedId = `LPR-${String(nextNumber).padStart(3, '0')}`;
    const now = new Date();
    const dateText = now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const newReport: RoadReport = {
      ...input,
      id: formattedId,
      status: 'Baru',
      createdAt: dateText,
      repairHistory: [],
    };

    setReports((prev) => [newReport, ...prev]);
    return newReport;
  };

  const handleUpdateStatus = (
    reportId: string,
    newStatus: ReportStatus,
    repairInput: Omit<RepairLogEntry, 'id' | 'reportStatus'>
  ) => {
    setReports((prev) =>
      prev.map((item) => {
        if (item.id !== reportId) return item;
        const existingHistory = item.repairHistory ?? [];
        const newEntry: RepairLogEntry = {
          id: `PRB-${String(existingHistory.length + 1).padStart(3, '0')}`,
          reportStatus: newStatus,
          ...repairInput,
        };
        return {
          ...item,
          status: newStatus,
          officerNote: repairInput.note || item.officerNote,
          repairHistory: [newEntry, ...existingHistory],
        };
      })
    );
  };

  const handleFocusOnMap = (report: RoadReport) => {
    setSelectedReportId(report.id);
    setActivePage('beranda');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (page: ActivePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: {
    id: ActivePage;
    label: string;
    mobileLabel: string;
    Icon: typeof MapIcon;
  }[] = [
    {
      id: 'beranda',
      label: 'Beranda Peta',
      mobileLabel: 'Peta',
      Icon: MapIcon,
    },
    {
      id: 'lapor',
      label: 'Lapor Jalan',
      mobileLabel: 'Lapor',
      Icon: PlusCircle,
    },
    {
      id: 'daftar',
      label: 'Daftar Laporan',
      mobileLabel: 'Laporan',
      Icon: ClipboardList,
    },
    {
      id: 'petugas',
      label: 'Petugas',
      mobileLabel: 'Petugas',
      Icon: ShieldCheck,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Sticky Top Header: 3-zone contract on desktop, compact 48px bar on mobile */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:h-16 md:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('beranda')}
            className="min-w-0 truncate text-left text-sm font-bold tracking-tight text-slate-900 sm:text-base md:text-lg md:shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
          >
            E-Lapor Jalan Desa Jada Bahrin
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-7"
            aria-label="Navigasi utama"
          >
            {navItems.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${
                    active
                      ? 'font-semibold text-blue-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-blue-700"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('lapor')}
              className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0 md:min-h-[42px] md:px-4 md:py-2 md:text-sm"
            >
              Buat Laporan
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-5 pb-24 sm:px-6 md:pt-7 md:pb-12">
        {activePage === 'beranda' && (
          <HomeMapView
            reports={reports}
            selectedReportId={selectedReportId}
            onSelectReportId={setSelectedReportId}
            onGoToForm={() => handleNavigate('lapor')}
          />
        )}

        {activePage === 'lapor' && (
          <ReportFormView
            existingReports={reports}
            onSubmitReport={handleAddReport}
            onViewOnMap={handleFocusOnMap}
          />
        )}

        {activePage === 'daftar' && (
          <ReportListView
            reports={reports}
            onFocusOnMap={handleFocusOnMap}
            onGoToForm={() => handleNavigate('lapor')}
          />
        )}

        {activePage === 'petugas' && (
          <OfficerView
            reports={reports}
            onUpdateStatus={handleUpdateStatus}
            onFocusOnMap={handleFocusOnMap}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden border-t border-slate-200 bg-white md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 text-xs text-slate-500">
          <span>E-Lapor Jalan Desa Jada Bahrin · Pemerintah Desa Jada Bahrin</span>
          <span>Ruas Perbatasan Jada Bahrin – Balunijuk</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation (< 768px) */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe md:hidden"
        aria-label="Navigasi seluler"
      >
        <div className="grid h-[60px] grid-cols-4 items-center">
          {navItems.map((item) => {
            const active = activePage === item.id;
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-blue-700' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon
                  className="h-5 w-5"
                  strokeWidth={active ? 2.25 : 1.8}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
