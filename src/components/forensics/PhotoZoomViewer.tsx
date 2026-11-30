import { useRef, useState } from 'react';
import { Crosshair, Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

interface PhotoScene {
  id: string;
  label: string;
  location: string;
  capturedAt: string;
  visualKey: 'b2_stairs' | 'cryo_watch';
  caption: string;
  hotspots: Array<{
    id: string;
    xPct: number;
    yPct: number;
    title: string;
    detail: string;
    minZoom: number;
  }>;
}

interface PhotoZoomViewerProps {
  scenes: PhotoScene[];
  unlockedIds: string[];
  onUnlockHotspot: (hotspotId: string) => void;
}

function ForensicSceneSvg({ visualKey }: { visualKey: 'b2_stairs' | 'cryo_watch' }) {
  if (visualKey === 'b2_stairs') {
    return (
      <svg
        viewBox="0 0 800 500"
        className="h-full w-full select-none"
        role="img"
        aria-label="B2 비상계단 도어 잠금 센서 감식 사진"
      >
        <defs>
          <pattern id="concrete" width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="20" height="20" fill="#131518" />
            <circle cx="5" cy="7" r="0.7" fill="#F1F0EB" fillOpacity="0.06" />
            <circle cx="15" cy="14" r="0.8" fill="#F1F0EB" fillOpacity="0.04" />
          </pattern>
        </defs>
        <rect width="800" height="500" fill="url(#concrete)" />

        {/* 철제 방화문 프레임 */}
        <rect x="260" y="30" width="280" height="440" fill="#1B1E23" stroke="#363B44" strokeWidth="3" />
        <rect x="285" y="55" width="230" height="415" fill="#15171B" stroke="#2D3138" strokeWidth="2" />

        {/* B2-EXIT-02 스텐실 표기 */}
        <text
          x="320"
          y="120"
          fill="#777B82"
          fontSize="20"
          fontFamily="monospace"
          letterSpacing="3"
        >
          B2-EXIT-02
        </text>

        {/* 도어 상단 자석 잠금센서 박스 */}
        <rect x="415" y="180" width="95" height="36" fill="#22262E" stroke="#555B66" strokeWidth="2" />
        <rect x="445" y="192" width="44" height="12" fill="#0C0D0F" stroke="#777B82" strokeWidth="1" />
        <circle cx="428" cy="198" r="4" fill="#C5A46D" fillOpacity="0.7" />

        {/* 투명 절연테이프 잔여물 (x: ~58%, y: ~42%) */}
        <polygon
          points="446,184 494,186 490,224 442,220"
          fill="#F1F0EB"
          fillOpacity="0.18"
          stroke="#F1F0EB"
          strokeOpacity="0.45"
          strokeDasharray="3 2"
          strokeWidth="1.2"
        />

        {/* 파란 의료용 니트릴 장갑 미세 파편 (x: ~65%, y: ~51%) */}
        <path
          d="M506 244 L526 239 L532 252 L515 261 L504 254 Z"
          fill="#3B82F6"
          fillOpacity="0.65"
          stroke="#93C5FD"
          strokeWidth="1.2"
        />
        <line x1="518" y1="248" x2="545" y2="275" stroke="#C5A46D" strokeDasharray="3 3" strokeWidth="1" />

        {/* 감식 스케일 바 */}
        <g transform="translate(50, 440)">
          <rect width="120" height="16" fill="#0C0D0F" stroke="#F1F0EB" strokeOpacity="0.3" />
          <rect x="0" y="0" width="30" height="16" fill="#F1F0EB" fillOpacity="0.8" />
          <rect x="60" y="0" width="30" height="16" fill="#F1F0EB" fillOpacity="0.8" />
          <text x="132" y="12" fill="#777B82" fontSize="11" fontFamily="monospace">
            SCALE 1:2 // B2-DOOR
          </text>
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 800 500"
      className="h-full w-full select-none"
      role="img"
      aria-label="CRYO-02 앞 복도 바닥 손목시계 감식 사진"
    >
      <rect width="800" height="500" fill="#101215" />
      {/* 복도 타일 격자 */}
      <g stroke="#242830" strokeWidth="1.5">
        <line x1="0" y1="120" x2="800" y2="120" />
        <line x1="0" y1="240" x2="800" y2="240" />
        <line x1="0" y1="360" x2="800" y2="360" />
        <line x1="180" y1="0" x2="180" y2="500" />
        <line x1="380" y1="0" x2="380" y2="500" />
        <line x1="580" y1="0" x2="580" y2="500" />
      </g>

      {/* CRYO-02 문 하단 경고선 */}
      <rect x="520" y="20" width="240" height="32" fill="#1E2126" stroke="#E5484D" strokeOpacity="0.5" />
      <text x="545" y="41" fill="#E5484D" fontSize="14" fontFamily="monospace">
        CRYO-02 // BIO-CHAMBER
      </text>

      {/* 바닥 끌림 자국 (x: ~72%, y: ~68%) */}
      <path
        d="M410 300 Q500 325 630 370"
        fill="none"
        stroke="#060708"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M430 315 Q520 342 645 385"
        fill="none"
        stroke="#272B33"
        strokeWidth="6"
        strokeDasharray="10 6"
      />

      {/* 파손된 손목시계 (x: ~46%, y: ~56%) */}
      <g transform="translate(368, 280) rotate(-14)">
        <rect x="-12" y="-58" width="24" height="32" fill="#1B1E24" stroke="#555B66" />
        <rect x="-12" y="26" width="24" height="32" fill="#1B1E24" stroke="#555B66" />
        <circle cx="0" cy="0" r="28" fill="#111317" stroke="#C5A46D" strokeWidth="2.5" />
        <circle cx="0" cy="0" r="22" fill="#0C0D0F" stroke="#777B82" strokeWidth="1" />
        {/* 시침/분침 10:04 위치 */}
        <line x1="0" y1="0" x2="-11" y2="-8" stroke="#F1F0EB" strokeWidth="2.2" />
        <line x1="0" y1="0" x2="10" y2="-13" stroke="#F1F0EB" strokeWidth="1.6" />
        {/* 유리 파손 크랙 */}
        <path d="M-16 -12 L2 2 L17 -6 M2 2 L-8 18" stroke="#E5484D" strokeWidth="1.2" fill="none" />
        {/* 디지털 서브창 22:04:12 */}
        <rect x="-19" y="8" width="38" height="10" fill="#181A1E" />
        <text x="-16" y="16" fill="#E5484D" fontSize="7.5" fontFamily="monospace" fontWeight="bold">
          22:04:12
        </text>
      </g>

      <g transform="translate(50, 440)">
        <rect width="120" height="16" fill="#0C0D0F" stroke="#F1F0EB" strokeOpacity="0.3" />
        <rect x="0" y="0" width="30" height="16" fill="#F1F0EB" fillOpacity="0.8" />
        <rect x="60" y="0" width="30" height="16" fill="#F1F0EB" fillOpacity="0.8" />
        <text x="132" y="12" fill="#777B82" fontSize="11" fontFamily="monospace">
          EVIDENCE MARKER #B-04 // CRYO-02 CORRIDOR
        </text>
      </g>
    </svg>
  );
}

export function PhotoZoomViewer({
  scenes,
  unlockedIds,
  onUnlockHotspot,
}: PhotoZoomViewerProps) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const scene = scenes[sceneIndex] ?? scenes[0];
  const selectedHotspot = scene.hotspots.find((h) => h.id === selectedHotspotId);

  const handleZoomChange = (nextZoom: number) => {
    const clamped = Math.max(1, Math.min(3, Number(nextZoom.toFixed(1))));
    setZoom(clamped);
    if (clamped === 1) {
      setPan({ x: 0, y: 0 });
    }
  };

  return (
    <div className="space-y-4">
      {/* 씬 전환 탭 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F0EB]/10 pb-3">
        <div className="flex flex-wrap gap-2">
          {scenes.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSceneIndex(idx);
                setZoom(1);
                setPan({ x: 0, y: 0 });
                setSelectedHotspotId(null);
              }}
              className={`border px-3 py-1.5 font-mono-data text-[11px] uppercase transition-colors ${
                idx === sceneIndex
                  ? 'border-[#C5A46D] bg-[#C5A46D]/15 text-[#C5A46D]'
                  : 'border-[#F1F0EB]/15 bg-[#0C0D0F] text-[#777B82] hover:text-[#F1F0EB]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* 줌 컨트롤 */}
        <div className="flex items-center gap-1.5 font-mono-data text-xs">
          <button
            type="button"
            onClick={() => handleZoomChange(zoom - 0.5)}
            disabled={zoom <= 1}
            aria-label="축소"
            className="border border-[#F1F0EB]/20 bg-[#0C0D0F] p-1.5 text-[#F1F0EB] disabled:opacity-40"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="w-14 text-center text-[#C5A46D]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => handleZoomChange(zoom + 0.5)}
            disabled={zoom >= 3}
            aria-label="확대"
            className="border border-[#F1F0EB]/20 bg-[#0C0D0F] p-1.5 text-[#F1F0EB] disabled:opacity-40"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            aria-label="배율 초기화"
            className="border border-[#F1F0EB]/20 bg-[#0C0D0F] p-1.5 text-[#777B82] hover:text-[#F1F0EB]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 확대/패닝 감식 뷰포트 */}
      <div
        onPointerDown={(e) => {
          if (zoom <= 1) return;
          dragRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            origX: pan.x,
            origY: pan.y,
          };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          setPan({
            x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
            y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
          });
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
        className={`relative aspect-[16/10] w-full overflow-hidden border border-[#F1F0EB]/15 bg-[#0C0D0F] ${
          zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
      >
        <div
          className="relative h-full w-full transition-transform duration-150 ease-out"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <ForensicSceneSvg visualKey={scene.visualKey} />

          {/* 감식 핫스팟 마커 */}
          {scene.hotspots.map((spot) => {
            const isUnlocked = unlockedIds.includes(spot.id);
            const canInspect = zoom >= spot.minZoom || isUnlocked;
            const isSelected = selectedHotspotId === spot.id;

            return (
              <button
                key={spot.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!canInspect) {
                    handleZoomChange(Math.max(zoom, spot.minZoom));
                  }
                  audioEngine.playDocOpen();
                  onUnlockHotspot(spot.id);
                  setSelectedHotspotId(spot.id);
                }}
                style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                aria-label={`감식 포인트: ${spot.title}`}
                className={`absolute -translate-x-1/2 -translate-y-1/2 border p-1 transition-colors ${
                  isSelected
                    ? 'border-[#E5484D] bg-[#E5484D] text-[#0C0D0F]'
                    : isUnlocked
                      ? 'border-[#C5A46D] bg-[#0C0D0F]/90 text-[#C5A46D]'
                      : 'border-[#F1F0EB]/60 bg-[#0C0D0F]/80 text-[#F1F0EB] hover:border-[#C5A46D]'
                }`}
              >
                {canInspect ? (
                  <Crosshair className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
            );
          })}
        </div>

        <div className="pointer-events-none absolute right-2 bottom-2 border border-[#F1F0EB]/15 bg-[#0C0D0F]/85 px-2 py-1 font-mono-data text-[10px] text-[#777B82]">
          {scene.location} // {scene.capturedAt}
        </div>
      </div>

      <p className="font-mono-data text-[11px] text-[#777B82]">
        TIP: {scene.caption} (200% 이상 확대하거나 사진 위 마커를 클릭해 정밀 분석)
      </p>

      {/* 선택된 감식 포인트 상세 분석 결과 */}
      {selectedHotspot && (
        <div className="border-l-2 border-[#C5A46D] bg-[#0C0D0F] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-data text-[10px] tracking-wider text-[#C5A46D] uppercase">
              FORENSIC ANALYSIS // {selectedHotspot.id}
            </span>
            <span className="font-mono-data text-[10px] text-[#777B82]">
              VERIFIED
            </span>
          </div>
          <h4 className="mt-1 text-sm font-semibold text-[#F1F0EB]">
            {selectedHotspot.title}
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-[#A2A6AE] keep-all">
            {selectedHotspot.detail}
          </p>
        </div>
      )}
    </div>
  );
}
