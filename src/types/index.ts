export interface Node {
  id: string;
  type: 'input' | 'default';
  position: { x: number; y: number };
  data: { label: string; value?: number; color?: string };
}

export interface Edge {
  id: string;
  source: string;
  target: string;
}

export type VisualizationType = 'mindmap' | 'flowchart' | 'piechart';

export interface ChartData {
  nodes: Node[];
  edges: Edge[];
  type: VisualizationType;
}