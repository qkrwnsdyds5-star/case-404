import type { PersonProfile } from '../../../types/case';

export const case001Persons: PersonProfile[] = [
  {
    id: 'P-01',
    caseId: 'case-001',
    codeName: 'SUBJECT-01 // LEAD',
    name: '한도윤',
    nameEn: 'HAN DO-YUN',
    age: 42,
    role: '수석연구원 · 프로젝트 므네모시네 총괄 책임자',
    department: '제3지하연구동 신경코어실',
    clearance: 'LEVEL-5 (MASTER)',
    status: 'MISSING',
    avatarSeed: 'han-doyun',
    keyAlibiTime: '22:02:10 연구실 PC 잔류 입력 후 실종',
    bio: '뇌신경공학 박사로 차세대 기억 보조 임플란트 프로젝트 므네모시네를 설계했다. 공식 보고서에서는 3,200억 규모 기술 이전을 앞두고 핵심 백업 드라이브를 훔쳐 도주한 용의자로 규정되어 있으나, 실제로는 9월 말 전임상 데이터 조작을 적발하고 내부 고발을 준비하고 있었다.',
    officialStatement:
      '[실종 상태 — 진술 없음] 공식 수사 결과 요약: 22:13 정전 직전 자신의 워크스테이션에서 기밀 파일을 추출한 뒤 비상구를 통해 단독 잠적한 것으로 추정됨.',
    contradictions: [
      {
        evidenceId: 'EV-02',
        claimExcerpt: '기밀을 경쟁사에 팔기 위해 파일을 추출하고 잠적했다',
        contradictionSummary:
          'PC 잔류 캐시 파일은 산업스파이 매각용이 아니라 식약처·감사원 제출용 부작용(18% 신경독성) 공익신고 초안이었으며, 코어 설계상 살아있는 본인의 맥박(LIVE_PULSE) 없이는 마스터 키 해제가 불가능하다.',
        severity: 'EXONERATION',
      },
      {
        evidenceId: 'EV-08',
        claimExcerpt: '47분 공백 틈에 스스로 걸어서 비상구로 도주했다',
        contradictionSummary:
          'CRYO-02 앞 복도에서 22:04:12에 멈춘 파손 손목시계와 바닥 끌림 자국이 발견되어 제압당한 정황이 명확하다.',
        severity: 'EXONERATION',
      },
      {
        evidenceId: 'EV-10',
        claimExcerpt: '22:13 이후 자발적으로 연구동을 이탈했다',
        contradictionSummary:
          '웨어러블 생체 로그상 22:04:12 충격 낙하 직후 심박수가 132bpm에서 54bpm으로 급감해 마취 약물 투여로 의식을 잃었음이 입증된다.',
        severity: 'EXONERATION',
      },
    ],
  },
  {
    id: 'P-02',
    caseId: 'case-001',
    codeName: 'DIRECTOR-01 // VP',
    name: '강민준',
    nameEn: 'KANG MIN-JUN',
    age: 49,
    role: '연구개발본부장 (VP of R&D)',
    department: '경영전략 및 R&D 총괄',
    clearance: 'LEVEL-5 (EXEC)',
    status: 'ACTIVE',
    avatarSeed: 'kang-minjun',
    keyAlibiTime: '22:00 이후 강남 자택 휴식 주장',
    bio: '다국적 벤처캐피털 Vanguard Bio-Capital과의 3,200억 원 시리즈 D 투자 조인식(10월 19일)을 총괄하는 핵심 임원. 투자 무산 시 배임 및 분식 책임으로 구속될 처지에 놓여 있었다.',
    officialStatement:
      '그날 밤 22시경 저녁 식사 자리를 마치고 강남 자택으로 귀가해 쉬고 있었습니다. 23시 5분 서지안 팀장의 긴급 보고를 받고서야 차를 몰고 연구소로 복귀했습니다. 한 박사가 최근 개인 사정으로 힘들어하더니 해서는 안 될 선택을 한 것 같아 안타깝습니다.',
    contradictions: [
      {
        evidenceId: 'EV-03',
        claimExcerpt: '한 박사의 돌발 행동 이유를 전혀 알지 못했다',
        contradictionSummary:
          '사건 전날(10/13) 한도윤의 임상 중단 권고에 직접 회신해 3,200억 투자 조인식을 언급하며 부작용 자료 폐기를 강하게 압박했다.',
        severity: 'WARNING',
      },
      {
        evidenceId: 'EV-10',
        claimExcerpt: '22시 이후 사건과 무관하게 자택에 있었다',
        contradictionSummary:
          'SIGNAL-X 보안 채널에서 강민준의 호출 코드(DIRECTOR-01)로 22:01:05 "샘플 확보 전까지 셔터 내리지 마. 13분 정각에 끊어"라는 직접 지시가 발송되었다.',
        severity: 'CRITICAL',
      },
      {
        evidenceId: 'EV-11',
        claimExcerpt: '22:00 ~ 23:05 사이 강남 자택에 머물렀다',
        contradictionSummary:
          '법인 차량 하이패스(22:05 판교 IC 진입 / 22:51 진출) 및 본인 휴대전화 비콘이 22:15~22:45 사이 B2 하역장에 접속되었으며, 페이퍼컴퍼니를 통해 냉동 물류업체와 윤태영에게 거액을 송금했다.',
        severity: 'CRITICAL',
      },
    ],
  },
  {
    id: 'P-03',
    caseId: 'case-001',
    codeName: 'SEC-011 // INFRA',
    name: '서지안',
    nameEn: 'SEO JI-AN',
    age: 36,
    role: '시설 보안 및 IT 인프라 팀장',
    department: '정보보안 및 물리통제팀',
    clearance: 'LEVEL-4 (ADMIN)',
    status: 'ACTIVE',
    avatarSeed: 'seo-jian',
    keyAlibiTime: '22:10:00 정문 게이트 퇴근 주장',
    bio: '제3지하연구동의 출입통제 시스템, CCTV 스토리지, UPS 전력 제어를 총괄한다. 2024년 사내 연구자료 유출 사고 당시 관리 책임 징계 기록이 남아 있어 강민준 본부장에게 약점을 잡혀 있었다.',
    officialStatement:
      '저는 22시 10분 정시에 정문 게이트를 찍고 퇴근해 귀가 중이었습니다. 22시 13분에 UPS와 메인 스토리지 간 비정상 전력 서지가 발생해 로그가 47분간 날아간 건 순전한 하드웨어 결함입니다. 23시에 원격 복구 알람이 울려 즉시 본부장님께 보고했습니다.',
    contradictions: [
      {
        evidenceId: 'EV-04',
        claimExcerpt: '22시 10분 정시에 정문 게이트를 통과해 퇴근했다',
        contradictionSummary:
          '사원증(SEC-011) 퇴근 로그는 22:10:00에 기록되었으나, 동일 시각 정문 광학 인원 통과 센서(IR-GATE-01)의 실제 통과 인원은 0명이었다. 원격 테스트 신호로 퇴근 기록을 위조(스푸핑)했다.',
        severity: 'CRITICAL',
      },
      {
        evidenceId: 'EV-05',
        claimExcerpt: '22시 13분 정전은 우발적인 하드웨어 전력 서지 결함이었다',
        contradictionSummary:
          '22:12:48 B3 서버실 내부에서 사람이 손으로 직접 당겨야 하는 기계식 UPS 수동 바이패스 레버 작동 로그와 B2 유지보수 콘솔의 47분 타이머 삭제 스크립트(0x2213_WIPE_47M)가 발견되었다.',
        severity: 'CRITICAL',
      },
    ],
  },
  {
    id: 'P-04',
    caseId: 'case-001',
    codeName: 'MED-04 // SAFETY',
    name: '윤태영',
    nameEn: 'YUN TAE-YOUNG',
    age: 38,
    role: '임상 안전 관리자 (전직 마취통증의학과 레지던트)',
    department: '임상안전 및 생체시료 관리팀',
    clearance: 'LEVEL-3 (BIO)',
    status: 'ACTIVE',
    avatarSeed: 'yun-taeyoung',
    keyAlibiTime: '19:52:00 정문 퇴근 후 귀가 주장',
    bio: '의료면허 정지 이력과 과거 의료과실 민사소송 패소로 3억 원대의 채무 압박을 받고 있었다. 저온시료보관실(CRYO-02)의 생체 안전 온도 프로토콜과 정맥 마취제 관리 권한을 모두 보유하고 있다.',
    officialStatement:
      '19시 45분경 B3 약품 보관실 정규 재고 점검을 끝내고 19시 52분에 정문으로 퇴근했습니다. 그 뒤로는 집에서 쭉 쉬었으며, 한도윤 박사님과는 부서가 달라 개인적으로 마주칠 일조차 거의 없었습니다.',
    contradictions: [
      {
        evidenceId: 'EV-08',
        claimExcerpt: '19시 52분 퇴근 이후 시설에 다시 들어간 적이 없다',
        contradictionSummary:
          'B2 비상계단 자석 잠금센서에 투명 절연테이프가 부착되었던 흔적과 파란 의료용 니트릴 장갑 조각이 발견되어 경보 없이 재잠입한 경로가 드러났다.',
        severity: 'CRITICAL',
      },
      {
        evidenceId: 'EV-09',
        claimExcerpt: '정규 점검만 마쳤을 뿐 약품이나 저온실과 무관하다',
        contradictionSummary:
          '21:51:20 윤태영 계정으로 마취유도제 에토미데이트 20mg 2바이알을 사진 증빙 없이 허위 파기 처리했으며, 22:05:10 CRYO-02를 -80℃에서 +4℃(생존 냉장 이송) 모드로 전환했다.',
        severity: 'CRITICAL',
      },
      {
        evidenceId: 'EV-11',
        claimExcerpt: '강민준 본부장이나 한 박사 사건과 개인적 이해관계가 없다',
        contradictionSummary:
          '사건 전날(10/13) 강민준 개인 법인으로부터 의료 소송 채무 1억 원 대위변제 영수증이 확인되었다.',
        severity: 'WARNING',
      },
    ],
  },
  {
    id: 'P-05',
    caseId: 'case-001',
    codeName: 'RES-09 // ANALYST',
    name: '박소연',
    nameEn: 'PARK SO-YEON',
    age: 31,
    role: '선임연구원 (전임상 신경독성 데이터 검증)',
    department: '제3지하연구동 데이터분석실',
    clearance: 'LEVEL-3 (LAB)',
    status: 'ACTIVE',
    avatarSeed: 'park-soyeon',
    keyAlibiTime: '21:40:12 퇴근 주장 (실제 22:07 탈출)',
    bio: '한도윤의 직속 후배 연구원. 상부 압력으로 조작된 전임상 보고서 정리에 본의 아니게 서명해 죄책감을 느끼고 있었다. 사건 당일 저녁 한도윤과 언쟁한 녹취와 21:55 재진입 흔적 때문에 유력 용의자로 오인받기 쉬운 위치에 있다.',
    officialStatement:
      '그날 저녁 21시 40분경 정리를 마치고 바로 퇴근했습니다. 한 박사님이 요즘 밤샘 작업을 자주 하셔서 걱정하긴 했지만, 22시 이후 연구동에서 무슨 일이 일어났는지는 전혀 모릅니다.',
    contradictions: [
      {
        evidenceId: 'EV-04',
        claimExcerpt: '21시 40분 퇴근 이후 다시 돌아오지 않았다',
        contradictionSummary:
          '21:55:10과 22:07:15 두 차례 서쪽 보조문 열림 경고(DOOR_AJAR_W01)가 기록되어 일시 재진입 사실 자체는 모순된다.',
        severity: 'WARNING',
      },
      {
        evidenceId: 'EV-12',
        claimExcerpt: '22시 이후 연구동에서 무슨 일이 일어났는지 전혀 모른다',
        contradictionSummary:
          '21:59 분실 태블릿 회수 차 B3 휴게실에 들렀다가 22:04 복도에서 한도윤이 끌려가는 것을 목격하고 22:07 도주했다. 미발송 목격 메모와 NODE-47 PGP 공개키가 일치해 그녀가 공범이 아닌 익명 제보자임이 입증된다.',
        severity: 'EXONERATION',
      },
    ],
  },
  {
    id: 'P-06',
    caseId: 'case-001',
    codeName: 'GUARD-02 // NIGHT',
    name: '오현석',
    nameEn: 'OH HYUN-SEOK',
    age: 53,
    role: '외주 야간 보안반장',
    department: '시설경비 (외주 용역)',
    clearance: 'LEVEL-2 (PATROL)',
    status: 'ACTIVE',
    avatarSeed: 'oh-hyunseok',
    keyAlibiTime: '22:13 정문 경비실 대기 · 22:30 순찰 주장',
    bio: '제3지하연구동 야간 경비를 맡은 외주 보안업체 팀장. 하역장 차량 진입과 보조문 경고를 놓친 정황 및 사후 순찰 일지 서명 때문에 공모 의심을 받는다.',
    officialStatement:
      '22시 13분 정전 알람이 울리자마자 정문 경비실 비상 발전기 패널을 확인하느라 자리를 지켰습니다. 22시 30분경에도 직접 B2~B3 구역을 순찰했지만 이상 징후나 출입 차량은 전혀 없었습니다.',
    contradictions: [
      {
        evidenceId: 'EV-13',
        claimExcerpt: '정문 경비실을 지켰고 22:30 B2~B3 순찰에서 이상이 없었다',
        contradictionSummary:
          '21:53:10 보조문 알림음을 수동 음소거한 뒤 21:54~22:09 외부 무인매장 결제(무단 이석)를 해 박소연 동선을 놓쳤고, 22:30 순찰 일지는 NFC 태그 기록 없이 강민준 측 재계약 특약·격려금 300만 원을 받고 허위로 작성한 직무유기·사후 은폐다(납치 사전 공모 증거는 없음).',
        severity: 'WARNING',
      },
      {
        evidenceId: 'EV-07',
        claimExcerpt: '정전 시간 동안 B2 하역장 출입 차량은 전혀 없었다',
        contradictionSummary:
          '경비실 아날로그 중량 루프 롤지에는 22:14(1.82t)과 22:38(4.60t→4.82t) 출입이 선명히 인쇄되어 있었으나 오현석이 본부 보고에서 고의로 누락했다.',
        severity: 'WARNING',
      },
    ],
  },
  {
    id: 'P-07',
    caseId: 'case-001',
    codeName: 'CORP-07 // IR',
    name: '최유진',
    nameEn: 'CHOI YU-JIN',
    age: 34,
    role: '전략기획실 수석 매니저 (투자 실사 담당)',
    department: '전략기획실 IR팀',
    clearance: 'LEVEL-4 (CORP)',
    status: 'ACTIVE',
    avatarSeed: 'choi-yujin',
    keyAlibiTime: '21:46 여의도 결제 → 22:19 서울 자택 귀가',
    bio: 'Vanguard Bio-Capital 3,200억 투자 실사(Due Diligence) 자료 취합과 대외 일정을 총괄한다. 사건 직전 한도윤을 강하게 압박한 정황이 드러나 핵심 공모자로 의심받기 쉽다.',
    officialStatement:
      '저는 투자 실사 문서 취합과 대외 일정 조율만 맡았습니다. 전임상 세부 수치나 연구동 야간 상황은 알지 못하며, 10월 14일 밤에는 여의도 투자사 만찬 후 서울 자택으로 곧장 귀가했습니다.',
    contradictions: [
      {
        evidenceId: 'EV-14',
        claimExcerpt: '전임상 세부 수치를 알지 못하며 한 박사와 사건 당일 접점이 없었다',
        contradictionSummary:
          '10월 12일 16:40 투자 실사 PDF(v4)에서 신경독성 부작용 14~16페이지를 직접 삭제·저장했고 10/14 21:30 한도윤에게 원본 파기를 협박했다. 그러나 21:46 여의도 결제 후 22:19:40 서울 서초구 자택 주차장·도어락 지문 인증이 확인되어 판교 납치 현장 실행에는 불참했다.',
        severity: 'EXONERATION',
      },
    ],
  },
];
