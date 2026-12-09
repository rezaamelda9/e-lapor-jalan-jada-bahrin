import {
  AlertCircle,
  CheckCircle2,
  Compass,
  MapPin,
  Trash2,
  Upload,
} from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  DAMAGE_TYPES,
  MAP_CENTER,
  SEVERITY_HEX,
  SEVERITY_LEVELS,
  type DamageType,
  type RoadReport,
  type SeverityLevel,
} from '../types/report';
import { RoadMap } from './RoadMap';

interface ReportFormViewProps {
  existingReports: RoadReport[];
  onSubmitReport: (
    data: Omit<RoadReport, 'id' | 'status' | 'createdAt'>
  ) => RoadReport;
  onViewOnMap: (report: RoadReport) => void;
}

export function ReportFormView({
  existingReports,
  onSubmitReport,
  onViewOnMap,
}: ReportFormViewProps) {
  const [reporterName, setReporterName] = useState('');
  const [damageType, setDamageType] = useState<DamageType>('Lubang');
  const [severity, setSeverity] = useState<SeverityLevel>('Sedang');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [photoFileName, setPhotoFileName] = useState<string>('');
  const [pickedLocation, setPickedLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [focusPickedTick, setFocusPickedTick] = useState(0);
  const [isLocating, setIsLocating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [geoMessage, setGeoMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [submittedReport, setSubmittedReport] = useState<RoadReport | null>(null);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoUrl(undefined);
    setPhotoFileName('');
  };

  const handleUseCurrentGps = () => {
    setGeoMessage(null);
    if (!navigator.geolocation) {
      setGeoMessage({
        type: 'error',
        text: 'Perangkat tidak mendukung GPS otomatis. Silakan klik langsung pada peta.',
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setPickedLocation({ lat, lng });
        setFocusPickedTick((t) => t + 1);
        setErrorMessage(null);
        setGeoMessage({
          type: 'success',
          text: 'Lokasi GPS berhasil diambil. Anda tetap dapat menggeser titik dengan mengklik peta.',
        });
      },
      (err) => {
        setIsLocating(false);
        const reason =
          err.code === err.PERMISSION_DENIED
            ? 'Izin akses lokasi ditolak. Silakan aktifkan izin lokasi atau klik titik jalan langsung di peta.'
            : 'Lokasi GPS tidak dapat ditemukan saat ini. Silakan klik titik jalan langsung di peta.';
        setGeoMessage({ type: 'error', text: reason });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePickCenterRoad = () => {
    setGeoMessage(null);
    setPickedLocation({
      lat: MAP_CENTER[0],
      lng: MAP_CENTER[1],
    });
    setFocusPickedTick((t) => t + 1);
    setErrorMessage(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = reporterName.trim();
    const trimmedDesc = description.trim();

    if (!trimmedName) {
      setErrorMessage('Mohon isi nama pelapor terlebih dahulu.');
      return;
    }
    if (!pickedLocation) {
      setErrorMessage(
        'Mohon klik titik lokasi kerusakan pada peta atau tekan "Gunakan lokasi saya" agar koordinat terisi.'
      );
      return;
    }
    if (!trimmedDesc) {
      setErrorMessage('Mohon tuliskan deskripsi singkat kondisi kerusakan.');
      return;
    }

    const created = onSubmitReport({
      reporterName: trimmedName,
      damageType,
      severity,
      description: trimmedDesc,
      latitude: pickedLocation.lat,
      longitude: pickedLocation.lng,
      photoUrl,
    });

    setSubmittedReport(created);
    setReporterName('');
    setDamageType('Lubang');
    setSeverity('Sedang');
    setDescription('');
    setPhotoUrl(undefined);
    setPhotoFileName('');
    setPickedLocation(null);
    setGeoMessage(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Laporkan Kerusakan Jalan
        </h1>
        <p className="text-sm text-slate-600">
          Tandai titik kerusakan di peta ruas Jada Bahrin – Balunijuk atau gunakan GPS perangkat Anda.
        </p>
      </div>

      {submittedReport && (
        <div
          className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center"
          role="status"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-emerald-950">
                Laporan {submittedReport.id} berhasil dicatat dengan status Baru
              </p>
              <p className="mt-0.5 text-xs text-emerald-800">
                {submittedReport.damageType} · {submittedReport.severity} di{' '}
                <span className="font-mono tabular-nums">
                  {submittedReport.latitude.toFixed(6)}, {submittedReport.longitude.toFixed(6)}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onViewOnMap(submittedReport)}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
          >
            Lihat di Peta Beranda
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left/Top Column: Interactive Map Picker */}
        <section className="space-y-3 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              1. Pilih Titik Lokasi di Peta
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleUseCurrentGps}
                disabled={isLocating}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100 disabled:opacity-60 whitespace-nowrap"
              >
                <Compass className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                <span>{isLocating ? 'Mengambil lokasi...' : 'Gunakan lokasi saya'}</span>
              </button>
              <button
                type="button"
                onClick={handlePickCenterRoad}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <MapPin className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                <span>Titik Tengah Ruas</span>
              </button>
            </div>
          </div>

          <RoadMap
            mode="picker"
            reports={existingReports}
            pickedLocation={pickedLocation}
            focusPickedTick={focusPickedTick}
            onPickLocation={(lat, lng) => {
              setPickedLocation({ lat, lng });
              setErrorMessage(null);
              setGeoMessage(null);
            }}
            heightClassName="h-[320px] sm:h-[380px] lg:h-[460px]"
          />

          {geoMessage && (
            <p
              className={`text-xs font-medium ${
                geoMessage.type === 'success' ? 'text-emerald-700' : 'text-amber-700'
              }`}
              role="status"
            >
              {geoMessage.text}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
            <div>
              <label
                htmlFor="lat-field"
                className="block text-xs font-medium text-slate-500"
              >
                Latitude (Otomatis)
              </label>
              <input
                id="lat-field"
                type="text"
                readOnly
                value={pickedLocation ? pickedLocation.lat.toFixed(6) : ''}
                placeholder="Klik peta..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-medium tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="lng-field"
                className="block text-xs font-medium text-slate-500"
              >
                Longitude (Otomatis)
              </label>
              <input
                id="lng-field"
                type="text"
                readOnly
                value={pickedLocation ? pickedLocation.lng.toFixed(6) : ''}
                placeholder="Klik peta..."
                className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-medium tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Right/Bottom Column: Form Fields */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6"
          noValidate
        >
          <h2 className="text-base font-semibold text-slate-900">
            2. Detail Laporan Warga
          </h2>

          {errorMessage && (
            <div
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-medium text-red-800"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="reporter-name"
              className="block text-sm font-medium text-slate-800"
            >
              Nama Pelapor
            </label>
            <input
              id="reporter-name"
              type="text"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
              required
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800">
              Jenis Kerusakan
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DAMAGE_TYPES.map((type) => {
                const active = damageType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDamageType(type)}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-blue-700 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800">
              Tingkat Keparahan
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SEVERITY_LEVELS.map((level) => {
                const active = severity === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSeverity(level)}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: SEVERITY_HEX[level] }}
                      aria-hidden="true"
                    />
                    <span>{level}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="report-description"
              className="block text-sm font-medium text-slate-800"
            >
              Deskripsi Kerusakan
            </label>
            <textarea
              id="report-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan kondisi jalan, perkiraan ukuran lubang/retakan, atau patokan terdekat..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
              required
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-800">
              Unggah Foto Kerusakan (Opsional)
            </span>

            {photoUrl ? (
              <div className="mt-2 space-y-2.5">
                <img
                  src={photoUrl}
                  alt="Pratinjau foto kerusakan"
                  className="h-44 w-full rounded-xl border border-slate-200 object-cover"
                />
                <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="truncate font-medium">{photoFileName}</span>
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1 font-semibold text-red-700 hover:bg-red-50 whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus Foto</span>
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="photo-upload"
                className="mt-2 flex min-h-[104px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center transition-colors hover:border-blue-600 hover:bg-blue-50/40"
              >
                <Upload className="h-5 w-5 text-slate-500" aria-hidden="true" />
                <span className="text-xs font-semibold text-slate-700">
                  Pilih atau ambil foto dari kamera HP
                </span>
                <span className="text-[11px] text-slate-500">
                  Format JPG, PNG, atau WebP
                </span>
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <button
            type="submit"
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            Kirim Laporan Jalan
          </button>
        </form>
      </div>
    </div>
  );
}
