export type DamageType = 'Lubang' | 'Retak' | 'Amblas' | 'Genangan' | 'Lainnya';

export type SeverityLevel = 'Ringan' | 'Sedang' | 'Berat';

export type ReportStatus = 'Baru' | 'Diverifikasi' | 'Diperbaiki' | 'Ditolak';

export type WorkProgressStatus = 'Dijadwalkan' | 'Proses' | 'Selesai';

export interface RepairLogEntry {
  id: string;
  reportStatus: ReportStatus;
  actionDate: string;
  workStatus: WorkProgressStatus;
  estimatedCost: string;
  note: string;
}

export interface RoadReport {
  id: string;
  reporterName: string;
  damageType: DamageType;
  severity: SeverityLevel;
  description: string;
  latitude: number;
  longitude: number;
  photoUrl?: string;
  status: ReportStatus;
  createdAt: string;
  officerNote?: string;
  repairHistory?: RepairLogEntry[];
}

export const MAP_CENTER: [number, number] = [-2.0385, 106.0595];

export const ROAD_SEGMENT_COORDS: [number, number][] = [
  [-2.039418, 106.060441],
  [-2.039007, 106.060307],
  [-2.037228, 106.058766],
];

export const DAMAGE_TYPES: DamageType[] = [
  'Lubang',
  'Retak',
  'Amblas',
  'Genangan',
  'Lainnya',
];

export const SEVERITY_LEVELS: SeverityLevel[] = ['Ringan', 'Sedang', 'Berat'];

export const REPORT_STATUSES: ReportStatus[] = [
  'Baru',
  'Diverifikasi',
  'Diperbaiki',
  'Ditolak',
];

export const WORK_PROGRESS_STATUSES: WorkProgressStatus[] = [
  'Dijadwalkan',
  'Proses',
  'Selesai',
];

export const SEVERITY_HEX: Record<SeverityLevel, string> = {
  Ringan: '#16A34A',
  Sedang: '#EA580C',
  Berat: '#DC2626',
};

export const INITIAL_REPORTS: RoadReport[] = [
  {
    id: 'LPR-001',
    reporterName: 'Reza Amelda',
    damageType: 'Lubang',
    severity: 'Sedang',
    description: 'Jalan berlubang di titik terparah dekat perbatasan',
    latitude: -2.039418,
    longitude: 106.060441,
    photoUrl: '/assets/aistudio/WhatsApp_Image_2026-12-07_at_06.55.16_d879da26.jpeg',
    status: 'Baru',
    createdAt: '9 Desember 2026',
    repairHistory: [],
  },
  {
    id: 'LPR-002',
    reporterName: 'Warga (contoh)',
    damageType: 'Lubang',
    severity: 'Ringan',
    description: 'Lubang kecil di ruas yang sama',
    latitude: -2.039212,
    longitude: 106.060374,
    status: 'Diverifikasi',
    createdAt: '9 Desember 2026',
    officerNote: 'Sudah dicek tim survei desa, masuk jadwal penambalan minggu ini.',
    repairHistory: [
      {
        id: 'PRB-001',
        reportStatus: 'Diverifikasi',
        actionDate: '2026-12-09',
        workStatus: 'Dijadwalkan',
        estimatedCost: 'Rp 750.000',
        note: 'Sudah dicek tim survei desa, masuk jadwal penambalan minggu ini.',
      },
    ],
  },
  {
    id: 'LPR-003',
    reporterName: 'Warga (contoh)',
    damageType: 'Retak',
    severity: 'Ringan',
    description: 'Retakan aspal menuju MA Sabilul Muhtadin',
    latitude: -2.038118,
    longitude: 106.059537,
    status: 'Baru',
    createdAt: '9 Desember 2026',
    repairHistory: [],
  },
];
