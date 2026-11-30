import { motion } from 'motion/react';

interface ClassifiedStampProps {
  text: string;
  tone?: 'crimson' | 'brass' | 'muted';
  animateOnMount?: boolean;
  className?: string;
}

/**
 * 기밀 문서 스탬프 배지.
 * 직각 외곽선에 -2deg 기울기를 주어 물리적 인장 느낌을 유지한다.
 */
export function ClassifiedStamp({
  text,
  tone = 'crimson',
  animateOnMount = false,
  className = '',
}: ClassifiedStampProps) {
  const toneClass =
    tone === 'crimson'
      ? 'border-[#E5484D] text-[#E5484D] bg-[#E5484D]/8'
      : tone === 'brass'
        ? 'border-[#C5A46D] text-[#C5A46D] bg-[#C5A46D]/10'
        : 'border-[#777B82] text-[#777B82] bg-[#777B82]/10';

  if (animateOnMount) {
    return (
      <motion.span
        initial={{ scale: 1.35, opacity: 0, rotate: -6 }}
        animate={{ scale: 1, opacity: 1, rotate: -2 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={`font-display inline-block border-2 px-2.5 py-0.5 text-[11px] font-bold tracking-[0.18em] uppercase select-none ${toneClass} ${className}`}
      >
        {text}
      </motion.span>
    );
  }

  return (
    <span
      className={`font-display inline-block -rotate-2 border px-2 py-0.5 text-[10px] font-bold tracking-[0.18em] uppercase select-none ${toneClass} ${className}`}
    >
      {text}
    </span>
  );
}
