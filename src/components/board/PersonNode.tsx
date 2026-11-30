import { Handle, Position, type NodeProps } from '@xyflow/react';
import { X } from 'lucide-react';
import { getCaseById } from '../../data/cases';
import { useInvestigationStore } from '../../store/useInvestigationStore';
import type { DeductionNode } from '../../types/board';
import { SubjectPortrait } from '../forensics/SubjectPortrait';
import type { BoardCallbacks } from './EvidenceNode';

const TAG_TEXT: Record<string, string> = {
  UNCLASSIFIED: '미분류',
  SUSPECT: '용의자',
  WITNESS: '참고인/제보자',
  VICTIM: '피해자',
};

export function PersonNode({
  id,
  data,
  selected,
}: NodeProps<DeductionNode>) {
  if (data.kind !== 'person') return null;
  const activeCaseId = useInvestigationStore((s) => s.activeCaseId);
  const casePkg = getCaseById(activeCaseId);
  const person = casePkg?.persons.find((p) => p.id === data.personId);
  const cb = (window as unknown as { __case404BoardCb?: BoardCallbacks })
    .__case404BoardCb;

  if (!person) return null;
  const tagKey = cb?.personTags[person.id] ?? 'UNCLASSIFIED';

  return (
    <div
      className={`relative w-60 border bg-[#181A1E] text-[#F1F0EB] transition-colors ${
        selected
          ? 'border-[#C5A46D]'
          : person.status === 'MISSING'
            ? 'border-[#E5484D]/60'
            : 'border-[#F1F0EB]/20'
      }`}
    >
      <Handle
        type="source"
        position={Position.Top}
        id="t"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#F1F0EB]"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="r"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#F1F0EB]"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="b"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#F1F0EB]"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="l"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#F1F0EB]"
      />

      <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 bg-[#0C0D0F] px-3 py-1.5 font-mono-data text-[10px]">
        <span className="font-semibold text-[#F1F0EB]">
          {person.id} // SUBJECT
        </span>
        <button
          type="button"
          onClick={() => cb?.onRemoveNode(id)}
          title="보드에서 제거"
          className="nodrag p-0.5 text-[#777B82] hover:text-[#E5484D]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex gap-3 p-3">
        <SubjectPortrait
          seed={person.avatarSeed}
          name={person.name}
          isMissing={person.status === 'MISSING'}
          className="h-16 w-14 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#F1F0EB]">{person.name}</p>
          <p className="truncate text-[11px] text-[#A2A6AE]">{person.role}</p>
          <span
            className={`mt-1.5 inline-block border px-1.5 py-0.5 font-mono-data text-[9px] ${
              tagKey === 'SUSPECT'
                ? 'border-[#E5484D]/60 text-[#E5484D]'
                : tagKey === 'WITNESS'
                  ? 'border-[#C5A46D]/60 text-[#C5A46D]'
                  : 'border-[#F1F0EB]/15 text-[#777B82]'
            }`}
          >
            {TAG_TEXT[tagKey] ?? '미분류'}
          </span>
        </div>
      </div>

      <div className="border-t border-[#F1F0EB]/10 bg-[#0C0D0F]/60 px-3 py-1.5 font-mono-data text-[10px] text-[#777B82]">
        ALIBI: {person.keyAlibiTime}
      </div>
    </div>
  );
}
