import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Radio, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router';
import { DossierFrame } from '../components/ui/DossierFrame';
import { resolvePublicAsset } from '../lib/assetUrl';

const COLOR_TOKENS = [
  { name: 'Background', hex: '#0C0D0F', role: 'Obsidian Canvas' },
  { name: 'Surface', hex: '#181A1E', role: 'Dossier Folio' },
  { name: 'Primary Text', hex: '#F1F0EB', role: 'Bone Paper' },
  { name: 'Accent Alert', hex: '#E5484D', role: 'Contradiction / Redaction' },
  { name: 'Evidence Accent', hex: '#C5A46D', role: 'Verified / Key Clue' },
  { name: 'Secondary Text', hex: '#777B82', role: 'Metadata / Index' },
] as const;

export function SmokeBootPage() {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-8"
    >
      {/* 비대칭 에디토리얼 히어로 그리드 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <DossierFrame
          code="PHASE 01 // BOOTSTRAP"
          label="STATUS: DEPLOY READY"
          accent="brass"
          className="lg:col-span-7"
        >
          <div className="space-y-5">
            <div className="flex items-center gap-2 font-mono-data text-xs tracking-[0.18em] text-[#C5A46D] uppercase">
              <Radio className="h-3.5 w-3.5" />
              <span>ARCHIVE-04 // NODE-47 HANDSHAKE VERIFIED</span>
            </div>

            <div>
              <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-[#F1F0EB] uppercase sm:text-5xl">
                CASE 404
              </h1>
              <p className="font-display mt-2 text-sm font-medium tracking-[0.22em] text-[#E5484D] uppercase">
                THE TRUTH IS NOT FOUND.
              </p>
            </div>

            <div className="border-l-2 border-[#E5484D] bg-[#0C0D0F] px-4 py-3">
              <p className="font-mono-data text-[11px] tracking-wider text-[#777B82] uppercase">
                RECOVERED TERMINAL RESIDUE // CASE 001 PREVIEW
              </p>
              <p className="mt-1.5 text-base font-medium text-[#F1F0EB] keep-all">
                “당신이 보고 있는 기록은 진실이 아니다.”
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#A2A6AE] keep-all">
              본 화면은 <span className="font-mono-data text-[#F1F0EB]">Phase 1</span>{' '}
              개발 환경 구축 및 GitHub Pages 테스트 배포 검증용 스모크 화면입니다.
              HashRouter 라우팅, Vite <span className="font-mono-data text-[#F1F0EB]">base</span> 경로,
              디자인 토큰 및 타이포그래피 렌더링이 실제 환경에서 정상 동작하는지 확인합니다.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/archive-check"
                className="inline-flex items-center gap-2 bg-[#F1F0EB] px-4 py-2.5 font-mono-data text-xs font-semibold tracking-[0.12em] text-[#0C0D0F] uppercase transition-colors hover:bg-[#C5A46D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
              >
                <span>[ HASH ROUTER TEST VIEW ]</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

              <Link
                to="/not-found-404-test"
                className="inline-flex items-center gap-2 border border-[#E5484D]/70 px-4 py-2.5 font-mono-data text-xs tracking-[0.12em] text-[#E5484D] uppercase transition-colors hover:bg-[#E5484D]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5484D]"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>[ 404 FALLBACK TEST ]</span>
              </Link>
            </div>
          </div>
        </DossierFrame>

        <DossierFrame
          code="RUNTIME DIAGNOSTICS"
          label="LIVE ENV"
          accent="default"
          className="lg:col-span-5"
        >
          <dl className="space-y-3.5 font-mono-data text-xs">
            <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2.5">
              <dt className="text-[#777B82]">VITE BASE_URL</dt>
              <dd className="text-[#C5A46D]">{import.meta.env.BASE_URL}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2.5">
              <dt className="text-[#777B82]">FAVICON ASSET</dt>
              <dd className="flex items-center gap-2 text-[#F1F0EB]">
                <img
                  src={resolvePublicAsset('favicon.svg')}
                  alt="CASE 404 Icon"
                  className="h-4 w-4 border border-[#F1F0EB]/20"
                />
                <span>{resolvePublicAsset('favicon.svg')}</span>
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2.5">
              <dt className="text-[#777B82]">ROUTER MODE</dt>
              <dd className="text-[#F1F0EB]">HashRouter (#/)</dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2.5">
              <dt className="text-[#777B82]">REDUCED MOTION</dt>
              <dd className="text-[#F1F0EB]">
                {prefersReducedMotion ? 'REDUCE (ACTIVE)' : 'STANDARD'}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#777B82]">GITHUB TARGET</dt>
              <dd className="text-[#F1F0EB]">qkrwnsdyds5-star/case-404</dd>
            </div>
          </dl>

          <div className="mt-5 border border-[#C5A46D]/30 bg-[#C5A46D]/5 px-3 py-2.5">
            <div className="flex items-center gap-2 font-mono-data text-[11px] text-[#C5A46D]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>Phase 2~6 기능은 기획 로드맵 순서에 따라 단계별 구현됩니다.</span>
            </div>
          </div>
        </DossierFrame>
      </div>

      {/* 컬러 시스템 & 타이포그래피 스펙 검수 */}
      <DossierFrame code="DESIGN SYSTEM // TOKENS" label="SPEC CHECK">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
            {COLOR_TOKENS.map((token) => (
              <div
                key={token.hex}
                className="border border-[#F1F0EB]/10 bg-[#0C0D0F] p-3"
              >
                <div
                  className="h-8 w-full border border-[#F1F0EB]/15"
                  style={{ backgroundColor: token.hex }}
                />
                <p className="font-mono-data mt-2.5 text-xs font-semibold text-[#F1F0EB]">
                  {token.hex}
                </p>
                <p className="mt-0.5 text-xs text-[#A2A6AE]">{token.name}</p>
                <p className="font-mono-data text-[10px] text-[#777B82] uppercase">
                  {token.role}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-4 border border-[#F1F0EB]/10 bg-[#0C0D0F] p-4 lg:col-span-5">
            <div>
              <span className="font-mono-data text-[10px] tracking-[0.16em] text-[#777B82] uppercase">
                ENGLISH HEADLINE // SPACE GROTESK
              </span>
              <p className="font-display mt-1 text-2xl font-bold tracking-tight text-[#F1F0EB]">
                THE MISSING 47 MINUTES
              </p>
            </div>
            <div className="border-t border-[#F1F0EB]/10 pt-3">
              <span className="font-mono-data text-[10px] tracking-[0.16em] text-[#777B82] uppercase">
                KOREAN BODY // PRETENDARD
              </span>
              <p className="mt-1 text-sm leading-relaxed text-[#F1F0EB]">
                민간 연구시설에서 47분간 모든 디지털 기록이 사라진 사건의 진실을 교차 검증합니다.
              </p>
            </div>
            <div className="border-t border-[#F1F0EB]/10 pt-3">
              <span className="font-mono-data text-[10px] tracking-[0.16em] text-[#777B82] uppercase">
                SYSTEM DATA // JETBRAINS MONO
              </span>
              <p className="font-mono-data mt-1 text-xs text-[#C5A46D]">
                2026-10-14 22:12:48 // MANUAL_BYPASS_ENGAGED
              </p>
            </div>
          </div>
        </div>
      </DossierFrame>
    </motion.div>
  );
}
