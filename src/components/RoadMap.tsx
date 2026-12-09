import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Crosshair, Layers } from 'lucide-react';
import { useEffect, useRef } from 'react';
import {
  MAP_CENTER,
  ROAD_SEGMENT_COORDS,
  SEVERITY_HEX,
  type RoadReport,
} from '../types/report';

interface RoadMapProps {
  mode: 'explore' | 'picker';
  reports: RoadReport[];
  selectedReportId?: string | null;
  onSelectReport?: (report: RoadReport) => void;
  pickedLocation?: { lat: number; lng: number } | null;
  focusPickedTick?: number;
  onPickLocation?: (lat: number, lng: number) => void;
  heightClassName?: string;
}

export function RoadMap({
  mode,
  reports,
  selectedReportId,
  onSelectReport,
  pickedLocation,
  focusPickedTick = 0,
  onPickLocation,
  heightClassName = 'h-[420px] lg:h-[600px]',
}: RoadMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const pickerLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectReportRef = useRef(onSelectReport);
  const onPickLocationRef = useRef(onPickLocation);

  onSelectReportRef.current = onSelectReport;
  onPickLocationRef.current = onPickLocation;

  // Initialize Leaflet map once
  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    const map = L.map(container, {
      center: MAP_CENTER,
      zoom: 17,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    // Draw road segment casing + main line for high visibility on OSM
    L.polyline(ROAD_SEGMENT_COORDS, {
      color: '#1E293B',
      weight: 9,
      opacity: 0.25,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    const roadLine = L.polyline(ROAD_SEGMENT_COORDS, {
      color: '#1D4ED8',
      weight: 5,
      opacity: 0.9,
      lineCap: 'round',
      lineJoin: 'round',
    }).addTo(map);

    roadLine.bindTooltip('Ruas Jalan Perbatasan Jada Bahrin – Balunijuk', {
      sticky: true,
      direction: 'top',
    });

    const markersLayer = L.layerGroup().addTo(map);
    const pickerLayer = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersLayerRef.current = markersLayer;
    pickerLayerRef.current = pickerLayer;

    // Handle click-to-pick location in picker mode
    map.on('click', (e: L.LeafletMouseEvent) => {
      if (mode === 'picker' && onPickLocationRef.current) {
        onPickLocationRef.current(
          Number(e.latlng.lat.toFixed(6)),
          Number(e.latlng.lng.toFixed(6))
        );
      }
    });

    // Ensure proper sizing after mount/tab transitions
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      pickerLayerRef.current = null;
    };
  }, [mode]);

  const markerMapRef = useRef<Map<string, L.CircleMarker>>(new Map());

  // Render report markers whenever reports or selectedReportId changes
  useEffect(() => {
    const layer = markersLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;

    layer.clearLayers();
    markerMapRef.current.clear();

    const escapeHtml = (value: string) =>
      value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    reports.forEach((report) => {
      const isSelected = report.id === selectedReportId;
      const color = SEVERITY_HEX[report.severity];

      if (mode === 'explore') {
        if (isSelected) {
          L.circleMarker([report.latitude, report.longitude], {
            radius: 17,
            color,
            weight: 2,
            opacity: 0.55,
            fillColor: color,
            fillOpacity: 0.18,
          }).addTo(layer);
        }

        const marker = L.circleMarker([report.latitude, report.longitude], {
          radius: isSelected ? 10 : 8.5,
          color: '#FFFFFF',
          weight: 2.5,
          opacity: 1,
          fillColor: color,
          fillOpacity: 1,
        }).addTo(layer);

        const mediaHtml = report.photoUrl
          ? `<img src="${escapeHtml(report.photoUrl)}" alt="Foto ${escapeHtml(report.damageType)}" style="width:100%; height:132px; object-fit:cover; border-radius:10px; border:1px solid #E2E8F0; display:block;" />`
          : `<div style="width:100%; height:112px; border-radius:10px; border:1px solid #E2E8F0; background:#F1F5F9; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; color:#64748B;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path>
                <circle cx="12" cy="13" r="3"></circle>
              </svg>
              <span style="font-size:11px; font-weight:500; color:#64748B;">Foto belum dilampirkan</span>
            </div>`;

        const latestRepair = report.repairHistory?.[0];
        const repairPopupHtml = latestRepair
          ? `<div style="margin-top:8px; padding-top:7px; border-top:1px solid #E2E8F0; font-size:11px; color:#334155;">
              <div style="font-weight:700; color:#0F172A;">Riwayat Perbaikan (${report.repairHistory?.length ?? 0})</div>
              <div style="margin-top:2px; color:#475569;">${escapeHtml(latestRepair.workStatus)} · ${escapeHtml(latestRepair.estimatedCost)}</div>
              <div style="margin-top:2px; color:#334155;">${escapeHtml(latestRepair.note)}</div>
            </div>`
          : '';

        const popupHtml = `
          <div style="font-family:'Plus Jakarta Sans',sans-serif; width:236px; max-width:100%; color:#0F172A;">
            ${mediaHtml}
            <div style="margin-top:8px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <strong style="font-size:14px; font-weight:700;">${escapeHtml(report.damageType)}</strong>
              <span style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:600; color:#334155;">
                <span style="width:8px; height:8px; border-radius:9999px; background:${color}; display:inline-block;"></span>
                ${escapeHtml(report.severity)}
              </span>
            </div>
            <p style="margin:5px 0 0; font-size:12px; line-height:1.45; color:#334155;">${escapeHtml(report.description)}</p>
            <div style="margin-top:8px; padding-top:6px; border-top:1px solid #F1F5F9; display:flex; justify-content:space-between; gap:8px; font-size:11px; color:#64748B;">
              <span>${escapeHtml(report.reporterName)}</span>
              <span style="font-weight:600; color:#1E293B;">${escapeHtml(report.status)}</span>
            </div>
            <div style="margin-top:3px; font-family:'JetBrains Mono',monospace; font-size:10px; color:#64748B;">
              ${report.latitude.toFixed(6)}, ${report.longitude.toFixed(6)}
            </div>
            ${repairPopupHtml}
          </div>
        `;

        marker.bindPopup(popupHtml, {
          maxWidth: 268,
          minWidth: 236,
          autoPanPadding: [24, 64],
        });

        marker.on('click', () => {
          onSelectReportRef.current?.(report);
        });

        markerMapRef.current.set(report.id, marker);
      } else {
        // Picker mode shows subtle reference markers for existing reports
        const marker = L.circleMarker([report.latitude, report.longitude], {
          radius: 6,
          color: '#FFFFFF',
          weight: 1.5,
          opacity: 0.85,
          fillColor: color,
          fillOpacity: 0.55,
          interactive: false,
        }).addTo(layer);
        marker.addTo(layer);
      }
    });
  }, [reports, selectedReportId, mode]);

  // Open popup and smoothly pan to selected report in explore mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'explore' || !selectedReportId) return;
    const marker = markerMapRef.current.get(selectedReportId);
    if (marker && !marker.isPopupOpen()) {
      marker.openPopup();
    }
  }, [selectedReportId, reports, mode]);

  // Render picked location marker in picker mode
  useEffect(() => {
    const pickerLayer = pickerLayerRef.current;
    if (!pickerLayer) return;

    pickerLayer.clearLayers();

    if (mode === 'picker' && pickedLocation) {
      const pinIcon = L.divIcon({
        className: 'custom-picker-pin',
        html: `<div style="position:relative; width:32px; height:32px; display:flex; align-items:center; justify-content:center;">
          <span style="position:absolute; width:28px; height:28px; border-radius:9999px; background:rgba(29,78,216,0.22);"></span>
          <span style="position:relative; width:16px; height:16px; border-radius:9999px; background:#1D4ED8; border:3px solid #FFFFFF; box-shadow:0 2px 6px rgba(15,23,42,0.35);"></span>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      L.marker([pickedLocation.lat, pickedLocation.lng], { icon: pinIcon }).addTo(pickerLayer);
    }
  }, [pickedLocation, mode]);

  // Center map on picked location when triggered via GPS or quick-select button
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'picker' || !pickedLocation || focusPickedTick === 0) {
      return;
    }
    map.setView([pickedLocation.lat, pickedLocation.lng], Math.max(map.getZoom(), 17), {
      animate: true,
    });
  }, [focusPickedTick, pickedLocation, mode]);

  const handleRecenter = () => {
    mapRef.current?.setView(MAP_CENTER, 17, { animate: true });
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
      <div
        ref={containerRef}
        className={`w-full ${heightClassName} ${mode === 'picker' ? 'cursor-crosshair' : ''}`}
        aria-label={
          mode === 'picker'
            ? 'Peta pilih titik lokasi kerusakan jalan'
            : 'Peta sebaran laporan jalan rusak Desa Jada Bahrin'
        }
      />

      {/* Top-left map context badge (functional button to recenter) */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-[450] flex items-start justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs font-medium text-slate-700 shadow-sm backdrop-blur-sm">
          <Layers className="h-3.5 w-3.5 text-blue-700 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {mode === 'picker'
              ? 'Klik peta untuk menentukan titik kerusakan'
              : 'Perbatasan Jada Bahrin – Balunijuk'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleRecenter}
          className="pointer-events-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 whitespace-nowrap shrink-0"
          title="Pusatkan ulang peta ke ruas jalan utama"
        >
          <Crosshair className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
          <span>Pusatkan</span>
        </button>
      </div>

      {/* Bottom-left severity legend in explore mode */}
      {mode === 'explore' && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-[450]">
          <div className="pointer-events-auto flex flex-wrap items-center gap-x-3.5 gap-y-1.5 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs text-slate-700 shadow-sm backdrop-blur-sm">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
              Ringan
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-600" aria-hidden="true" />
              Sedang
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-red-600" aria-hidden="true" />
              Berat
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
              <span className="h-1 w-3.5 rounded-full bg-blue-700" aria-hidden="true" />
              Ruas Jalan
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
