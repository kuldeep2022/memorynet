'use client';

import { useMemoryStore } from '@/lib/store';
import { Memory } from '@/lib/types';
import { cn, getCategoryColor, truncateText, getRelativeTime } from '@/lib/utils';
import { motion } from 'framer-motion';
import { FileText, GraduationCap, Code2, Play, Twitter, StickyNote, Bookmark, Link2 } from 'lucide-react';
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

function MemoryCard({ memory, index }: { memory: Memory; index: number }) {
  const { selectMemory } = useMemoryStore();
  const Icon = iconMap[memory.category];
  const color = getCategoryColor(memory.category);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
      onClick={() => selectMemory(memory)}
      className="group relative bg-zinc-800/60 border border-zinc-700/50 rounded-xl overflow-hidden cursor-pointer hover:border-zinc-600 hover:bg-zinc-800/80 transition-all duration-200 hover:shadow-lg hover:shadow-black/20"
    >
      {/* Color bar */}
      <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl" style={{ backgroundColor: color }} />

      <div className="p-4 pl-5">
        {/* Header */}
        <div className="flex items-start gap-2.5 mb-2">
          <div className="p-1.5 rounded-lg shrink-0" style={{ backgroundColor: color + '20' }}>
            <Icon className="w-4 h-4" style={{ color }} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-zinc-100 leading-tight group-hover:text-white transition-colors line-clamp-2">
              {memory.title}
            </h3>
            {memory.url && (
              <div className="flex items-center gap-1 mt-0.5">
                <Link2 className="w-3 h-3 text-zinc-500" />
                <span className="text-xs text-zinc-500 truncate">{memory.source}</span>
              </div>
            )}
          </div>
        </div>

        {/* Content snippet */}
        <p className="text-xs text-zinc-400 leading-relaxed mb-3 line-clamp-3">
          {truncateText(memory.content, 150)}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {memory.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="px-2 py-0.5 rounded-md bg-zinc-700/50 text-xs text-zinc-400">
              {tag}
            </span>
          ))}
          {memory.tags.length > 4 && (
            <span className="px-2 py-0.5 rounded-md text-xs text-zinc-500">
              +{memory.tags.length - 4}
            </span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span>{getRelativeTime(memory.createdAt)}</span>
          {memory.connections.length > 0 && (
            <span className="text-cyan-500/70">{memory.connections.length} connections</span>
          )}
        </div>
      </div>

      {/* Hover: highlights preview */}
      {memory.highlights.length > 0 && (
        <div className="absolute inset-0 bg-zinc-900/95 opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-4 pl-5 flex flex-col justify-center pointer-events-none">
          <div className="text-xs text-cyan-400 font-medium mb-2">Key Highlights</div>
          {memory.highlights.slice(0, 2).map((h, i) => (
            <p key={i} className="text-xs text-zinc-300 mb-1.5 leading-relaxed border-l-2 border-cyan-500/30 pl-2">
              {truncateText(h, 100)}
            </p>
          ))}
        </div>
      )}
    </motion.div>
  );
}

export default function MemoryGrid() {
  const { getFilteredMemories } = useMemoryStore();
  const memories = getFilteredMemories();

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
    <div className={cn('grid gap-4', 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3')}>
      {memories.map((memory, i) => (
        <MemoryCard key={memory.id} memory={memory} index={i} />
      ))}
    </div>
  );
}
