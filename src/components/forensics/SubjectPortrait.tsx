import p01Han from '../../assets/portraits/p01-han.jpg';
import p02Kang from '../../assets/portraits/p02-kang.jpg';
import p03Seo from '../../assets/portraits/p03-seo.jpg';
import p04Yun from '../../assets/portraits/p04-yun.jpg';
import p05Park from '../../assets/portraits/p05-park.png';
import p06Oh from '../../assets/portraits/p06-oh.jpg';
import p07Choi from '../../assets/portraits/p07-choi.jpg';

interface SubjectPortraitProps {
  seed: string;
  name: string;
  isMissing?: boolean;
  className?: string;
}

const PORTRAIT_MAP: Record<string, string> = {
  'han-doyun': p01Han,
  'kang-minjun': p02Kang,
  'seo-jian': p03Seo,
  'yun-taeyoung': p04Yun,
  'park-soyeon': p05Park,
  'oh-hyunseok': p06Oh,
  'choi-yujin': p07Choi,
};

/**
 * CASE 404 기밀 도시에용 반실사 도트(픽셀 아트) 인물 포트레이트 컴포넌트.
 * Vite 정적 ES import로 번들링되어 GitHub Pages 서브패스에서도 안전하게 로드된다.
 */
export function SubjectPortrait({
  seed,
  name,
  isMissing = false,
  className = '',
}: SubjectPortraitProps) {
  const src = PORTRAIT_MAP[seed] ?? p01Han;

  return (
    <div
      className={`relative overflow-hidden border border-[#F1F0EB]/20 bg-[#0C0D0F] ${className}`}
    >
      <img
        src={src}
        alt={`${name} 도트 포트레이트`}
        loading="lazy"
        style={{ imageRendering: 'pixelated' }}
        className="h-full w-full object-cover object-top contrast-105 saturate-90"
      />

      {/* 미세 도시에 비네트 & 코너 레티클 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_16px_rgba(12,13,15,0.65)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-1 h-1.5 w-1.5 border-t border-l border-[#C5A46D]/60"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 bottom-1 h-1.5 w-1.5 border-r border-b border-[#C5A46D]/60"
      />

      {isMissing && (
        <span className="font-mono-data absolute top-1.5 right-1.5 border border-[#E5484D] bg-[#0C0D0F]/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#E5484D]">
          MISSING
        </span>
      )}
    </div>
  );
}
