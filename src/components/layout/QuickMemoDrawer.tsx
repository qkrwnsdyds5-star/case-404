import { useEffect } from 'react';
import { FileText, Trash2, X } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

interface QuickMemoDrawerProps {
  open: boolean;
  caseCode: string;
  memoText: string;
  onChangeMemo: (next: string) => void;
  onClose: () => void;
}

export function QuickMemoDrawer({
  open,
  caseCode,
  memoText,
  onChangeMemo,
  onClose,
}: QuickMemoDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <aside
      aria-label="빠른 수사 메모장"
      className="fixed top-0 right-0 z-40 flex h-full w-full max-w-md flex-col border-l border-[#F1F0EB]/20 bg-[#181A1E]"
    >
      <div className="flex items-center justify-between border-b border-[#F1F0EB]/12 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#C5A46D]" />
          <div>
            <p className="font-mono-data text-xs font-semibold tracking-[0.14em] text-[#F1F0EB] uppercase">
              FIELD SCRATCHPAD // {caseCode}
            </p>
            <p className="font-mono-data text-[10px] text-[#777B82]">
              LOCALSTORAGE AUTO-SYNC
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playClick();
            onClose();
          }}
          aria-label="메모 패널 닫기"
          className="border border-[#F1F0EB]/15 p-1.5 text-[#777B82] hover:text-[#F1F0EB] focus-visible:outline-2 focus-visible:outline-[#C5A46D]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <label
          htmlFor="quick-memo-textarea"
          className="mb-2 font-mono-data text-[11px] tracking-wider text-[#777B82] uppercase"
        >
          조사관 수기 메모 (페이지 이동·새로고침 시에도 자동 유지)
        </label>
        <textarea
          id="quick-memo-textarea"
          value={memoText}
          onChange={(e) => onChangeMemo(e.target.value)}
          placeholder="발견한 시간 모순, 인물별 거짓 진술, 가설을 자유롭게 기록하세요..."
          className="flex-1 resize-none border border-[#F1F0EB]/15 bg-[#0C0D0F] p-4 text-sm leading-relaxed text-[#F1F0EB] placeholder:text-[#777B82]/60 focus:border-[#C5A46D] focus:outline-none"
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="font-mono-data text-[11px] text-[#777B82]">
            {memoText.length} CHARS SAVED
          </span>
          {memoText.length > 0 && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                onChangeMemo('');
              }}
              className="inline-flex items-center gap-1.5 border border-[#E5484D]/40 px-2.5 py-1 font-mono-data text-[10px] text-[#E5484D] uppercase hover:bg-[#E5484D]/15"
            >
              <Trash2 className="h-3 w-3" />
              <span>비우기</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
