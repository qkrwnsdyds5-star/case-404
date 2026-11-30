interface GlitchTextProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'p' | 'span';
}

/**
 * 절제된 기밀 단말기 글리치 텍스트.
 * prefers-reduced-motion: reduce 시 CSS 미디어 쿼리로 애니메이션이 자동 비활성화된다.
 */
export function GlitchText({
  text,
  className = '',
  as: Tag = 'span',
}: GlitchTextProps) {
  return (
    <Tag className={`glitch-subtle relative inline-block ${className}`} data-text={text}>
      {text}
    </Tag>
  );
}
