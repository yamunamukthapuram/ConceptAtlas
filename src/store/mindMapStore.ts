import { create } from 'zustand';
import { Node, Edge, VisualizationType } from '../types';
import { generateVisualization } from '../lib/mistral';
import * as d3 from 'd3';

interface MindMapState {
  nodes: Node[];
  edges: Edge[];
  visualizationType: VisualizationType;
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  setVisualizationType: (type: VisualizationType) => void;
  generateFromTopic: (topic: string) => Promise<void>;
}

const NODE_WIDTH = 180; // Actual node width in pixels
const NODE_HEIGHT = 50; // Actual node height in pixels
const SIBLING_GAP = 8; // Small gap between sibling nodes (approx 2mm)

const calculateHierarchicalLayout = (nodes: any[]) => {
  const rootNodes = nodes.filter(node => node.parentId === null);
  if (rootNodes.length > 1) {
    const artificialRoot = {
      id: 'root',
      label: 'Root',
      parentId: null,
      level: 0
    };
    
    nodes.forEach(node => {
      if (node.parentId === null && node.id !== 'root') {
        node.parentId = 'root';
        node.level += 1;
      }
    });
    
    nodes.unshift(artificialRoot);
  }

  const treeData = d3.stratify()
    .id((d: any) => d.id)
    .parentId((d: any) => d.parentId)(nodes);

  const layout = d3.tree()
    .nodeSize([NODE_WIDTH + SIBLING_GAP, NODE_HEIGHT * 2]) // Set node dimensions
    .separation((a, b) => {
      // Only apply spacing to sibling nodes (same parent)
      return a.parent === b.parent ? (NODE_WIDTH + SIBLING_GAP)/NODE_WIDTH : 1;
    });

  const coordinates = layout(treeData);

  return coordinates.descendants().map(node => ({
    id: node.id,
    type: node.data.parentId ? 'default' : 'input',
    data: { label: node.data.label },
    position: { 
      x: node.x + 400,
      y: node.y + 100 
    },
  }));
};

const calculateFlowchartLayout = (nodes: any[]) => {
  const rootNodes = nodes.filter(node => node.parentId === null);
  if (rootNodes.length > 1) {
    const artificialRoot = {
      id: 'root',
      label: 'Start',
      type: 'start',
      parentId: null
    };
    
    nodes.forEach(node => {
      if (node.parentId === null && node.id !== 'root') {
        node.parentId = 'root';
      }
    });
    
    nodes.unshift(artificialRoot);
  }

  const treeData = d3.stratify()
    .id((d: any) => d.id)
    .parentId((d: any) => d.parentId)(nodes);

  const layout = d3.tree()
    .nodeSize([NODE_WIDTH + SIBLING_GAP, NODE_HEIGHT * 1.5])
    .separation((a, b) => {
      return a.parent === b.parent ? (NODE_WIDTH + SIBLING_GAP)/NODE_WIDTH : 1;
    });

  const coordinates = layout(treeData);

  return coordinates.descendants().map(node => ({
    id: node.id,
    type: node.data.type || 'default',
    data: { label: node.data.label },
    position: { 
      x: node.x + 400,
      y: node.y + 50 
    },
  }));
};

export const useMindMapStore = create<MindMapState>((set, get) => ({
  nodes: [],
  edges: [],
  visualizationType: 'mindmap',
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  setVisualizationType: (type) => set({ visualizationType: type }),
  generateFromTopic: async (topic) => {
    try {
      const { visualizationType } = get();
      const data = await generateVisualization(topic, visualizationType);
      
      if (!data) {
        console.error('Failed to generate visualization data');
        return;
      }

      let nodes: Node[] = [];
      let edges: Edge[] = [];

      if (visualizationType === 'mindmap') {
        nodes = calculateHierarchicalLayout(data);
      } else if (visualizationType === 'flowchart') {
        nodes = calculateFlowchartLayout(data);
      } else if (visualizationType === 'piechart') {
        // For pie chart, we'll handle the rendering differently in the component
        nodes = data.map((segment: any) => ({
          id: segment.id,
          type: 'default',
          data: { 
            label: segment.label,
            value: segment.value,
            color: segment.color 
          },
          position: { x: 0, y: 0 }, // Position doesn't matter for pie chart
        }));
      }

      // Generate edges for mind map and flowchart
      if (visualizationType !== 'piechart') {
        data.forEach((node: any) => {
          if (node.parentId) {
            edges.push({
              id: `${node.parentId}-${node.id}`,
              source: node.parentId,
              target: node.id,
            });
          }
        });
      }

      set({ nodes, edges });
    } catch (error) {
      console.error('Failed to generate visualization:', error);
    }
  },
  
}));
