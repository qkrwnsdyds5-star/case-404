import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

interface RedactedTextProps {
  text: string;
  revealLabel?: string;
}

/**
 * 클릭/키보드로 검열 블록을 해제해 숨겨진 기밀 주석을 확인할 수 있는 인터랙티브 컴포넌트.
 */
export function RedactedText({
  text,
  revealLabel = 'REDACTED // 클릭하여 해독',
}: RedactedTextProps) {
  const [revealed, setRevealed] = useState(false);

  const handleToggle = () => {
    audioEngine.playClick();
    setRevealed((prev) => !prev);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-expanded={revealed}
      className={`group inline-flex items-center gap-1.5 border px-2 py-0.5 text-left align-baseline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D] ${
        revealed
          ? 'border-[#E5484D]/60 bg-[#E5484D]/12 text-[#F1F0EB]'
          : 'border-[#F1F0EB]/20 bg-[#050506] text-[#777B82] hover:border-[#C5A46D]/60 hover:text-[#C5A46D]'
      }`}
    >
      {revealed ? (
        <>
          <Eye className="h-3 w-3 shrink-0 text-[#E5484D]" />
          <span className="font-medium text-[#F1F0EB]">{text}</span>
        </>
      ) : (
        <>
          <EyeOff className="h-3 w-3 shrink-0" />
          <span className="font-mono-data text-[11px] tracking-wider uppercase">
            [{revealLabel}]
          </span>
        </>
      )}
    </button>
  );
}
