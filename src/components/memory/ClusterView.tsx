'use client';

import { useState } from 'react';
import { useMemoryStore } from '@/lib/store';
import { getCategoryColor, truncateText } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronRight, Layers } from 'lucide-react';

const clusterColors = [
  '#06b6d4', '#8b5cf6', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899',
];

export default function ClusterView() {
  const { clusters, memories, selectMemory } = useMemoryStore();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (clusters.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
        <Layers className="w-12 h-12 mb-3 text-zinc-600" />
        <p className="text-lg font-medium">No clusters generated</p>
      </div>
    );
  }

  const memMap = Object.fromEntries(memories.map(m => [m.id, m]));

  return (
    <div className="space-y-4">
      {/* Bubble overview */}
      <div className="flex flex-wrap gap-3 mb-6">
        {clusters.map((cluster, i) => (
          <button
            key={cluster.id}
            onClick={() => toggle(cluster.id)}
            className="group relative"
          >
            <div
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all"
              style={{
                borderColor: clusterColors[i % clusterColors.length] + '40',
                backgroundColor: clusterColors[i % clusterColors.length] + '10',
              }}
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: clusterColors[i % clusterColors.length] }}
              />
              <span className="text-sm font-medium text-zinc-200">{cluster.label}</span>
              <span className="text-xs text-zinc-500 ml-1">({cluster.memoryIds.length})</span>
            </div>
          </button>
        ))}
      </div>

      {/* Cluster details */}
      <div className="space-y-3">
        {clusters.map((cluster, i) => {
          const isExpanded = expanded.has(cluster.id);
          const clusterMemories = cluster.memoryIds.map(id => memMap[id]).filter(Boolean);
          const color = clusterColors[i % clusterColors.length];

          return (
            <div key={cluster.id} className="bg-zinc-800/40 border border-zinc-700/50 rounded-xl overflow-hidden">
              <button
                onClick={() => toggle(cluster.id)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-800/60 transition-colors"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-zinc-400" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-zinc-400" />
                )}
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-sm font-semibold text-zinc-100 flex-1 text-left">{cluster.label}</span>
                <span className="text-xs text-zinc-500">
                  {cluster.memoryIds.length} memor{cluster.memoryIds.length === 1 ? 'y' : 'ies'}
                </span>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {clusterMemories.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => selectMemory(m)}
                          className="flex items-start gap-2 p-2.5 rounded-lg hover:bg-zinc-700/40 transition-colors text-left"
                        >
                          <div
                            className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                            style={{ backgroundColor: getCategoryColor(m.category) }}
                          />
                          <div className="min-w-0">
                            <div className="text-sm text-zinc-200 leading-tight">{m.title}</div>
                            <div className="text-xs text-zinc-500 mt-0.5">{truncateText(m.content, 60)}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
