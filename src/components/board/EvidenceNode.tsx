import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Eye, Pin, X } from 'lucide-react';
import { getCaseById } from '../../data/cases';
import { useInvestigationStore } from '../../store/useInvestigationStore';
import type { DeductionNode } from '../../types/board';

export interface BoardCallbacks {
  pinnedEvidenceIds: string[];
  personTags: Record<string, string>;
  onInspectEvidence: (evidenceId: string) => void;
  onRemoveNode: (nodeId: string) => void;
  onUpdateMemo: (
    nodeId: string,
    patch: { title?: string; text?: string; tone?: 'default' | 'crimson' | 'brass' }
  ) => void;
  onCycleEdgeRelation: (edgeId: string) => void;
  onUpdateEdgeNote: (edgeId: string, note: string) => void;
  onDeleteEdge: (edgeId: string) => void;
}

export function EvidenceNode({
  id,
  data,
  selected,
}: NodeProps<DeductionNode>) {
  if (data.kind !== 'evidence') return null;
  const activeCaseId = useInvestigationStore((s) => s.activeCaseId);
  const casePkg = getCaseById(activeCaseId);
  const ev = casePkg?.evidences.find((e) => e.id === data.evidenceId);
  const cb = (window as unknown as { __case404BoardCb?: BoardCallbacks })
    .__case404BoardCb;

  if (!ev) return null;
  const isPinned = cb?.pinnedEvidenceIds.includes(ev.id) ?? false;

  return (
    <div
      className={`relative w-64 border bg-[#181A1E] text-[#F1F0EB] transition-colors ${
        selected
          ? 'border-[#C5A46D]'
          : ev.classification === 'INTERCEPTED'
            ? 'border-[#E5484D]/55'
            : 'border-[#F1F0EB]/20'
      }`}
    >
      <Handle
        type="source"
        position={Position.Top}
        id="t"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#C5A46D]"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="r"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#C5A46D]"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="b"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#C5A46D]"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="l"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#C5A46D]"
      />

      <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 bg-[#0C0D0F] px-3 py-1.5 font-mono-data text-[10px]">
        <div className="flex items-center gap-1.5">
          <span className="font-semibold text-[#C5A46D]">{ev.id}</span>
          <span className="text-[#777B82] uppercase">// {ev.type}</span>
          {isPinned && <Pin className="h-3 w-3 text-[#C5A46D]" />}
        </div>
        <div className="nodrag flex items-center gap-1">
          <button
            type="button"
            onClick={() => cb?.onInspectEvidence(ev.id)}
            title="증거 상세 미리보기"
            className="p-0.5 text-[#A2A6AE] hover:text-[#C5A46D]"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => cb?.onRemoveNode(id)}
            title="보드에서 제거"
            className="p-0.5 text-[#777B82] hover:text-[#E5484D]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="p-3">
        <p className="text-xs font-semibold leading-snug text-[#F1F0EB] keep-all">
          {ev.title}
        </p>
        <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#A2A6AE] keep-all">
          {ev.summary}
        </p>
        <p className="mt-2 font-mono-data text-[9px] text-[#777B82]">
          {ev.timestamp}
        </p>
      </div>
    </div>
  );
}
