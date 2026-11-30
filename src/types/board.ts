import type { Edge, Node } from '@xyflow/react';
import type { EdgeRelationType } from './case';

export type DeductionNodeData =
  | {
      kind: 'evidence';
      evidenceId: string;
    }
  | {
      kind: 'person';
      personId: string;
    }
  | {
      kind: 'memo';
      title: string;
      text: string;
      tone: 'default' | 'crimson' | 'brass';
    };

export type DeductionNode = Node<DeductionNodeData, 'evidence' | 'person' | 'memo'>;

export interface DeductionEdgeData extends Record<string, unknown> {
  relation: EdgeRelationType;
  note?: string;
}

export type DeductionEdge = Edge<DeductionEdgeData, 'relation'>;
