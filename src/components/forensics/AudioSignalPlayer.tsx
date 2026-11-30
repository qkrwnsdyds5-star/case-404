import { useEffect, useState } from 'react';
import { Pause, Play, Radio, Sliders, Volume2 } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';
import { useInvestigationStore } from '../../store/useInvestigationStore';

interface AudioTrack {
  id: string;
  label: string;
  recordedAt: string;
  durationSec: number;
  frequencyProfile: 'speech' | 'low-pass';
  transcript: Array<{
    timeSec: number;
    timecode: string;
    speaker: string;
    text: string;
    keyClue?: boolean;
  }>;
}

interface AudioSignalPlayerProps {
  recorderLocation: string;
  tracks: AudioTrack[];
}

const WAVE_BARS = [
  24, 42, 30, 68, 52, 20, 84, 64, 38, 46, 90, 58, 28, 72, 44, 34, 80, 62, 26,
  54, 76, 48, 32, 88, 60, 22, 66, 50, 36, 74, 40, 28,
];

export function AudioSignalPlayer({
  recorderLocation,
  tracks,
}: AudioSignalPlayerProps) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [noiseFilterOn, setNoiseFilterOn] = useState(true);

  const audioEnabled = useInvestigationStore((s) => s.audioEnabled);
  const setAudioEnabled = useInvestigationStore((s) => s.setAudioEnabled);

  const track = tracks[trackIndex] ?? tracks[0];

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + 1;
        if (next >= track.durationSec) {
          setPlaying(false);
          return track.durationSec;
        }
        const activeLine = track.transcript.find((t) => t.timeSec === next);
        if (activeLine && audioEnabled) {
          audioEngine.playEvidencePulse(Boolean(activeLine.keyClue));
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [playing, track, audioEnabled]);

  const formatTime = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="space-y-4">
      {/* 트랙 선택 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F0EB]/10 pb-3">
        <div className="flex flex-wrap gap-2">
          {tracks.map((t, idx) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setPlaying(false);
                setTrackIndex(idx);
                setCurrentSec(0);
              }}
              className={`border px-3 py-1.5 font-mono-data text-[11px] uppercase transition-colors ${
                idx === trackIndex
                  ? 'border-[#C5A46D] bg-[#C5A46D]/15 text-[#C5A46D]'
                  : 'border-[#F1F0EB]/15 bg-[#0C0D0F] text-[#777B82] hover:text-[#F1F0EB]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            setNoiseFilterOn((prev) => !prev);
          }}
          className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono-data text-[10px] uppercase ${
            noiseFilterOn
              ? 'border-[#C5A46D]/60 bg-[#C5A46D]/10 text-[#C5A46D]'
              : 'border-[#F1F0EB]/15 text-[#777B82]'
          }`}
        >
          <Sliders className="h-3 w-3" />
          <span>NOISE FILTER: {noiseFilterOn ? 'ON' : 'RAW'}</span>
        </button>
      </div>

      {/* 오디오 플레이어 콘솔 */}
      <div className="border border-[#F1F0EB]/15 bg-[#0C0D0F] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[11px] text-[#777B82]">
          <span className="inline-flex items-center gap-1.5 text-[#C5A46D]">
            <Radio className="h-3.5 w-3.5" />
            {recorderLocation}
          </span>
          <span>{track.recordedAt}</span>
        </div>

        {/* 웨이브폼 시그널 바 */}
        <div className="my-4 flex h-16 items-end gap-1 border-y border-[#F1F0EB]/10 py-2">
          {WAVE_BARS.map((height, idx) => {
            const pct = (idx / WAVE_BARS.length) * 100;
            const progressPct = (currentSec / track.durationSec) * 100;
            const passed = pct <= progressPct;
            return (
              <div
                key={idx}
                className={`flex-1 transition-colors ${
                  passed
                    ? 'bg-[#C5A46D]'
                    : playing
                      ? 'bg-[#F1F0EB]/35'
                      : 'bg-[#F1F0EB]/15'
                }`}
                style={{ height: `${height}%` }}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (!playing && currentSec >= track.durationSec) {
                setCurrentSec(0);
              }
              if (!playing && audioEnabled) {
                audioEngine.playEvidencePulse(true);
              }
              setPlaying((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 bg-[#F1F0EB] px-3.5 py-2 font-mono-data text-xs font-semibold text-[#0C0D0F] uppercase hover:bg-[#C5A46D]"
          >
            {playing ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>PLAY SIGNAL</span>
              </>
            )}
          </button>

          <input
            type="range"
            min={0}
            max={track.durationSec}
            value={currentSec}
            onChange={(e) => setCurrentSec(Number(e.target.value))}
            aria-label="오디오 재생 위치"
            className="flex-1 accent-[#C5A46D]"
          />

          <span className="font-mono-data text-xs text-[#F1F0EB]">
            {formatTime(currentSec)} / {formatTime(track.durationSec)}
          </span>
        </div>

        {!audioEnabled && (
          <div className="mt-3 flex items-center justify-between border border-[#E5484D]/40 bg-[#E5484D]/10 px-3 py-2 font-mono-data text-[11px] text-[#E5484D]">
            <span>현재 전역 오디오가 음소거 상태입니다 (녹취록은 실시간 동기화됩니다).</span>
            <button
              type="button"
              onClick={() => setAudioEnabled(true)}
              className="inline-flex items-center gap-1 underline"
            >
              <Volume2 className="h-3 w-3" />
              <span>소리 켜기</span>
            </button>
          </div>
        )}
      </div>

      {/* 동기화된 타임코드 녹취록 */}
      <div className="space-y-2">
        <p className="font-mono-data text-[10px] tracking-[0.14em] text-[#777B82] uppercase">
          SYNCHRONIZED TRANSCRIPT (타임코드 클릭 시 구간 이동)
        </p>
        {track.transcript.map((line) => {
          const isActive =
            currentSec >= line.timeSec && currentSec < line.timeSec + 8;
          return (
            <button
              key={line.timecode}
              type="button"
              onClick={() => {
                setCurrentSec(line.timeSec);
                if (audioEnabled) {
                  audioEngine.playEvidencePulse(Boolean(line.keyClue));
                }
              }}
              className={`block w-full border p-3 text-left transition-colors ${
                isActive
                  ? 'border-[#C5A46D] bg-[#C5A46D]/12'
                  : line.keyClue && noiseFilterOn
                    ? 'border-[#E5484D]/50 bg-[#E5484D]/8 hover:border-[#E5484D]'
                    : 'border-[#F1F0EB]/10 bg-[#0C0D0F] hover:border-[#F1F0EB]/30'
              }`}
            >
              <div className="flex items-center justify-between font-mono-data text-[11px]">
                <span className="text-[#C5A46D]">
                  [{line.timecode}] {line.speaker}
                </span>
                {line.keyClue && noiseFilterOn && (
                  <span className="text-[10px] font-semibold text-[#E5484D]">
                    KEY AUDIO ANOMALY
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-[#F1F0EB] keep-all">
                {line.text}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
