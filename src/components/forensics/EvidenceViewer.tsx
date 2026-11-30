import { AlertTriangle, LockOpen, Mail, MessageSquare } from 'lucide-react';
import { audioEngine } from '../../lib/audioEngine';
import type { EvidenceItem } from '../../types/case';
import { RedactedText } from '../ui/RedactedText';
import { AudioSignalPlayer } from './AudioSignalPlayer';
import { PhotoZoomViewer } from './PhotoZoomViewer';

interface EvidenceViewerProps {
  evidence: EvidenceItem;
  unlockedForensicIds: string[];
  onUnlockForensic: (id: string) => void;
}

export function EvidenceViewer({
  evidence,
  unlockedForensicIds,
  onUnlockForensic,
}: EvidenceViewerProps) {
  const { payload, interactiveTrigger } = evidence;
  const triggerUnlocked =
    interactiveTrigger && unlockedForensicIds.includes(interactiveTrigger.id);

  return (
    <div className="space-y-5">
      {payload.kind === 'document' && (
        <div className="space-y-4 border border-[#F1F0EB]/12 bg-[#0C0D0F] p-5">
          <div className="grid grid-cols-1 gap-2 border-b border-[#F1F0EB]/10 pb-3 font-mono-data text-xs sm:grid-cols-2">
            <div>
              <span className="text-[#777B82]">DOC NO: </span>
              <span className="text-[#C5A46D]">{payload.docNumber}</span>
            </div>
            <div>
              <span className="text-[#777B82]">ISSUER: </span>
              <span className="text-[#F1F0EB]">{payload.issuer}</span>
            </div>
            <div>
              <span className="text-[#777B82]">RECIPIENT: </span>
              <span className="text-[#F1F0EB]">{payload.recipient}</span>
            </div>
            <div>
              <span className="text-[#777B82]">SUBJECT: </span>
              <span className="text-[#F1F0EB]">{payload.subject}</span>
            </div>
          </div>

          <div className="space-y-4">
            {payload.sections.map((sec) => (
              <div key={sec.heading} className="space-y-2">
                <h4 className="font-mono-data text-xs font-semibold tracking-wider text-[#C5A46D] uppercase">
                  {sec.heading}
                </h4>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[#F1F0EB] keep-all">
                  {sec.body}
                </p>
                {sec.highlightQuote && (
                  <div className="border-l-2 border-[#E5484D] bg-[#181A1E] px-3 py-2 text-xs font-medium text-[#F1F0EB]">
                    핵심 추출 구절: “{sec.highlightQuote}”
                  </div>
                )}
                {sec.redactedPhrase && (
                  <div className="pt-1">
                    <RedactedText
                      text={sec.redactedPhrase}
                      revealLabel="비공개 봉인 항목 해독"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {payload.kind === 'log' && (
        <div className="border border-[#F1F0EB]/12 bg-[#0C0D0F] p-4">
          <div className="mb-3 flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2 font-mono-data text-xs">
            <span className="text-[#C5A46D]">{payload.systemName}</span>
            <span className="text-[#777B82]">{payload.entries.length} ROWS</span>
          </div>
          <div className="space-y-2">
            {payload.entries.map((entry) => (
              <div
                key={entry.id}
                className={`border p-3 font-mono-data text-xs ${
                  entry.anomaly
                    ? 'border-[#E5484D]/55 bg-[#E5484D]/10'
                    : 'border-[#F1F0EB]/10 bg-[#181A1E]/60'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[#C5A46D]">{entry.timestamp}</span>
                  <span
                    className={`border px-1.5 py-0.5 text-[10px] font-semibold ${
                      entry.level === 'CRITICAL'
                        ? 'border-[#E5484D] text-[#E5484D]'
                        : entry.level === 'ALERT' || entry.level === 'WARN'
                          ? 'border-[#C5A46D] text-[#C5A46D]'
                          : 'border-[#777B82]/50 text-[#777B82]'
                    }`}
                  >
                    {entry.level}
                  </span>
                  <span className="text-[#777B82]">[{entry.code}]</span>
                  {entry.anomaly && (
                    <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-[#E5484D]">
                      <AlertTriangle className="h-3 w-3" />
                      ANOMALY
                    </span>
                  )}
                </div>
                <p className="mt-1.5 font-sans text-sm leading-relaxed text-[#F1F0EB] keep-all">
                  {entry.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {payload.kind === 'email' && (
        <div className="space-y-4 border border-[#F1F0EB]/12 bg-[#0C0D0F] p-5">
          <div className="space-y-1.5 border-b border-[#F1F0EB]/10 pb-3 font-mono-data text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[#C5A46D]">
                <Mail className="h-3.5 w-3.5" />
                {payload.securityTag}
              </span>
              <span className="text-[#777B82]">{payload.sentAt}</span>
            </div>
            <div>
              <span className="text-[#777B82]">FROM: </span>
              <span className="text-[#F1F0EB]">{payload.from}</span>
            </div>
            <div>
              <span className="text-[#777B82]">TO: </span>
              <span className="text-[#F1F0EB]">{payload.to}</span>
            </div>
            <div>
              <span className="text-[#777B82]">SUBJECT: </span>
              <span className="font-semibold text-[#F1F0EB]">
                {payload.subject}
              </span>
            </div>
          </div>

          <div className="space-y-3 text-sm leading-relaxed text-[#F1F0EB] keep-all">
            {payload.body.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          {payload.highlightedLine && (
            <div className="border-l-2 border-[#E5484D] bg-[#181A1E] px-3 py-2 text-xs font-semibold text-[#E5484D]">
              모순/동기 단서: “{payload.highlightedLine}”
            </div>
          )}
        </div>
      )}

      {payload.kind === 'audio' && (
        <AudioSignalPlayer
          recorderLocation={payload.recorderLocation}
          tracks={payload.tracks}
        />
      )}

      {payload.kind === 'photo' && (
        <PhotoZoomViewer
          scenes={payload.scenes}
          unlockedIds={unlockedForensicIds}
          onUnlockHotspot={onUnlockForensic}
        />
      )}

      {payload.kind === 'message' && (
        <div className="space-y-4 border border-[#F1F0EB]/12 bg-[#0C0D0F] p-4">
          <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2 font-mono-data text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#C5A46D]">
              <MessageSquare className="h-3.5 w-3.5" />
              {payload.platform}
            </span>
            <span className="text-[#777B82]">{payload.channelName}</span>
          </div>

          <div className="space-y-3">
            {payload.packets.map((pkt) => (
              <div
                key={pkt.id}
                className={`border p-3.5 ${
                  pkt.highlight
                    ? 'border-[#E5484D]/55 bg-[#E5484D]/8'
                    : 'border-[#F1F0EB]/10 bg-[#181A1E]/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-data text-[11px]">
                  <span className="font-semibold text-[#C5A46D]">
                    {pkt.sender}
                  </span>
                  <span className="text-[#777B82]">
                    {pkt.senderRole} // {pkt.timestamp}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#F1F0EB] keep-all">
                  {pkt.text}
                </p>
              </div>
            ))}
          </div>

          {payload.metadataBlock && (
            <div className="border-t border-[#F1F0EB]/10 pt-3">
              <p className="mb-2 font-mono-data text-[10px] tracking-[0.14em] text-[#777B82] uppercase">
                PACKET METADATA
              </p>
              <dl className="space-y-1.5 font-mono-data text-xs">
                {payload.metadataBlock.map((m) => (
                  <div key={m.key} className="flex flex-wrap justify-between gap-2">
                    <dt className="text-[#777B82]">{m.key}</dt>
                    <dd className={m.highlight ? 'text-[#C5A46D]' : 'text-[#F1F0EB]'}>
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      )}

      {/* 증거별 인터랙티브 해독 / 검증 트리거 */}
      {interactiveTrigger && (
        <div className="border border-[#C5A46D]/40 bg-[#181A1E] p-4">
          {!triggerUnlocked ? (
            <button
              type="button"
              onClick={() => {
                audioEngine.playDocOpen();
                onUnlockForensic(interactiveTrigger.id);
              }}
              className="inline-flex items-center gap-2 bg-[#C5A46D] px-3.5 py-2 font-mono-data text-xs font-semibold text-[#0C0D0F] uppercase transition-colors hover:bg-[#F1F0EB]"
            >
              <LockOpen className="h-3.5 w-3.5" />
              <span>{interactiveTrigger.label}</span>
            </button>
          ) : (
            <div className="space-y-1">
              <p className="font-mono-data text-[10px] font-semibold tracking-wider text-[#C5A46D] uppercase">
                FORENSIC DECRYPTION COMPLETED
              </p>
              <p className="text-sm leading-relaxed text-[#F1F0EB] keep-all">
                {interactiveTrigger.revealedDetail}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
