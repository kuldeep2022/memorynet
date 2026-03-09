'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { useMemoryStore } from '@/lib/store';
import { cn, getCategoryColor, truncateText } from '@/lib/utils';
import { MemoryCategory } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';

const categories: MemoryCategory[] = ['article', 'research', 'code', 'video', 'tweet', 'note', 'bookmark'];

export default function SearchBar() {
  const { search, searchQuery, searchResults, filters, setFilter, sortBy, setSortBy } = useMemoryStore();
  const [inputValue, setInputValue] = useState(searchQuery);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const doSearch = useCallback((val: string) => {
    search(val);
    setShowDropdown(val.length > 0);
  }, [search]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(inputValue), 200);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [inputValue, doSearch]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const clearSearch = () => {
    setInputValue('');
    search('');
    setShowDropdown(false);
  };

  const toggleCategory = (cat: MemoryCategory) => {
    setFilter({ category: filters.category === cat ? null : cat });
  };

  return (
    <div className="w-full space-y-3">
      <div className="relative" ref={dropdownRef}>
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-zinc-400" />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={() => { if (inputValue) setShowDropdown(true); }}
            placeholder="Search your memories semantically..."
            className="w-full pl-12 pr-24 py-3.5 bg-zinc-800/80 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all text-base"
          />
          <div className="absolute right-3 flex items-center gap-2">
            {inputValue && (
              <button onClick={clearSearch} className="p-1 rounded-md hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition-colors">
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="relative">
              <button onClick={() => setShowSortMenu(!showSortMenu)} className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 text-xs transition-colors">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline capitalize">{sortBy}</span>
                <ChevronDown className="w-3 h-3" />
              </button>
              <AnimatePresence>
                {showSortMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="absolute right-0 top-full mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl z-50 overflow-hidden"
                  >
                    {(['relevance', 'date', 'title'] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => { setSortBy(s); setShowSortMenu(false); }}
                        className={cn(
                          'block w-full text-left px-4 py-2 text-sm capitalize transition-colors',
                          sortBy === s ? 'text-cyan-400 bg-zinc-700/50' : 'text-zinc-300 hover:bg-zinc-700/30'
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Results count */}
        {searchQuery && (
          <div className="absolute -bottom-6 left-1 text-xs text-zinc-500">
            {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
          </div>
        )}

        {/* Dropdown */}
        <AnimatePresence>
          {showDropdown && searchResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="absolute top-full mt-2 w-full bg-zinc-800 border border-zinc-700 rounded-xl shadow-2xl z-50 max-h-80 overflow-y-auto"
            >
              {searchResults.slice(0, 6).map((result) => (
                <button
                  key={result.memory.id}
                  onClick={() => {
                    useMemoryStore.getState().selectMemory(result.memory);
                    setShowDropdown(false);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-zinc-700/50 transition-colors border-b border-zinc-700/50 last:border-0 flex items-start gap-3"
                >
                  <div
                    className="w-1 h-10 rounded-full mt-0.5 shrink-0"
                    style={{ backgroundColor: getCategoryColor(result.memory.category) }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-zinc-100 truncate">{result.memory.title}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      {truncateText(result.memory.content, 80)}
                    </div>
                  </div>
                  <div className="text-xs text-cyan-400 font-mono shrink-0">
                    {Math.round(result.score * 100)}%
                  </div>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap gap-2 mt-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => toggleCategory(cat)}
            className={cn(
              'px-3 py-1 rounded-full text-xs font-medium capitalize transition-all border',
              filters.category === cat
                ? 'border-transparent text-white'
                : 'border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300'
            )}
            style={
              filters.category === cat
                ? { backgroundColor: getCategoryColor(cat) + '30', color: getCategoryColor(cat), borderColor: getCategoryColor(cat) + '50' }
                : undefined
            }
          >
            {cat}
          </button>
        ))}
        {filters.category && (
          <button
            onClick={() => setFilter({ category: null })}
            className="px-3 py-1 rounded-full text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
