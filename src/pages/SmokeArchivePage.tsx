import { motion } from 'motion/react';
import { ArrowLeft, FolderLock } from 'lucide-react';
import { Link } from 'react-router';
import { DossierFrame } from '../components/ui/DossierFrame';

export function SmokeArchivePage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <DossierFrame
        code="ROUTE VERIFICATION // #/archive-check"
        label="HASH ROUTER OK"
        accent="crimson"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 font-mono-data text-xs tracking-[0.16em] text-[#E5484D] uppercase">
            <FolderLock className="h-4 w-4" />
            <span>GITHUB PAGES SPA REFRESH TEST PASSED</span>
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F1F0EB] uppercase">
            CASE 001 // ARCHIVE ROUTE CHECK
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-[#A2A6AE]">
            이 페이지는 <span className="font-mono-data text-[#F1F0EB]">HashRouter</span> 기반
            라우트 전환과 새로고침 시 404 방지 동작을 검증하기 위한 Phase 1 테스트 뷰입니다.
            현재 브라우저에서 새로고침(F5)을 수행해도 동일한 경로가 정상 복원됩니다.
          </p>

          <div className="border border-[#F1F0EB]/10 bg-[#0C0D0F] p-4 font-mono-data text-xs text-[#777B82]">
            <div>CURRENT HASH: {window.location.hash || '#/'}</div>
            <div className="mt-1">PATHNAME: {window.location.pathname}</div>
          </div>

          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 border border-[#F1F0EB]/25 bg-[#0C0D0F] px-4 py-2.5 font-mono-data text-xs tracking-[0.12em] text-[#F1F0EB] uppercase transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>[ RETURN TO BOOT SCREEN ]</span>
            </Link>
          </div>
        </div>
      </DossierFrame>
    </motion.div>
  );
}
