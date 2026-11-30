import type { CasePackage, UpcomingCaseSlot } from '../../types/case';
import { case001Package } from './case-001';

export const CASE_REGISTRY: Record<string, CasePackage> = {
  [case001Package.meta.id]: case001Package,
};

export const CASE_LIST: CasePackage[] = [case001Package];

export const UPCOMING_CASE_SLOTS: UpcomingCaseSlot[] = [
  {
    id: 'case-002',
    code: 'CASE 002',
    titleKo: '블랙박스 프레임 #19',
    titleEn: 'BLACKBOX FRAME #19',
    status: 'ENCRYPTED',
    expectedTheme: '자율주행 관제 센터 내부 시그널 변조 사건',
    note: '차기 확장 에피소드 슬롯 — 신규 JSON 데이터 패키지 등록 시 자동 활성화되는 구조입니다.',
  },
  {
    id: 'case-003',
    code: 'CASE 003',
    titleKo: '침묵한 무균병동',
    titleEn: 'SILENT CLEANROOM',
    status: 'ENCRYPTED',
    expectedTheme: '국립 백신 저장고 원격 공조 시스템 조작 미스터리',
    note: '차기 확장 에피소드 슬롯 — 제보 패킷 복호화 대기 중입니다.',
  },
];

export function getCaseById(caseId: string | undefined): CasePackage | undefined {
  if (!caseId) return undefined;
  return CASE_REGISTRY[caseId];
}
