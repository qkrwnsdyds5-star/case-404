import type { ReactNode } from 'react';

interface DossierFrameProps {
  code?: string;
  label?: string;
  accent?: 'default' | 'crimson' | 'brass';
  children: ReactNode;
  className?: string;
}

/**
 * 직각 브래킷 코너 마크를 가진 기밀 문서 프레임.
 * 과도한 라운딩과 그림자 없이 1px 헤어라인과 모서리 마커로 위계를 형성한다.
 */
export function DossierFrame({
  code,
  label,
  accent = 'default',
  children,
  className = '',
}: DossierFrameProps) {
  const cornerColor =
    accent === 'crimson'
      ? 'border-[#E5484D]'
      : accent === 'brass'
        ? 'border-[#C5A46D]'
        : 'border-[#F1F0EB]/40';

  return (
    <section
      className={`relative border border-[#F1F0EB]/12 bg-[#181A1E] ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-px -left-px h-2.5 w-2.5 border-t-2 border-l-2 ${cornerColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-px -right-px h-2.5 w-2.5 border-t-2 border-r-2 ${cornerColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-px -left-px h-2.5 w-2.5 border-b-2 border-l-2 ${cornerColor}`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-px -right-px h-2.5 w-2.5 border-b-2 border-r-2 ${cornerColor}`}
      />

      {(code || label) && (
        <header className="flex items-center justify-between border-b border-[#F1F0EB]/10 px-4 py-2.5">
          <span className="font-mono-data text-[11px] tracking-[0.14em] text-[#777B82] uppercase">
            {code ?? 'DOSSIER'}
          </span>
          {label && (
            <span
              className={`font-mono-data text-[10px] tracking-[0.16em] uppercase ${
                accent === 'crimson'
                  ? 'text-[#E5484D]'
                  : accent === 'brass'
                    ? 'text-[#C5A46D]'
                    : 'text-[#777B82]'
              }`}
            >
              {label}
            </span>
          )}
        </header>
      )}

      <div className="p-5">{children}</div>
    </section>
  );
}
