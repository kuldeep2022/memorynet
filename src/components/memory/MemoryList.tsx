'use client';

import { useMemoryStore } from '@/lib/store';
import { Memory } from '@/lib/types';
import { getCategoryColor, getRelativeTime } from '@/lib/utils';
import { motion } from 'framer-motion';
import { FileText, GraduationCap, Code2, Play, Twitter, StickyNote, Bookmark } from 'lucide-react';
import { MemoryCategory } from '@/lib/types';

const iconMap: Record<MemoryCategory, React.ElementType> = {
  article: FileText,
  research: GraduationCap,
  code: Code2,
  video: Play,
  tweet: Twitter,
  note: StickyNote,
  bookmark: Bookmark,
};

function MemoryRow({ memory, index, score }: { memory: Memory; index: number; score?: number }) {
  const { selectMemory } = useMemoryStore();
  const Icon = iconMap[memory.category];
  const color = getCategoryColor(memory.category);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: index * 0.02 }}
      onClick={() => selectMemory(memory)}
      className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-800/60 cursor-pointer transition-colors rounded-lg group"
    >
      <div className="p-1.5 rounded-lg shrink-0" style={{ backgroundColor: color + '20' }}>
        <Icon className="w-4 h-4" style={{ color }} />
      </div>

      <div className="flex-1 min-w-0">
        <span className="text-sm text-zinc-200 group-hover:text-white transition-colors truncate block">
          {memory.title}
        </span>
      </div>

      <span className="text-xs text-zinc-500 shrink-0 hidden sm:block">{memory.source}</span>

      <div className="flex gap-1 shrink-0 hidden md:flex">
        {memory.tags.slice(0, 2).map((tag) => (
          <span key={tag} className="px-1.5 py-0.5 rounded bg-zinc-700/50 text-[10px] text-zinc-400">
            {tag}
          </span>
        ))}
      </div>

      <span className="text-xs text-zinc-600 shrink-0 w-24 text-right hidden lg:block">
        {getRelativeTime(memory.createdAt)}
      </span>

      {score !== undefined && (
        <span className="text-xs text-cyan-400 font-mono shrink-0 w-12 text-right">
          {Math.round(score * 100)}%
        </span>
      )}
    </motion.div>
  );
}

export default function MemoryList() {
  const { getFilteredMemories, searchQuery, searchResults } = useMemoryStore();
  const memories = getFilteredMemories();

  const scoreMap = searchQuery
    ? Object.fromEntries(searchResults.map((r) => [r.memory.id, r.score]))
    : {};

  if (memories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
        <FileText className="w-12 h-12 mb-3 text-zinc-600" />
        <p className="text-lg font-medium">No memories found</p>
        <p className="text-sm mt-1">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-3 px-4 py-2 text-xs text-zinc-500 border-b border-zinc-800">
        <div className="w-8" />
        <div className="flex-1">Title</div>
        <div className="w-24 hidden sm:block">Source</div>
        <div className="w-32 hidden md:block">Tags</div>
        <div className="w-24 text-right hidden lg:block">Date</div>
        {searchQuery && <div className="w-12 text-right">Score</div>}
      </div>
      {memories.map((memory, i) => (
        <MemoryRow
          key={memory.id}
          memory={memory}
          index={i}
          score={scoreMap[memory.id]}
        />
      ))}
    </div>
  );
}
