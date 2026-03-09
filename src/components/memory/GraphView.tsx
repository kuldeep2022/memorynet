'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useMemoryStore } from '@/lib/store';
import { Memory, MemoryCategory } from '@/lib/types';
import { getCategoryColor } from '@/lib/utils';

interface GraphNode {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  memory: Memory;
  color: string;
}

interface GraphEdge {
  source: string;
  target: string;
}

export default function GraphView() {
  const { getFilteredMemories, selectMemory, memories: allMemories } = useMemoryStore();
  const memories = getFilteredMemories();
  const svgRef = useRef<SVGSVGElement>(null);
  const animRef = useRef<number>(0);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 900, height: 600 });
  const [dragNode, setDragNode] = useState<string | null>(null);
  const nodesRef = useRef<GraphNode[]>([]);

  // Init graph
  useEffect(() => {
    const memSet = new Set(memories.map(m => m.id));
    const w = dimensions.width;
    const h = dimensions.height;
    const cx = w / 2;
    const cy = h / 2;

    const newNodes: GraphNode[] = memories.map((m, i) => {
      const angle = (i / memories.length) * Math.PI * 2;
      const r = Math.min(w, h) * 0.3;
      const connectionCount = m.connections.filter(c => memSet.has(c)).length;
      return {
        id: m.id,
        x: cx + Math.cos(angle) * r + (Math.random() - 0.5) * 60,
        y: cy + Math.sin(angle) * r + (Math.random() - 0.5) * 60,
        vx: 0,
        vy: 0,
        radius: Math.max(8, Math.min(20, 8 + connectionCount * 3)),
        memory: m,
        color: getCategoryColor(m.category),
      };
    });

    const newEdges: GraphEdge[] = [];
    for (const m of memories) {
      for (const cId of m.connections) {
        if (memSet.has(cId) && m.id < cId) {
          newEdges.push({ source: m.id, target: cId });
        }
      }
    }

    nodesRef.current = newNodes;
    setNodes(newNodes);
    setEdges(newEdges);
  }, [memories, dimensions]);

  // Force simulation
  useEffect(() => {
    let running = true;

    const tick = () => {
      if (!running) return;
      const ns = nodesRef.current;
      if (ns.length === 0) { animRef.current = requestAnimationFrame(tick); return; }

      const w = dimensions.width;
      const h = dimensions.height;
      const edgeSet = edges;

      // Repulsion
      for (let i = 0; i < ns.length; i++) {
        for (let j = i + 1; j < ns.length; j++) {
          const dx = ns[j].x - ns[i].x;
          const dy = ns[j].y - ns[i].y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = 3000 / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          ns[i].vx -= fx;
          ns[i].vy -= fy;
          ns[j].vx += fx;
          ns[j].vy += fy;
        }
      }

      // Attraction (edges)
      const nodeMap = Object.fromEntries(ns.map(n => [n.id, n]));
      for (const edge of edgeSet) {
        const s = nodeMap[edge.source];
        const t = nodeMap[edge.target];
        if (!s || !t) continue;
        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (dist - 120) * 0.005;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        s.vx += fx;
        s.vy += fy;
        t.vx -= fx;
        t.vy -= fy;
      }

      // Center gravity
      const cx = w / 2;
      const cy = h / 2;
      for (const n of ns) {
        n.vx += (cx - n.x) * 0.001;
        n.vy += (cy - n.y) * 0.001;
      }

      // Apply velocity with damping
      for (const n of ns) {
        if (n.id === dragNode) continue;
        n.vx *= 0.85;
        n.vy *= 0.85;
        n.x += n.vx;
        n.y += n.vy;
        // Bounds
        n.x = Math.max(n.radius + 10, Math.min(w - n.radius - 10, n.x));
        n.y = Math.max(n.radius + 10, Math.min(h - n.radius - 10, n.y));
      }

      setNodes([...ns]);
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => { running = false; cancelAnimationFrame(animRef.current); };
  }, [edges, dimensions, dragNode]);

  // Resize
  useEffect(() => {
    const handleResize = () => {
      if (svgRef.current?.parentElement) {
        const rect = svgRef.current.parentElement.getBoundingClientRect();
        setDimensions({ width: rect.width, height: Math.max(500, rect.height) });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragNode || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const node = nodesRef.current.find(n => n.id === dragNode);
    if (node) {
      node.x = x;
      node.y = y;
      node.vx = 0;
      node.vy = 0;
    }
  }, [dragNode]);

  const handleMouseUp = useCallback(() => {
    setDragNode(null);
  }, []);

  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));
  const hoveredConnections = hoveredNode
    ? new Set(edges.filter(e => e.source === hoveredNode || e.target === hoveredNode).flatMap(e => [e.source, e.target]))
    : null;

  // Build category legend
  const categoriesInView = Array.from(new Set(memories.map(m => m.category)));

  return (
    <div className="relative w-full h-full min-h-[500px]">
      <svg
        ref={svgRef}
        width={dimensions.width}
        height={dimensions.height}
        className="w-full h-full"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <defs>
          {nodes.map(n => (
            <radialGradient key={`grad-${n.id}`} id={`grad-${n.id}`}>
              <stop offset="0%" stopColor={n.color} stopOpacity="0.8" />
              <stop offset="100%" stopColor={n.color} stopOpacity="0.3" />
            </radialGradient>
          ))}
        </defs>

        {/* Edges */}
        {edges.map((edge, i) => {
          const s = nodeMap[edge.source];
          const t = nodeMap[edge.target];
          if (!s || !t) return null;
          const isHighlighted = hoveredConnections && hoveredConnections.has(edge.source) && hoveredConnections.has(edge.target);
          const isHoveredEdge = hoveredNode && (edge.source === hoveredNode || edge.target === hoveredNode);
          return (
            <line
              key={i}
              x1={s.x}
              y1={s.y}
              x2={t.x}
              y2={t.y}
              stroke={isHoveredEdge ? '#22d3ee' : '#3f3f46'}
              strokeWidth={isHoveredEdge ? 2 : 1}
              strokeOpacity={hoveredNode ? (isHighlighted ? 0.8 : 0.1) : 0.4}
              style={{ transition: 'stroke-opacity 0.2s, stroke 0.2s' }}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const isHovered = hoveredNode === node.id;
          const isConnected = hoveredConnections?.has(node.id);
          const dimmed = hoveredNode && !isHovered && !isConnected;
          return (
            <g
              key={node.id}
              style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
              opacity={dimmed ? 0.2 : 1}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              onMouseDown={(e) => { e.preventDefault(); setDragNode(node.id); }}
              onClick={() => selectMemory(node.memory)}
            >
              {/* Glow */}
              {isHovered && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.radius + 8}
                  fill={node.color}
                  opacity={0.15}
                />
              )}
              {/* Node circle */}
              <circle
                cx={node.x}
                cy={node.y}
                r={node.radius}
                fill={`url(#grad-${node.id})`}
                stroke={isHovered ? '#fff' : node.color}
                strokeWidth={isHovered ? 2 : 1}
                strokeOpacity={isHovered ? 1 : 0.5}
              />
              {/* Label */}
              {(isHovered || node.radius > 12) && (
                <text
                  x={node.x}
                  y={node.y + node.radius + 14}
                  textAnchor="middle"
                  fill={isHovered ? '#fff' : '#a1a1aa'}
                  fontSize={isHovered ? 12 : 10}
                  fontWeight={isHovered ? 600 : 400}
                  style={{ pointerEvents: 'none' }}
                >
                  {node.memory.title.length > 30 ? node.memory.title.slice(0, 28) + '...' : node.memory.title}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-zinc-900/90 border border-zinc-700 rounded-lg px-3 py-2 flex flex-wrap gap-3">
        {categoriesInView.map(cat => (
          <div key={cat} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor(cat) }} />
            <span className="text-xs text-zinc-400 capitalize">{cat}</span>
          </div>
        ))}
      </div>

      {/* Instructions */}
      <div className="absolute top-4 right-4 text-xs text-zinc-500 bg-zinc-900/80 px-3 py-1.5 rounded-lg">
        Drag nodes &middot; Hover to explore &middot; Click to view
      </div>
    </div>
  );
}
