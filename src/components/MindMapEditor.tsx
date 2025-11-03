import React, { useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
} from 'reactflow';
import { useMindMapStore } from '../store/mindMapStore';
import PieChart from './PieChart';
import 'reactflow/dist/style.css';

export default function MindMapEditor() {
  const { nodes, edges, setEdges, visualizationType } = useMindMapStore();
  const [localNodes, setLocalNodes, onNodesChange] = useNodesState(nodes);
  const [localEdges, setLocalEdges, onEdgesChange] = useEdgesState(edges);

  const onConnect = useCallback(
    (params: Connection | Edge) => {
      const newEdges = addEdge(params, localEdges);
      setLocalEdges(newEdges);
      setEdges(newEdges);
    },
    [localEdges, setLocalEdges, setEdges]
  );

  React.useEffect(() => {
    setLocalNodes(nodes);
    setLocalEdges(edges);
  }, [nodes, edges, setLocalNodes, setLocalEdges]);

  if (visualizationType === 'piechart') {
    return (
      <div className="w-full h-[600px] bg-beige-50 dark:bg-neutral-900 rounded-lg shadow-lg p-4 flex items-center justify-center">
        <PieChart nodes={nodes} />
      </div>
    );
  }

  return (
    <div className="w-full h-[600px]">
      <ReactFlow
        nodes={localNodes}
        edges={localEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        className="bg-beige-50 dark:bg-neutral-900 rounded-lg shadow-lg"
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}