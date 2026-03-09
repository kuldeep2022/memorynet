'use client';

import { create } from 'zustand';
import { Memory, SearchResult, Collection, InsightCard, MemoryCategory, SemanticCluster } from './types';
import { mockMemories, mockCollections } from './mock-memories';
import { search as searchEngine, generateInsights as genInsights, generateClusters as genClusters } from './search-engine';
import { v4 as uuidv4 } from 'uuid';

export type ActiveView = 'grid' | 'list' | 'graph' | 'clusters';

interface Filters {
  category: MemoryCategory | null;
  tags: string[];
  dateRange: { from: string | null; to: string | null };
}

interface MemoryStore {
  memories: Memory[];
  collections: Collection[];
  searchQuery: string;
  searchResults: SearchResult[];
  selectedMemory: Memory | null;
  activeView: ActiveView;
  activeCollection: string | null;
  insights: InsightCard[];
  clusters: SemanticCluster[];
  filters: Filters;
  sortBy: 'relevance' | 'date' | 'title';
  showInsights: boolean;
  showAddModal: boolean;

  // Actions
  addMemory: (memory: Omit<Memory, 'id' | 'createdAt' | 'updatedAt' | 'connections' | 'embedding'>) => void;
  updateMemory: (id: string, updates: Partial<Memory>) => void;
  deleteMemory: (id: string) => void;
  search: (query: string) => void;
  selectMemory: (memory: Memory | null) => void;
  setView: (view: ActiveView) => void;
  createCollection: (name: string, description: string, color: string, icon: string) => void;
  addToCollection: (collectionId: string, memoryId: string) => void;
  setActiveCollection: (collectionId: string | null) => void;
  generateInsights: () => void;
  generateClusters: () => void;
  setFilter: (filters: Partial<Filters>) => void;
  setSortBy: (sortBy: 'relevance' | 'date' | 'title') => void;
  toggleInsights: () => void;
  toggleAddModal: () => void;
  getFilteredMemories: () => Memory[];
}

export const useMemoryStore = create<MemoryStore>((set, get) => ({
  memories: mockMemories,
  collections: mockCollections,
  searchQuery: '',
  searchResults: [],
  selectedMemory: null,
  activeView: 'grid',
  activeCollection: null,
  insights: genInsights(mockMemories),
  clusters: genClusters(mockMemories),
  filters: { category: null, tags: [], dateRange: { from: null, to: null } },
  sortBy: 'date',
  showInsights: false,
  showAddModal: false,

  addMemory: (memoryData) => {
    const now = new Date().toISOString();
    const newMemory: Memory = {
      ...memoryData,
      id: `mem-${uuidv4().slice(0, 8)}`,
      createdAt: now,
      updatedAt: now,
      connections: [],
    };
    set((state) => ({ memories: [newMemory, ...state.memories] }));
  },

  updateMemory: (id, updates) => {
    set((state) => ({
      memories: state.memories.map((m) =>
        m.id === id ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m
      ),
      selectedMemory:
        state.selectedMemory?.id === id
          ? { ...state.selectedMemory, ...updates, updatedAt: new Date().toISOString() }
          : state.selectedMemory,
    }));
  },

  deleteMemory: (id) => {
    set((state) => ({
      memories: state.memories.filter((m) => m.id !== id),
      selectedMemory: state.selectedMemory?.id === id ? null : state.selectedMemory,
      collections: state.collections.map((c) => ({
        ...c,
        memoryIds: c.memoryIds.filter((mid) => mid !== id),
      })),
    }));
  },

  search: (query) => {
    const { memories } = get();
    const results = searchEngine(query, memories);
    set({ searchQuery: query, searchResults: results });
  },

  selectMemory: (memory) => set({ selectedMemory: memory }),

  setView: (view) => set({ activeView: view }),

  createCollection: (name, description, color, icon) => {
    const newCollection: Collection = {
      id: `col-${uuidv4().slice(0, 8)}`,
      name,
      description,
      memoryIds: [],
      color,
      icon,
    };
    set((state) => ({ collections: [...state.collections, newCollection] }));
  },

  addToCollection: (collectionId, memoryId) => {
    set((state) => ({
      collections: state.collections.map((c) =>
        c.id === collectionId && !c.memoryIds.includes(memoryId)
          ? { ...c, memoryIds: [...c.memoryIds, memoryId] }
          : c
      ),
    }));
  },

  setActiveCollection: (collectionId) => set({ activeCollection: collectionId }),

  generateInsights: () => {
    const { memories } = get();
    set({ insights: genInsights(memories) });
  },

  generateClusters: () => {
    const { memories } = get();
    set({ clusters: genClusters(memories) });
  },

  setFilter: (newFilters) => {
    set((state) => ({ filters: { ...state.filters, ...newFilters } }));
  },

  setSortBy: (sortBy) => set({ sortBy }),

  toggleInsights: () => set((state) => ({ showInsights: !state.showInsights })),

  toggleAddModal: () => set((state) => ({ showAddModal: !state.showAddModal })),

  getFilteredMemories: () => {
    const { memories, filters, activeCollection, collections, sortBy, searchQuery, searchResults } = get();

    let filtered = searchQuery ? searchResults.map((r) => r.memory) : [...memories];

    if (activeCollection) {
      const col = collections.find((c) => c.id === activeCollection);
      if (col) {
        filtered = filtered.filter((m) => col.memoryIds.includes(m.id));
      }
    }

    if (filters.category) {
      filtered = filtered.filter((m) => m.category === filters.category);
    }

    if (filters.tags.length > 0) {
      filtered = filtered.filter((m) => filters.tags.some((t) => m.tags.includes(t)));
    }

    if (!searchQuery || sortBy !== 'relevance') {
      filtered.sort((a, b) => {
        if (sortBy === 'date') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        return 0;
      });
    }

    return filtered;
  },
}));
