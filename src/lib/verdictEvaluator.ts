import type { CasePackage, EndingId } from '../types/case';
import type { ReportSubmission, VerdictResult } from '../types/investigation';

/**
 * 최종 수사 보고서 제출안을 채점하고 3대 엔딩(TRUTH_RECOVERED / PARTIAL_EXPOSURE / MISDIRECTED_VERDICT)을 판정한다.
 */
export function evaluateVerdict(
  casePkg: CasePackage,
  submission: ReportSubmission
): VerdictResult {
  const { solution } = casePkg;
  const feedbackNotes: string[] = [];

  const natureCorrect = submission.natureOptionId === solution.correctNatureId;
  const blackoutCorrect =
    submission.blackoutOptionId === solution.correctBlackoutId;

  let score = 0;
  if (natureCorrect) {
    score += 25;
  } else {
    feedbackNotes.push(
      '사건의 본질 판단이 핵심 단서(공익제보 저지 및 LIVE_PULSE 생체인증 키 확보 목적)와 어긋납니다.'
    );
  }

  if (blackoutCorrect) {
    score += 25;
  } else {
    feedbackNotes.push(
      '22:13~23:00 47분 공백의 기술적 원인(UPS 수동 바이패스 및 예약 스크립트)을 정확히 짚지 못했습니다.'
    );
  }

  const accusedSet = new Set(submission.accusedPersonIds);
  const hasMisdirect =
    solution.misdirectPersonIds.some((id) => accusedSet.has(id)) ||
    solution.misdirectPersonIds.includes(submission.mastermindId);

  const hasAllTrueCulprits = solution.trueCulpritIds.every((id) =>
    accusedSet.has(id)
  );
  const hasGrayOverAccusal = solution.nonAbductorGrayIds.some((id) =>
    accusedSet.has(id)
  );
  const mastermindCorrect = submission.mastermindId === solution.mastermindId;

  let culpritStatus: VerdictResult['breakdown']['culpritStatus'] = 'PARTIAL';

  if (hasMisdirect) {
    culpritStatus = 'MISDIRECTED';
    feedbackNotes.push(
      '피해자(한도윤) 또는 유일한 목격자 겸 익명 제보자(박소연)를 가담자로 오인 지목했습니다.'
    );
  } else if (hasAllTrueCulprits && !hasGrayOverAccusal && mastermindCorrect) {
    culpritStatus = 'EXACT';
    score += 30;
  } else if (hasAllTrueCulprits && hasGrayOverAccusal) {
    culpritStatus = 'OVER_ACCUSED';
    score += mastermindCorrect ? 18 : 12;
    feedbackNotes.push(
      '별건 비리/직무유기 연루자(오현석 또는 최유진)를 47분 납치·정전 실행 공모 범위에 과잉 포함시켜 기소 범위가 흐려졌습니다. 각자의 알리바이와 역할을 다시 대조하세요.'
    );
  } else {
    const matchedCount = solution.trueCulpritIds.filter((id) =>
      accusedSet.has(id)
    ).length;
    if (matchedCount >= 2) {
      score += mastermindCorrect ? 15 : 10;
    } else if (matchedCount === 1) {
      score += 5;
    }
    feedbackNotes.push(
      '47분 정전 설계자(서지안), 현장 약물·이송 실행자(윤태영), 지휘 주모자(강민준)의 3인 공모 구도가 완전히 특정되지 않았습니다.'
    );
  }

  const submittedEvSet = new Set(submission.keyEvidenceIds);
  const missingDomains: string[] = [];

  const coversBlackout = solution.evidenceDomains.blackout.some((id) =>
    submittedEvSet.has(id)
  );
  const coversAbduction = solution.evidenceDomains.abduction.some((id) =>
    submittedEvSet.has(id)
  );
  const coversMastermind = solution.evidenceDomains.mastermind.some((id) =>
    submittedEvSet.has(id)
  );

  if (!coversBlackout) missingDomains.push('47분 정전·스푸핑 입증 증거');
  if (!coversAbduction) missingDomains.push('약물 제압·냉동 이송 입증 증거');
  if (!coversMastermind) missingDomains.push('주모자 지시·자금·동선 증거');

  const evidenceDomainsCovered =
    (coversBlackout ? 1 : 0) +
    (coversAbduction ? 1 : 0) +
    (coversMastermind ? 1 : 0);

  if (evidenceDomainsCovered === 3) {
    score += 20;
  } else if (evidenceDomainsCovered === 2) {
    score += 12;
    feedbackNotes.push(
      `제출 증거 중 다음 영역이 누락되었습니다: ${missingDomains.join(', ')}`
    );
  } else {
    score += submission.keyEvidenceIds.length > 0 ? 5 : 0;
    feedbackNotes.push(
      `핵심 입증 영역이 부족합니다: ${missingDomains.join(', ')}`
    );
  }

  let endingId: EndingId;
  if (hasMisdirect || score < 50) {
    endingId = 'MISDIRECTED_VERDICT';
  } else if (score >= 85 && culpritStatus === 'EXACT' && mastermindCorrect) {
    endingId = 'TRUTH_RECOVERED';
  } else {
    endingId = 'PARTIAL_EXPOSURE';
  }

  return {
    endingId,
    score,
    breakdown: {
      natureCorrect,
      blackoutCorrect,
      culpritStatus,
      mastermindCorrect,
      evidenceDomainsCovered,
      missingDomains,
    },
    feedbackNotes,
    submittedAt: new Date().toISOString(),
  };
}
