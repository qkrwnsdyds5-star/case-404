import type { CaseSolution } from '../../../types/case';

export const case001Solution: CaseSolution = {
  correctNatureId: 'NATURE_C',
  correctBlackoutId: 'BLACKOUT_B',
  trueCulpritIds: ['P-02', 'P-03', 'P-04'],
  mastermindId: 'P-02',
  misdirectPersonIds: ['P-01', 'P-05'],
  nonAbductorGrayIds: ['P-06', 'P-07'],
  evidenceDomains: {
    blackout: ['EV-04', 'EV-05'],
    abduction: ['EV-07', 'EV-08', 'EV-09', 'EV-10'],
    mastermind: ['EV-03', 'EV-11'],
  },
  natureOptions: [
    {
      id: 'NATURE_A',
      label: '한도윤 박사의 기밀 유출 및 단독 잠적',
      detail: '공식 보고서 결론과 같이 핵심 백업 드라이브를 훔쳐 스스로 도주했다.',
    },
    {
      id: 'NATURE_B',
      label: '연구실 내 저온 시약·질소 누출 사고 후 회사 차원의 단순 은폐',
      detail: '현장에서 우발적 사망 사고가 발생했고 이를 숨기기 위해 시신을 유기했다.',
    },
    {
      id: 'NATURE_C',
      label: '내부 고발 저지 및 생체인증 키 확보를 위한 계획적 납치·외부 반출',
      detail:
        '부작용 18% 공익 제보를 막고 생존 생체 신호(LIVE_PULSE) 마스터 키를 확보하기 위해 약물로 제압한 뒤 냉동 차량으로 반출했다.',
    },
    {
      id: 'NATURE_D',
      label: '외부 산업스파이 조직의 단독 침입 및 연구원 납치',
      detail: '사내 임직원 공모 없이 외부 세력이 시설 보안을 뚫고 한도윤을 데려갔다.',
    },
  ],
  blackoutOptions: [
    {
      id: 'BLACKOUT_A',
      label: '노후 무정전전원장치(UPS) 전력 서지에 의한 우발적 스토리지 장애',
      detail: '보안팀의 공식 발표대로 하드웨어 결함으로 47분간 기록이 유실되었다.',
    },
    {
      id: 'BLACKOUT_B',
      label: '내부 보안 책임자의 물리적 UPS 바이패스 및 47분 예약 삭제 스크립트 실행',
      detail:
        '정문 출입카드를 스푸핑한 뒤 B3 서버실 수동 레버를 내리고 0x2213_WIPE_47M 타이머를 가동했다.',
    },
    {
      id: 'BLACKOUT_C',
      label: '외부 해커 그룹의 랜섬웨어 감염 및 원격 로그 포맷',
      detail: '네트워크 침투를 통해 22:13부터 23:00까지 전산망이 원격 마비되었다.',
    },
    {
      id: 'BLACKOUT_D',
      label: '한도윤 박사가 도주 시간을 벌기 위해 연구실 PC에서 서버 파괴',
      detail: '실종자가 스스로 서버와 CCTV를 끄고 달아났다.',
    },
  ],
  endings: {
    TRUTH_RECOVERED: {
      id: 'TRUTH_RECOVERED',
      stamp: 'TRUTH RECOVERED // REOPENED',
      title: '진실 규명 — 47분의 완벽한 재구성',
      subtitle: 'CASE 001 STATUS UPDATED TO: SOLVED (TRUE END)',
      summary:
        '제출된 보고서는 한 치의 오차 없이 교차 검증되었습니다. 공익감사원과 특수수사팀이 즉시 합동 압수수색에 착수해 네오콜드 로지스틱스 외곽 보관소에서 생존 상태의 한도윤 박사를 구출하는 데 성공했습니다.',
      epilogueLines: [
        '2026년 11월 30일 04:10, 인천 외곽 폐쇄 냉장 창고에서 약물에 의해 쇠약해진 상태의 한도윤 박사가 무사히 발견되었습니다.',
        '그가 남긴 마지막 경고 "당신이 보고 있는 기록은 진실이 아니다."는 프로젝트 므네모시네 전임상 부작용 18% 은폐와 함께 공식 기록으로 복원되었습니다.',
        '3,200억 원 규모의 Vanguard 투자 조인식은 즉시 전면 취소되었으며, 헬리오스 제3지하연구동의 은폐 카르텔은 완전히 해체되었습니다.',
      ],
      characterFates: [
        { personId: 'P-01', outcome: '구출 및 회복 중 — 식약처·감사원 원본 부작용 데이터 공식 이관' },
        { personId: 'P-02', outcome: '특수감금·납치교사·자본시장법 위반 혐의로 긴급 구속 기소' },
        { personId: 'P-03', outcome: '증거인멸·시스템 손괴·납치 공모 혐의로 구속 (비밀 보상 계약 압수)' },
        { personId: 'P-04', outcome: '마취제 불법 반출 및 약물 상해·감금 실행 혐의로 구속' },
        { personId: 'P-05', outcome: '익명 제보자 NODE-47 신원 보호 하에 공익신고자 보호 조치 적용' },
        { personId: 'P-06', outcome: '보안 직무유기 및 순찰일지 허위 작성으로 용역 해지 및 불구속 입건' },
        { personId: 'P-07', outcome: 'IR 문서 위변조 혐의로 별도 불구속 입건 (납치 공모는 알리바이로 배제)' },
      ],
    },
    PARTIAL_EXPOSURE: {
      id: 'PARTIAL_EXPOSURE',
      stamp: 'PARTIAL EXPOSURE // WARRANT DELAYED',
      title: '미완의 폭로 — 틈이 남은 기소장',
      subtitle: 'CASE 001 STATUS: PARTIAL VERIFICATION (재검토 권고)',
      summary:
        '47분 정전의 조작 정황과 상부 개입은 포착했으나, 실제 납치 실행범 범위 또는 피해자 반출 수단 입증이 불완전해 1차 구속영장이 보완 명령으로 기각되었습니다.',
      epilogueLines: [
        '감사위원회는 서지안의 로그 조작과 강민준의 압박 정황을 확인했으나, 현장에서 누가 어떻게 한도윤 박사를 반출했는지(또는 별건 비리자와 실행범의 구분)가 명확히 소명되지 않았습니다.',
        '강민준 측은 최유진의 서울 자택 알리바이 등을 역이용해 수사팀의 오류를 공격하며 꼬리 자르기를 시도하고 있습니다.',
        '아직 늦지 않았습니다. 증거 보관소와 인물 알리바이를 다시 대조해 보고서를 보완 재제출하십시오.',
      ],
    },
    MISDIRECTED_VERDICT: {
      id: 'MISDIRECTED_VERDICT',
      stamp: '404 SEALED // MISDIRECTED',
      title: '오판과 은폐 — 진실은 삭제되었다',
      subtitle: 'CASE 001 STATUS: PERMANENTLY SEALED (BAD END)',
      summary:
        '무고한 목격자이자 제보자(박소연)를 범인으로 지목하거나, 한도윤 박사의 단독 잠적이라는 거짓 각본을 그대로 승인했습니다.',
      epilogueLines: [
        '공익 제보자 박소연이 내부 기밀 유출 및 공범 누명을 쓰고 체포되면서 NODE-47 채널은 영구 폐쇄되었습니다.',
        '10월 19일 투자 조인식은 아무런 제지 없이 성사되었고, 한도윤 박사의 생체인증 키를 강탈한 배후 세력은 영구히 자취를 감췄습니다.',
        '단말기 기록을 재검토해 보고서를 수정 제출하거나, 사건을 초기화해 처음부터 다시 수사할 수 있습니다.',
      ],
    },
  },
};
