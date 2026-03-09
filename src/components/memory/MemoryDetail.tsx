'use client';

import { useState } from 'react';
import { useMemoryStore } from '@/lib/store';
import { getCategoryColor, formatDate } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Trash2, Tag, Link2, Calendar, FileText, GraduationCap, Code2, Play, Twitter, StickyNote, Bookmark } from 'lucide-react';
import { MemoryCategory } from '@/lib/types';
import { findRelated } from '@/lib/search-engine';

const iconMap: Record<MemoryCategory, React.ElementType> = {
  article: FileText,
  research: GraduationCap,
  code: Code2,
  video: Play,
  tweet: Twitter,
  note: StickyNote,
  bookmark: Bookmark,
};

export default function MemoryDetail() {
  const { selectedMemory, selectMemory, updateMemory, deleteMemory, memories } = useMemoryStore();
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState('');

  if (!selectedMemory) return null;

  const Icon = iconMap[selectedMemory.category];
  const color = getCategoryColor(selectedMemory.category);
  const related = findRelated(selectedMemory.id, memories);

  const handleStartEditNotes = () => {
    setNotesValue(selectedMemory.notes);
    setEditingNotes(true);
  };

  const handleSaveNotes = () => {
    updateMemory(selectedMemory.id, { notes: notesValue });
    setEditingNotes(false);
  };

  const handleDelete = () => {
    deleteMemory(selectedMemory.id);
  };

  return (
    <AnimatePresence>
      {selectedMemory && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => selectMemory(null)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-xl bg-zinc-900 border-l border-zinc-800 z-50 overflow-y-auto"
          >
            {/* Header */}
            <div className="sticky top-0 bg-zinc-900/95 backdrop-blur-sm border-b border-zinc-800 px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg" style={{ backgroundColor: color + '20' }}>
                  <Icon className="w-4 h-4" style={{ color }} />
                </div>
                <span className="text-xs font-medium capitalize px-2 py-0.5 rounded-full" style={{ backgroundColor: color + '20', color }}>
                  {selectedMemory.category}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handleDelete} className="p-2 rounded-lg hover:bg-red-500/10 text-zinc-400 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
                <button onClick={() => selectMemory(null)} className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-6 py-6 space-y-6">
              {/* Title */}
              <h2 className="text-xl font-bold text-white leading-tight">{selectedMemory.title}</h2>

              {/* URL */}
              {selectedMemory.url && (
                <a
                  href={selectedMemory.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span className="truncate">{selectedMemory.url}</span>
                </a>
              )}

              {/* Meta */}
              <div className="flex items-center gap-4 text-xs text-zinc-500">
                <div className="flex items-center gap-1">
                  <Link2 className="w-3 h-3" />
                  {selectedMemory.source}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {formatDate(selectedMemory.createdAt)}
                </div>
              </div>

              {/* Content */}
              <div>
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Content</h3>
                <p className="text-sm text-zinc-300 leading-relaxed">{selectedMemory.content}</p>
              </div>

              {/* Highlights */}
              {selectedMemory.highlights.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Highlights</h3>
                  <div className="space-y-2">
                    {selectedMemory.highlights.map((h, i) => (
                      <div key={i} className="bg-yellow-500/5 border-l-2 border-yellow-500/40 px-3 py-2 rounded-r-lg">
                        <p className="text-sm text-yellow-100/80 leading-relaxed">{h}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Notes</h3>
                  {!editingNotes && (
                    <button onClick={handleStartEditNotes} className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
                      Edit
                    </button>
                  )}
                </div>
                {editingNotes ? (
                  <div className="space-y-2">
                    <textarea
                      value={notesValue}
                      onChange={(e) => setNotesValue(e.target.value)}
                      className="w-full h-24 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleSaveNotes} className="px-3 py-1 bg-cyan-500 text-white text-xs rounded-lg hover:bg-cyan-400 transition-colors">
                        Save
                      </button>
                      <button onClick={() => setEditingNotes(false)} className="px-3 py-1 text-zinc-400 text-xs hover:text-zinc-200 transition-colors">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-zinc-400 leading-relaxed">{selectedMemory.notes || 'No notes yet.'}</p>
                )}
              </div>

              {/* Tags */}
              <div>
                <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Tag className="w-3 h-3" /> Tags
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedMemory.tags.map((tag) => (
                    <span key={tag} className="px-2.5 py-1 rounded-lg bg-zinc-800 border border-zinc-700 text-xs text-zinc-300">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Connected Memories */}
              {related.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Connected Memories ({related.length})
                  </h3>
                  <div className="space-y-1.5">
                    {related.map((m) => {
                      const RelIcon = iconMap[m.category];
                      const relColor = getCategoryColor(m.category);
                      return (
                        <button
                          key={m.id}
                          onClick={() => selectMemory(m)}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-zinc-800 transition-colors text-left"
                        >
                          <div className="p-1 rounded" style={{ backgroundColor: relColor + '20' }}>
                            <RelIcon className="w-3 h-3" style={{ color: relColor }} />
                          </div>
                          <span className="text-sm text-zinc-300 truncate flex-1">{m.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
