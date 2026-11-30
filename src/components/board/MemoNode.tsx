import { Handle, Position, type NodeProps } from '@xyflow/react';
import { X } from 'lucide-react';
import type { DeductionNode } from '../../types/board';
import type { BoardCallbacks } from './EvidenceNode';

export function MemoNode({ id, data, selected }: NodeProps<DeductionNode>) {
  if (data.kind !== 'memo') return null;
  const cb = (window as unknown as { __case404BoardCb?: BoardCallbacks })
    .__case404BoardCb;

  const borderTone =
    data.tone === 'crimson'
      ? 'border-[#E5484D]'
      : data.tone === 'brass'
        ? 'border-[#C5A46D]'
        : selected
          ? 'border-[#F1F0EB]/60'
          : 'border-[#F1F0EB]/25';

  const headerTone =
    data.tone === 'crimson'
      ? 'text-[#E5484D]'
      : data.tone === 'brass'
        ? 'text-[#C5A46D]'
        : 'text-[#A2A6AE]';

  return (
    <div className={`relative w-64 border bg-[#14161A] ${borderTone}`}>
      <Handle
        type="source"
        position={Position.Top}
        id="t"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#777B82]"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="r"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#777B82]"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="b"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#777B82]"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="l"
        className="!h-2.5 !w-2.5 !rounded-none !border !border-[#0C0D0F] !bg-[#777B82]"
      />

      <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 bg-[#0C0D0F] px-3 py-1.5">
        <input
          type="text"
          value={data.title}
          onChange={(e) => cb?.onUpdateMemo(id, { title: e.target.value })}
          placeholder="가설 메모 제목"
          className={`nodrag nowheel w-32 bg-transparent font-mono-data text-[10px] font-semibold tracking-wider uppercase focus:outline-none ${headerTone}`}
        />
        <div className="nodrag flex items-center gap-1.5">
          {(['default', 'brass', 'crimson'] as const).map((tone) => (
            <button
              key={tone}
              type="button"
              onClick={() => cb?.onUpdateMemo(id, { tone })}
              aria-label={`메모 색상 ${tone}`}
              className={`h-2.5 w-2.5 border ${
                tone === 'crimson'
                  ? 'border-[#E5484D] bg-[#E5484D]'
                  : tone === 'brass'
                    ? 'border-[#C5A46D] bg-[#C5A46D]'
                    : 'border-[#777B82] bg-[#777B82]'
              } ${data.tone === tone ? 'ring-1 ring-[#F1F0EB]' : 'opacity-50'}`}
            />
          ))}
          <button
            type="button"
            onClick={() => cb?.onRemoveNode(id)}
            title="메모 삭제"
            className="ml-1 text-[#777B82] hover:text-[#E5484D]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="p-2.5">
        <textarea
          value={data.text}
          maxLength={500}
          rows={4}
          onChange={(e) => cb?.onUpdateMemo(id, { text: e.target.value })}
          placeholder="여기에 추리 메모를 작성하세요..."
          className="nodrag nowheel w-full resize-none bg-[#0C0D0F] p-2 text-xs leading-relaxed text-[#F1F0EB] placeholder:text-[#777B82]/60 focus:outline-none"
        />
      </div>
    </div>
  );
}
