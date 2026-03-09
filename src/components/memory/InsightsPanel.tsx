'use client';

import { useMemoryStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, TrendingUp, Link2, Lightbulb, BarChart3 } from 'lucide-react';
import { InsightCard } from '@/lib/types';

const typeIcons: Record<InsightCard['type'], React.ElementType> = {
  connection: Link2,
  summary: BarChart3,
  trend: TrendingUp,
  recommendation: Lightbulb,
};

const typeColors: Record<InsightCard['type'], string> = {
  connection: '#06b6d4',
  summary: '#8b5cf6',
  trend: '#22c55e',
  recommendation: '#f59e0b',
};

export default function InsightsPanel() {
  const { showInsights, toggleInsights, insights, memories, selectMemory } = useMemoryStore();
  const memMap = Object.fromEntries(memories.map(m => [m.id, m]));

  // Category distribution for simple bar chart
  const catCounts: Record<string, number> = {};
  for (const m of memories) {
    catCounts[m.category] = (catCounts[m.category] || 0) + 1;
  }
  const maxCount = Math.max(...Object.values(catCounts), 1);

  return (
    <AnimatePresence>
      {showInsights && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="fixed right-4 top-20 bottom-4 w-80 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl z-30 flex flex-col overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-zinc-200">AI Insights</h3>
            </div>
            <button onClick={toggleInsights} className="p-1 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {/* Topic Distribution */}
            <div className="bg-zinc-800/50 rounded-lg p-3 border border-zinc-700/50">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3">Topic Distribution</h4>
              <div className="space-y-2">
                {Object.entries(catCounts).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
                  <div key={cat} className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500 w-16 capitalize truncate">{cat}</span>
                    <div className="flex-1 h-2 bg-zinc-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(count / maxCount) * 100}%`,
                          backgroundColor: '#06b6d4',
                        }}
                      />
                    </div>
                    <span className="text-xs text-zinc-500 w-6 text-right">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Insight cards */}
            {insights.map((insight) => {
              const Icon = typeIcons[insight.type];
              const color = typeColors[insight.type];
              return (
                <div key={insight.id} className="bg-zinc-800/50 rounded-lg p-3 border border-zinc-700/50">
                  <div className="flex items-start gap-2 mb-2">
                    <div className="p-1 rounded" style={{ backgroundColor: color + '20' }}>
                      <Icon className="w-3.5 h-3.5" style={{ color }} />
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-zinc-200">{insight.title}</h4>
                      <span className="text-[10px] capitalize text-zinc-500">{insight.type}</span>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{insight.content}</p>
                  {insight.relatedMemories.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {insight.relatedMemories.slice(0, 3).map(id => {
                        const m = memMap[id];
                        if (!m) return null;
                        return (
                          <button
                            key={id}
                            onClick={() => selectMemory(m)}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-700/50 text-cyan-400 hover:text-cyan-300 transition-colors truncate max-w-[120px]"
                          >
                            {m.title}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
