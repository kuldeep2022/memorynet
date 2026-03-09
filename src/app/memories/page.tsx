'use client';

import { useMemoryStore } from '@/lib/store';
import SearchBar from '@/components/memory/SearchBar';
import MemoryGrid from '@/components/memory/MemoryGrid';
import MemoryList from '@/components/memory/MemoryList';
import MemoryDetail from '@/components/memory/MemoryDetail';
import GraphView from '@/components/memory/GraphView';
import ClusterView from '@/components/memory/ClusterView';
import CollectionsSidebar from '@/components/memory/CollectionsSidebar';
import InsightsPanel from '@/components/memory/InsightsPanel';
import AddMemoryModal from '@/components/memory/AddMemoryModal';
import { cn } from '@/lib/utils';
import { Brain, Plus, LayoutGrid, List, Network, Layers, Sparkles } from 'lucide-react';
import Link from 'next/link';

const viewOptions = [
  { key: 'grid' as const, icon: LayoutGrid, label: 'Grid' },
  { key: 'list' as const, icon: List, label: 'List' },
  { key: 'graph' as const, icon: Network, label: 'Graph' },
  { key: 'clusters' as const, icon: Layers, label: 'Clusters' },
];

export default function MemoriesPage() {
  const { activeView, setView, toggleAddModal, toggleInsights, showInsights } = useMemoryStore();

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800/50">
        <div className="flex items-center justify-between px-4 sm:px-6 h-14">
          <Link href="/" className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-cyan-400" />
            <span className="text-base font-bold bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent">
              MemoryNet
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {/* View toggles */}
            <div className="hidden sm:flex items-center bg-zinc-800/50 rounded-lg p-0.5 border border-zinc-700/50">
              {viewOptions.map(({ key, icon: Icon, label }) => (
                <button
                  key={key}
                  onClick={() => setView(key)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                    activeView === key
                      ? 'bg-zinc-700 text-cyan-400 shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-300'
                  )}
                  title={label}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{label}</span>
                </button>
              ))}
            </div>

            {/* Insights toggle */}
            <button
              onClick={toggleInsights}
              className={cn(
                'p-2 rounded-lg transition-colors',
                showInsights ? 'bg-cyan-500/10 text-cyan-400' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
              )}
              title="AI Insights"
            >
              <Sparkles className="w-4 h-4" />
            </button>

            {/* Add button */}
            <button
              onClick={toggleAddModal}
              className="flex items-center gap-1.5 px-3 py-2 bg-cyan-500 hover:bg-cyan-400 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile view toggles */}
      <div className="sm:hidden flex items-center gap-1 px-4 py-2 border-b border-zinc-800/50 bg-zinc-950/90">
        {viewOptions.map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => setView(key)}
            className={cn(
              'flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium flex-1 justify-center transition-all',
              activeView === key
                ? 'bg-zinc-800 text-cyan-400'
                : 'text-zinc-500'
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      <div className="flex h-[calc(100vh-3.5rem)]">
        {/* Sidebar */}
        <aside className="hidden lg:block w-60 border-r border-zinc-800/50 bg-zinc-900/30 shrink-0">
          <CollectionsSidebar />
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
            <SearchBar />

            <div className="mt-8">
              {activeView === 'grid' && <MemoryGrid />}
              {activeView === 'list' && <MemoryList />}
              {activeView === 'graph' && <GraphView />}
              {activeView === 'clusters' && <ClusterView />}
            </div>
          </div>
        </main>
      </div>

      {/* Overlays */}
      <MemoryDetail />
      <InsightsPanel />
      <AddMemoryModal />
    </div>
  );
}
