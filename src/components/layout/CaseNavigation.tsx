import { NavLink } from 'react-router';
import {
  Clock,
  FileSearch,
  FileSpreadsheet,
  GitBranch,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';

interface CaseNavigationProps {
  caseId: string;
  unreadEvidenceCount: number;
  personCount: number;
  hasVerdict: boolean;
}

export function CaseNavigation({
  caseId,
  unreadEvidenceCount,
  personCount,
  hasVerdict,
}: CaseNavigationProps) {
  const navItems = [
    {
      to: `/case/${caseId}/briefing`,
      code: '01',
      label: 'BRIEFING',
      sub: '사건 브리핑',
      icon: FileSpreadsheet,
      badge: null as string | null,
      badgeTone: 'default' as const,
    },
    {
      to: `/case/${caseId}/evidence`,
      code: '02',
      label: 'EVIDENCE',
      sub: '증거 보관소',
      icon: FileSearch,
      badge: unreadEvidenceCount > 0 ? `NEW ${unreadEvidenceCount}` : null,
      badgeTone: 'brass' as const,
    },
    {
      to: `/case/${caseId}/persons`,
      code: '03',
      label: 'PERSONS',
      sub: '인물 분석 DB',
      icon: Users,
      badge: `${personCount}`,
      badgeTone: 'default' as const,
    },
    {
      to: `/case/${caseId}/timeline`,
      code: '04',
      label: 'TIMELINE',
      sub: '사건 타임라인',
      icon: Clock,
      badge: '47M',
      badgeTone: 'crimson' as const,
    },
    {
      to: `/case/${caseId}/board`,
      code: '05',
      label: 'BOARD',
      sub: '추리 보드',
      icon: GitBranch,
      badge: null,
      badgeTone: 'default' as const,
    },
    {
      to: `/case/${caseId}/report`,
      code: '06',
      label: 'REPORT',
      sub: '최종 보고서',
      icon: ShieldCheck,
      badge: hasVerdict ? 'VERDICT' : null,
      badgeTone: 'brass' as const,
    },
  ];

  return (
    <aside className="border-b border-[#F1F0EB]/12 bg-[#181A1E] lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
      <div className="hidden border-b border-[#F1F0EB]/10 px-4 py-3 lg:block">
        <p className="font-mono-data text-[10px] tracking-[0.16em] text-[#777B82] uppercase">
          CLEARANCE: OMEGA-TRACE
        </p>
        <p className="mt-1 font-mono-data text-[11px] text-[#C5A46D]">
          // ARCHIVE TERMINAL ACTIVE
        </p>
      </div>

      <nav
        aria-label="사건 수사 내비게이션"
        className="flex overflow-x-auto lg:flex-col lg:p-2"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => audioEngine.playClick()}
              className={({ isActive }) =>
                `group flex shrink-0 items-center justify-between gap-3 border-b-2 px-4 py-3 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C5A46D] lg:border-b-0 lg:border-l-2 ${
                  isActive
                    ? 'border-[#C5A46D] bg-[#0C0D0F] text-[#F1F0EB]'
                    : 'border-transparent text-[#777B82] hover:bg-[#1F2228] hover:text-[#F1F0EB]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive
                          ? 'text-[#C5A46D]'
                          : 'text-[#777B82] group-hover:text-[#F1F0EB]'
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-1.5 font-mono-data text-[11px] font-semibold tracking-[0.12em]">
                        <span className="text-[#777B82]">{item.code}</span>
                        <span>{item.label}</span>
                      </div>
                      <p className="hidden text-[11px] text-[#A2A6AE] lg:block">
                        {item.sub}
                      </p>
                    </div>
                  </div>

                  {item.badge && (
                    <span
                      className={`font-mono-data border px-1.5 py-0.5 text-[9px] font-semibold tracking-wider ${
                        item.badgeTone === 'crimson'
                          ? 'border-[#E5484D]/60 text-[#E5484D]'
                          : item.badgeTone === 'brass'
                            ? 'border-[#C5A46D]/60 text-[#C5A46D]'
                            : 'border-[#F1F0EB]/15 text-[#777B82]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
