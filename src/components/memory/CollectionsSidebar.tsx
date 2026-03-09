'use client';

import { useMemoryStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { FolderOpen, Plus, Brain, Database } from 'lucide-react';

export default function CollectionsSidebar() {
  const { collections, activeCollection, setActiveCollection, memories } = useMemoryStore();

  const stats = {
    total: memories.length,
    tags: new Set(memories.flatMap(m => m.tags)).size,
    connections: memories.reduce((acc, m) => acc + m.connections.length, 0),
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-zinc-800">
        <h2 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-cyan-400" />
          Collections
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {/* All memories */}
        <button
          onClick={() => setActiveCollection(null)}
          className={cn(
            'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
            !activeCollection ? 'bg-cyan-500/10 text-cyan-400' : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-300'
          )}
        >
          <Database className="w-4 h-4" />
          <span className="text-sm font-medium flex-1">All Memories</span>
          <span className="text-xs text-zinc-600">{memories.length}</span>
        </button>

        <div className="my-2 border-t border-zinc-800/50" />

        {/* Collections */}
        {collections.map((col) => (
          <button
            key={col.id}
            onClick={() => setActiveCollection(activeCollection === col.id ? null : col.id)}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
              activeCollection === col.id ? 'bg-zinc-800/80 text-zinc-200' : 'text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-300'
            )}
          >
            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: col.color }} />
            <span className="text-sm flex-1 truncate">{col.name}</span>
            <span className="text-xs text-zinc-600">{col.memoryIds.length}</span>
          </button>
        ))}

        {/* Create collection placeholder */}
        <button className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-600 hover:text-zinc-400 transition-colors mt-1">
          <Plus className="w-4 h-4" />
          <span className="text-sm">New Collection</span>
        </button>
      </div>

      {/* Stats */}
      <div className="border-t border-zinc-800 px-4 py-3 space-y-1.5">
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <Brain className="w-3 h-3" />
          <span>{stats.total} memories saved</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="w-3 h-3 flex items-center justify-center text-[10px]">#</span>
          <span>{stats.tags} unique tags</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <span className="w-3 h-3 flex items-center justify-center text-[10px]">~</span>
          <span>{stats.connections} connections</span>
        </div>
      </div>
    </div>
  );
}
