import { useState } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  type EdgeProps,
} from '@xyflow/react';
import { Edit3, X } from 'lucide-react';
import type { DeductionEdge } from '../../types/board';
import type { EdgeRelationType } from '../../types/case';
import type { BoardCallbacks } from './EvidenceNode';

const RELATION_STYLE: Record<
  EdgeRelationType,
  { stroke: string; label: string; badgeClass: string }
> = {
  SUPPORTS: {
    stroke: '#C5A46D',
    label: '근거',
    badgeClass: 'border-[#C5A46D] bg-[#0C0D0F] text-[#C5A46D]',
  },
  CONTRADICTS: {
    stroke: '#E5484D',
    label: '모순',
    badgeClass: 'border-[#E5484D] bg-[#0C0D0F] text-[#E5484D]',
  },
  TIMELINE_LINK: {
    stroke: '#777B82',
    label: '인과',
    badgeClass: 'border-[#777B82] bg-[#0C0D0F] text-[#F1F0EB]',
  },
};

export function RelationEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<DeductionEdge>) {
  const [editingNote, setEditingNote] = useState(false);
  const relation: EdgeRelationType = data?.relation ?? 'TIMELINE_LINK';
  const style = RELATION_STYLE[relation];
  const cb = (window as unknown as { __case404BoardCb?: BoardCallbacks })
    .__case404BoardCb;

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: style.stroke,
          strokeWidth: selected ? 2.5 : 1.8,
          strokeDasharray: relation === 'TIMELINE_LINK' ? '5 4' : undefined,
        }}
      />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="nodrag nopan flex flex-col items-center gap-1"
        >
          <div
            className={`flex items-center gap-1 border px-2 py-0.5 font-mono-data text-[10px] ${style.badgeClass}`}
          >
            <button
              type="button"
              onClick={() => cb?.onCycleEdgeRelation(id)}
              title="클릭하여 관계 유형 전환 (근거/모순/인과)"
              className="font-semibold uppercase hover:underline"
            >
              {style.label}
            </button>
            <button
              type="button"
              onClick={() => setEditingNote((prev) => !prev)}
              title="연결 주석 편집"
              className="text-[#777B82] hover:text-[#F1F0EB]"
            >
              <Edit3 className="h-2.5 w-2.5" />
            </button>
            <button
              type="button"
              onClick={() => cb?.onDeleteEdge(id)}
              title="연결선 삭제"
              className="text-[#777B82] hover:text-[#E5484D]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>

          {data?.note && !editingNote && (
            <span className="max-w-[170px] truncate border border-[#F1F0EB]/15 bg-[#0C0D0F]/95 px-1.5 py-0.5 text-[10px] text-[#A2A6AE]">
              {data.note}
            </span>
          )}

          {editingNote && (
            <input
              type="text"
              autoFocus
              value={data?.note ?? ''}
              onChange={(e) => cb?.onUpdateEdgeNote(id, e.target.value)}
              onBlur={() => setEditingNote(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                  setEditingNote(false);
                }
              }}
              placeholder="연결 이유 입력..."
              className="w-36 border border-[#C5A46D] bg-[#0C0D0F] px-2 py-0.5 text-[10px] text-[#F1F0EB] focus:outline-none"
            />
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
