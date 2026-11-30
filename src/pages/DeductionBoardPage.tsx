import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
} from 'react';
import { Link, useOutletContext } from 'react-router';
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  useReactFlow,
  type Connection,
  type OnEdgesChange,
  type OnNodesChange,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Grid,
  HelpCircle,
  LayoutGrid,
  Map as MapIcon,
  Maximize,
  Plus,
  Search,
  Square,
  StickyNote,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  EvidenceNode,
  type BoardCallbacks,
} from '../components/board/EvidenceNode';
import { MemoNode } from '../components/board/MemoNode';
import { PersonNode } from '../components/board/PersonNode';
import { RelationEdge } from '../components/board/RelationEdge';
import { EvidenceViewer } from '../components/forensics/EvidenceViewer';
import { audioEngine } from '../lib/audioEngine';
import { useInvestigationStore } from '../store/useInvestigationStore';
import type { DeductionEdge, DeductionNode } from '../types/board';
import type { CasePackage, EdgeRelationType } from '../types/case';
import type {
  CaseProgressState,
  ProgressBreakdown,
} from '../types/investigation';

interface CaseOutletContext {
  casePkg: CasePackage;
  progressState: CaseProgressState;
  breakdown: ProgressBreakdown;
}

const NODE_TYPES = {
  evidence: EvidenceNode,
  person: PersonNode,
  memo: MemoNode,
};

const EDGE_TYPES = {
  relation: RelationEdge,
};

const INVESTIGATION_PROMPTS = [
  { id: 'Q1', text: '22:13 정전의 진짜 원인은 무엇인가?' },
  { id: 'Q2', text: '서지안과 강민준의 알리바이는 사실인가?' },
  { id: 'Q3', text: '한도윤은 어떤 상태로 시설을 벗어났는가?' },
  { id: 'Q4', text: '박소연과 최유진·오현석은 납치에 가담했는가?' },
] as const;

const RELATION_CYCLE: EdgeRelationType[] = [
  'SUPPORTS',
  'CONTRADICTS',
  'TIMELINE_LINK',
];

function DeductionBoardWorkspace() {
  const { casePkg, progressState } = useOutletContext<CaseOutletContext>();
  const { zoomIn, zoomOut, fitView, screenToFlowPosition } = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const isDesktop =
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [paletteOpen, setPaletteOpen] = useState(isDesktop);
  const [promptsOpen, setPromptsOpen] = useState(isDesktop);
  const [showMinimap, setShowMinimap] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [paletteTab, setPaletteTab] = useState<'EVIDENCE' | 'PERSONS'>(
    'EVIDENCE'
  );
  const [paletteQuery, setPaletteQuery] = useState('');
  const [previewEvidenceId, setPreviewEvidenceId] = useState<string | null>(
    null
  );

  const setBoardNodes = useInvestigationStore((s) => s.setBoardNodes);
  const setBoardEdges = useInvestigationStore((s) => s.setBoardEdges);
  const addNodeToBoard = useInvestigationStore((s) => s.addNodeToBoard);
  const toggleBoardPrompt = useInvestigationStore((s) => s.toggleBoardPrompt);
  const unlockForensicDetail = useInvestigationStore(
    (s) => s.unlockForensicDetail
  );

  const nodes = progressState.boardNodes;
  const edges = progressState.boardEdges;

  const placedIds = useMemo(() => new Set(nodes.map((n) => n.id)), [nodes]);

  const handleRemoveNode = useCallback(
    (nodeId: string) => {
      audioEngine.playClick();
      setBoardNodes(
        casePkg.meta.id,
        nodes.filter((n) => n.id !== nodeId)
      );
      setBoardEdges(
        casePkg.meta.id,
        edges.filter((e) => e.source !== nodeId && e.target !== nodeId)
      );
    },
    [casePkg.meta.id, nodes, edges, setBoardNodes, setBoardEdges]
  );

  const handleUpdateMemo = useCallback(
    (
      nodeId: string,
      patch: {
        title?: string;
        text?: string;
        tone?: 'default' | 'crimson' | 'brass';
      }
    ) => {
      setBoardNodes(
        casePkg.meta.id,
        nodes.map((n) => {
          if (n.id !== nodeId || n.data.kind !== 'memo') return n;
          return {
            ...n,
            data: {
              ...n.data,
              ...patch,
            },
          };
        })
      );
    },
    [casePkg.meta.id, nodes, setBoardNodes]
  );

  const handleCycleEdgeRelation = useCallback(
    (edgeId: string) => {
      audioEngine.playClick();
      setBoardEdges(
        casePkg.meta.id,
        edges.map((e) => {
          if (e.id !== edgeId) return e;
          const curr = e.data?.relation ?? 'TIMELINE_LINK';
          const next =
            RELATION_CYCLE[
              (RELATION_CYCLE.indexOf(curr) + 1) % RELATION_CYCLE.length
            ];
          return {
            ...e,
            data: {
              ...e.data,
              relation: next,
            },
          };
        })
      );
    },
    [casePkg.meta.id, edges, setBoardEdges]
  );

  const handleUpdateEdgeNote = useCallback(
    (edgeId: string, note: string) => {
      setBoardEdges(
        casePkg.meta.id,
        edges.map((e) =>
          e.id === edgeId
            ? {
                ...e,
                data: {
                  relation: e.data?.relation ?? 'TIMELINE_LINK',
                  note,
                },
              }
            : e
        )
      );
    },
    [casePkg.meta.id, edges, setBoardEdges]
  );

  const handleDeleteEdge = useCallback(
    (edgeId: string) => {
      audioEngine.playClick();
      setBoardEdges(
        casePkg.meta.id,
        edges.filter((e) => e.id !== edgeId)
      );
    },
    [casePkg.meta.id, edges, setBoardEdges]
  );

  useEffect(() => {
    const callbacks: BoardCallbacks = {
      pinnedEvidenceIds: progressState.pinnedEvidenceIds,
      personTags: progressState.personTags,
      onInspectEvidence: (evidenceId) => {
        audioEngine.playDocOpen();
        setPreviewEvidenceId(evidenceId);
      },
      onRemoveNode: handleRemoveNode,
      onUpdateMemo: handleUpdateMemo,
      onCycleEdgeRelation: handleCycleEdgeRelation,
      onUpdateEdgeNote: handleUpdateEdgeNote,
      onDeleteEdge: handleDeleteEdge,
    };
    (window as unknown as { __case404BoardCb?: BoardCallbacks }).__case404BoardCb =
      callbacks;
  }, [
    progressState.pinnedEvidenceIds,
    progressState.personTags,
    handleRemoveNode,
    handleUpdateMemo,
    handleCycleEdgeRelation,
    handleUpdateEdgeNote,
    handleDeleteEdge,
  ]);

  const onNodesChange: OnNodesChange<DeductionNode> = useCallback(
    (changes) => {
      const next = changes.applyTo(nodes);
      setBoardNodes(casePkg.meta.id, next);
    },
    [casePkg.meta.id, nodes, setBoardNodes]
  );

  const onEdgesChange: OnEdgesChange<DeductionEdge> = useCallback(
    (changes) => {
      const next = changes.applyTo(edges);
      setBoardEdges(casePkg.meta.id, next);
    },
    [casePkg.meta.id, edges, setBoardEdges]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      audioEngine.playClick();
      const newEdge: DeductionEdge = {
        ...connection,
        id: `edge-${connection.source}-${connection.target}-${Date.now()}`,
        type: 'relation',
        data: { relation: 'SUPPORTS', note: '' },
      };
      setBoardEdges(casePkg.meta.id, addEdge(newEdge, edges));
    },
    [casePkg.meta.id, edges, setBoardEdges]
  );

  const handleAddMemo = () => {
    audioEngine.playDocOpen();
    const id = `memo-${Date.now()}`;
    const idx = nodes.length;
    addNodeToBoard(casePkg.meta.id, {
      id,
      type: 'memo',
      position: { x: 240 + (idx % 3) * 60, y: 180 + (idx % 4) * 50 },
      data: {
        kind: 'memo',
        title: `NOTE-${String(nodes.filter((n) => n.type === 'memo').length + 1).padStart(2, '0')}`,
        text: '',
        tone: 'brass',
      },
    });
  };

  const handleAddItem = (
    kind: 'evidence' | 'person',
    itemId: string,
    pos?: { x: number; y: number }
  ) => {
    const nodeId = `${kind}-${itemId}`;
    if (placedIds.has(nodeId)) return;
    audioEngine.playDocOpen();
    const idx = nodes.length;
    const position = pos ?? {
      x: 160 + (idx % 3) * 290,
      y: 100 + Math.floor(idx / 3) * 200,
    };
    addNodeToBoard(
      casePkg.meta.id,
      kind === 'evidence'
        ? {
            id: nodeId,
            type: 'evidence',
            position,
            data: { kind: 'evidence', evidenceId: itemId },
          }
        : {
            id: nodeId,
            type: 'person',
            position,
            data: { kind: 'person', personId: itemId },
          }
    );
  };

  const handleAutoLayout = () => {
    audioEngine.playClick();
    const laidOut = nodes.map((n, idx) => ({
      ...n,
      position: {
        x: 60 + (idx % 4) * 300,
        y: 60 + Math.floor(idx / 4) * 220,
      },
    }));
    setBoardNodes(casePkg.meta.id, laidOut);
    window.setTimeout(
      () =>
        void fitView({
          padding: 0.18,
          duration: prefersReducedMotion ? 0 : 250,
        }),
      30
    );
  };

  useEffect(() => {
    if (!previewEvidenceId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewEvidenceId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewEvidenceId]);

  const handleDragStart = (
    e: DragEvent<HTMLButtonElement>,
    kind: 'evidence' | 'person',
    id: string
  ) => {
    e.dataTransfer.setData(
      'application/case404-node',
      JSON.stringify({ kind, id })
    );
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('application/case404-node');
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as {
        kind: 'evidence' | 'person';
        id: string;
      };
      const flowPos = screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      });
      handleAddItem(parsed.kind, parsed.id, flowPos);
    } catch {
      // Ignore invalid drag payload
    }
  };

  const filteredPaletteEvidences = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    return casePkg.evidences.filter(
      (e) =>
        !q ||
        e.id.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q)
    );
  }, [casePkg.evidences, paletteQuery]);

  const filteredPalettePersons = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    return casePkg.persons.filter(
      (p) =>
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q)
    );
  }, [casePkg.persons, paletteQuery]);

  const previewEvidence = casePkg.evidences.find(
    (e) => e.id === previewEvidenceId
  );

  return (
    <div className="space-y-4">
      {/* 상단 보드 헤더 & 툴바 */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#F1F0EB]/12 pb-3 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono-data text-[11px] tracking-[0.16em] text-[#C5A46D] uppercase">
            05 // INTERACTIVE DEDUCTION WORKSPACE
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight uppercase sm:text-3xl">
            DEDUCTION BOARD
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddMemo}
            className="inline-flex items-center gap-1.5 bg-[#C5A46D] px-3 py-1.5 font-mono-data text-xs font-semibold text-[#0C0D0F] uppercase hover:bg-[#F1F0EB]"
          >
            <StickyNote className="h-3.5 w-3.5" />
            <span>+ 수사 메모 추가</span>
          </button>
          <button
            type="button"
            onClick={handleAutoLayout}
            className="inline-flex items-center gap-1.5 border border-[#F1F0EB]/20 bg-[#181A1E] px-3 py-1.5 font-mono-data text-xs text-[#F1F0EB] uppercase hover:border-[#C5A46D]"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>자동 정렬</span>
          </button>
          <button
            type="button"
            onClick={() => setPromptsOpen((p) => !p)}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-data text-xs uppercase ${
              promptsOpen
                ? 'border-[#C5A46D] bg-[#C5A46D]/15 text-[#C5A46D]'
                : 'border-[#F1F0EB]/20 bg-[#181A1E] text-[#777B82]'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>핵심 질문</span>
          </button>
        </div>
      </div>

      {/* 좁은 화면 PC 권장 안내 */}
      <p className="border border-[#C5A46D]/30 bg-[#181A1E] px-3 py-2 font-mono-data text-[11px] text-[#C5A46D] lg:hidden">
        TIP: 추리 보드는 PC 데스크톱 환경(1280px 이상)에서 가장 쾌적하게 조작할 수 있습니다.
      </p>

      {/* 보드 본체 영역 */}
      <div className="relative flex h-[calc(100vh-210px)] min-h-[540px] max-h-[760px] border border-[#F1F0EB]/15 bg-[#0C0D0F]">
        {/* 좌측 접이식 카드 팔레트 */}
        {paletteOpen ? (
          <aside className="absolute inset-y-0 left-0 z-30 flex w-64 shrink-0 flex-col border-r border-[#F1F0EB]/15 bg-[#181A1E] md:static">
            <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 px-3 py-2.5">
              <span className="font-mono-data text-[10px] font-semibold tracking-wider text-[#C5A46D] uppercase">
                CARD PALETTE
              </span>
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                aria-label="팔레트 접기"
                className="text-[#777B82] hover:text-[#F1F0EB]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b border-[#F1F0EB]/10 p-2.5 space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#777B82]" />
                <input
                  type="search"
                  value={paletteQuery}
                  onChange={(e) => setPaletteQuery(e.target.value)}
                  placeholder="카드 필터..."
                  className="w-full border border-[#F1F0EB]/15 bg-[#0C0D0F] py-1.5 pr-2 pl-8 text-xs text-[#F1F0EB] focus:border-[#C5A46D] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 border border-[#F1F0EB]/12 bg-[#0C0D0F]">
                <button
                  type="button"
                  onClick={() => setPaletteTab('EVIDENCE')}
                  className={`py-1.5 font-mono-data text-[10px] uppercase ${
                    paletteTab === 'EVIDENCE'
                      ? 'bg-[#C5A46D] font-semibold text-[#0C0D0F]'
                      : 'text-[#777B82]'
                  }`}
                >
                  증거 ({casePkg.evidences.length})
                </button>
                <button
                  type="button"
                  onClick={() => setPaletteTab('PERSONS')}
                  className={`py-1.5 font-mono-data text-[10px] uppercase ${
                    paletteTab === 'PERSONS'
                      ? 'bg-[#C5A46D] font-semibold text-[#0C0D0F]'
                      : 'text-[#777B82]'
                  }`}
                >
                  인물 ({casePkg.persons.length})
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
              {paletteTab === 'EVIDENCE'
                ? filteredPaletteEvidences.map((ev) => {
                    const placed = placedIds.has(`evidence-${ev.id}`);
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        draggable={!placed}
                        onDragStart={(e) =>
                          handleDragStart(e, 'evidence', ev.id)
                        }
                        onClick={() => handleAddItem('evidence', ev.id)}
                        disabled={placed}
                        className={`flex w-full items-start justify-between gap-2 border p-2 text-left text-xs transition-colors ${
                          placed
                            ? 'border-[#F1F0EB]/8 bg-[#0C0D0F]/50 text-[#777B82] opacity-55'
                            : 'border-[#F1F0EB]/15 bg-[#0C0D0F] text-[#F1F0EB] hover:border-[#C5A46D]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="font-mono-data text-[10px] text-[#C5A46D]">
                            {ev.id}
                          </span>
                          <p className="truncate text-[11px] font-medium">
                            {ev.title}
                          </p>
                        </div>
                        {!placed && (
                          <Plus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C5A46D]" />
                        )}
                      </button>
                    );
                  })
                : filteredPalettePersons.map((p) => {
                    const placed = placedIds.has(`person-${p.id}`);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        draggable={!placed}
                        onDragStart={(e) => handleDragStart(e, 'person', p.id)}
                        onClick={() => handleAddItem('person', p.id)}
                        disabled={placed}
                        className={`flex w-full items-start justify-between gap-2 border p-2 text-left text-xs transition-colors ${
                          placed
                            ? 'border-[#F1F0EB]/8 bg-[#0C0D0F]/50 text-[#777B82] opacity-55'
                            : 'border-[#F1F0EB]/15 bg-[#0C0D0F] text-[#F1F0EB] hover:border-[#C5A46D]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="font-mono-data text-[10px] text-[#F1F0EB]">
                            {p.id} · {p.name}
                          </span>
                          <p className="truncate text-[11px] text-[#777B82]">
                            {p.role}
                          </p>
                        </div>
                        {!placed && (
                          <Plus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C5A46D]" />
                        )}
                      </button>
                    );
                  })}
            </div>
          </aside>
        ) : (
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="팔레트 열기"
            className="absolute top-3 left-3 z-20 flex items-center gap-1 border border-[#F1F0EB]/20 bg-[#181A1E] px-2.5 py-1.5 font-mono-data text-[10px] text-[#C5A46D] uppercase hover:border-[#C5A46D]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
            <span>CARDS</span>
          </button>
        )}

        {/* 중앙 React Flow 캔버스 */}
        <div
          ref={wrapperRef}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
          }}
          onDrop={handleDrop}
          className="relative flex-1"
        >
          <ReactFlow<DeductionNode, DeductionEdge>
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            edgeTypes={EDGE_TYPES}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            connectionMode={ConnectionMode.Loose}
            snapToGrid={snapToGrid}
            snapGrid={[20, 20]}
            deleteKeyCode={['Backspace', 'Delete']}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            proOptions={{ hideAttribution: true }}
            className="bg-[#0C0D0F]"
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={24}
              size={1}
              color="rgba(241, 240, 235, 0.14)"
            />
            {showMinimap && (
              <MiniMap
                nodeColor={(n) =>
                  n.type === 'person'
                    ? '#F1F0EB'
                    : n.type === 'memo'
                      ? '#E5484D'
                      : '#C5A46D'
                }
                maskColor="rgba(12, 13, 15, 0.72)"
                className="!border !border-[#F1F0EB]/20 !bg-[#181A1E]"
              />
            )}
          </ReactFlow>

          {/* 하단 좌측 커스텀 캔버스 컨트롤 */}
          <div className="absolute bottom-3 left-3 z-20 flex items-center gap-1 border border-[#F1F0EB]/15 bg-[#181A1E] p-1">
            <button
              type="button"
              onClick={() =>
                void zoomIn({ duration: prefersReducedMotion ? 0 : 150 })
              }
              title="확대"
              aria-label="보드 확대"
              className="p-1.5 text-[#F1F0EB] hover:text-[#C5A46D]"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                void zoomOut({ duration: prefersReducedMotion ? 0 : 150 })
              }
              title="축소"
              aria-label="보드 축소"
              className="p-1.5 text-[#F1F0EB] hover:text-[#C5A46D]"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                void fitView({
                  padding: 0.18,
                  duration: prefersReducedMotion ? 0 : 200,
                })
              }
              title="전체 맞추기"
              aria-label="보드 전체 맞춤"
              className="p-1.5 text-[#F1F0EB] hover:text-[#C5A46D]"
            >
              <Maximize className="h-4 w-4" />
            </button>
            <span className="h-4 w-px bg-[#F1F0EB]/15" />
            <button
              type="button"
              onClick={() => setSnapToGrid((p) => !p)}
              title="그리드 스냅 토글"
              className={`p-1.5 ${snapToGrid ? 'text-[#C5A46D]' : 'text-[#777B82]'}`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowMinimap((p) => !p)}
              title="미니맵 토글"
              className={`p-1.5 ${showMinimap ? 'text-[#C5A46D]' : 'text-[#777B82]'}`}
            >
              <MapIcon className="h-4 w-4" />
            </button>
          </div>

          {/* 우측 상단 수사 가이드 질문 패널 */}
          {promptsOpen && (
            <div className="absolute top-3 right-3 z-20 w-72 border border-[#F1F0EB]/20 bg-[#181A1E]/95 p-3.5">
              <div className="flex items-center justify-between border-b border-[#F1F0EB]/10 pb-2">
                <span className="font-mono-data text-[10px] font-semibold tracking-wider text-[#C5A46D] uppercase">
                  CORE PROMPTS (정리 체크)
                </span>
                <button
                  type="button"
                  onClick={() => setPromptsOpen(false)}
                  className="text-[#777B82] hover:text-[#F1F0EB]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <ul className="mt-2.5 space-y-2">
                {INVESTIGATION_PROMPTS.map((q) => {
                  const checked = progressState.checkedPromptIds.includes(q.id);
                  return (
                    <li key={q.id}>
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playClick();
                          toggleBoardPrompt(casePkg.meta.id, q.id);
                        }}
                        className="flex w-full items-start gap-2 text-left text-xs"
                      >
                        {checked ? (
                          <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C5A46D]" />
                        ) : (
                          <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#777B82]" />
                        )}
                        <span
                          className={
                            checked
                              ? 'text-[#777B82] line-through'
                              : 'text-[#F1F0EB]'
                          }
                        >
                          {q.text}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 border-t border-[#F1F0EB]/10 pt-2 font-mono-data text-[10px] text-[#777B82]">
                선 연결: 카드 테두리 점을 드래그 · 배지 클릭 시 [근거/모순/인과] 전환
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 보드 내 증거 빠른 미리보기 모달 */}
      {previewEvidence && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="board-preview-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0D0F]/85 p-4"
        >
          <div className="max-h-[88vh] w-full max-w-3xl overflow-y-auto border border-[#C5A46D]/60 bg-[#181A1E] p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#F1F0EB]/10 pb-3">
              <div>
                <span className="font-mono-data text-xs text-[#C5A46D]">
                  {previewEvidence.id} // QUICK INSPECT
                </span>
                <h2
                  id="board-preview-modal-title"
                  className="mt-1 text-lg font-bold text-[#F1F0EB]"
                >
                  {previewEvidence.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewEvidenceId(null)}
                className="border border-[#F1F0EB]/20 p-1.5 text-[#777B82] hover:text-[#F1F0EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <EvidenceViewer
              evidence={previewEvidence}
              unlockedForensicIds={progressState.unlockedForensicIds}
              onUnlockForensic={(id) =>
                unlockForensicDetail(casePkg.meta.id, id)
              }
            />

            <div className="mt-5 flex justify-end gap-3 border-t border-[#F1F0EB]/10 pt-4">
              <Link
                to={`/case/${casePkg.meta.id}/evidence?id=${previewEvidence.id}`}
                className="bg-[#F1F0EB] px-4 py-2 font-mono-data text-xs font-semibold text-[#0C0D0F] uppercase hover:bg-[#C5A46D]"
              >
                [ 증거 보관소에서 열기 ]
              </Link>
              <button
                type="button"
                onClick={() => setPreviewEvidenceId(null)}
                className="border border-[#F1F0EB]/20 px-4 py-2 font-mono-data text-xs text-[#F1F0EB] uppercase"
              >
                [ 닫기 ]
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DeductionBoardPage() {
  return (
    <ReactFlowProvider>
      <DeductionBoardWorkspace />
    </ReactFlowProvider>
  );
}
