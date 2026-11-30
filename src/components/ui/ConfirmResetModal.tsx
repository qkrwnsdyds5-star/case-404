import { useEffect } from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

interface ConfirmResetModalProps {
  open: boolean;
  caseCode: string;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * 수사 진행 기록(열람 이력, 추리 보드, 메모, 엔딩)을 초기화하기 전 2단계 확인 모달.
 */
export function ConfirmResetModal({
  open,
  caseCode,
  onCancel,
  onConfirm,
}: ConfirmResetModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0D0F]/85 p-4"
    >
      <div className="relative w-full max-w-md border border-[#E5484D]/60 bg-[#181A1E] p-6">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-[#E5484D]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -right-px h-3 w-3 border-t-2 border-r-2 border-[#E5484D]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-[#E5484D]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-[#E5484D]"
        />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5 text-[#E5484D]">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span className="font-mono-data text-xs font-semibold tracking-[0.16em] uppercase">
              MEMORY WIPE CONFIRMATION
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onCancel();
            }}
            aria-label="모달 닫기"
            className="text-[#777B82] transition-colors hover:text-[#F1F0EB] focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="reset-modal-title"
          className="mt-4 text-lg font-semibold text-[#F1F0EB]"
        >
          {caseCode} 수사 진행 기록을 초기화하시겠습니까?
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[#A2A6AE] keep-all">
          증거 열람 및 핀 고정 내역, 추리 보드 배치와 연결선, 작성한 수사 메모,
          최종 보고서 판정 결과가 모두 초기 상태로 삭제되며 복구할 수 없습니다.
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onCancel();
            }}
            className="border border-[#F1F0EB]/20 px-4 py-2 font-mono-data text-xs tracking-wider text-[#F1F0EB] uppercase transition-colors hover:border-[#F1F0EB]/50 focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
          >
            [ 취소 ]
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playAlert();
              onConfirm();
            }}
            className="inline-flex items-center gap-2 border border-[#E5484D] bg-[#E5484D]/15 px-4 py-2 font-mono-data text-xs font-semibold tracking-wider text-[#E5484D] uppercase transition-colors hover:bg-[#E5484D] hover:text-[#0C0D0F] focus-visible:outline-2 focus-visible:outline-[#E5484D]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>[ 초기화 확정 ]</span>
          </button>
        </div>
      </div>
    </div>
  );
}
