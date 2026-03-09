'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Brain, Search, Network, FolderOpen, Sparkles, TrendingUp, ArrowRight, Layers } from 'lucide-react';

const features = [
  { icon: Search, title: 'Semantic Search', description: 'Find anything by meaning, not just keywords. Our AI understands context and connections.' },
  { icon: Network, title: 'Knowledge Graph', description: 'Visualize connections between ideas. See how your knowledge forms a web of understanding.' },
  { icon: FolderOpen, title: 'Smart Collections', description: 'Auto-organize your memories into meaningful collections based on topics and themes.' },
  { icon: Sparkles, title: 'AI Insights', description: 'Discover hidden patterns, trending topics, and surprising connections across your memory.' },
  { icon: TrendingUp, title: 'Pattern Detection', description: 'Track your learning journey. See what topics you explore most and how they evolve.' },
  { icon: Layers, title: 'Connected Thinking', description: 'Every memory links to related ideas, building a personal knowledge network over time.' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Nav */}
      <nav className="fixed top-0 w-full z-50 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/50">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-cyan-400" />
            <span className="text-base font-bold bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent">
              MemoryNet
            </span>
          </div>
          <Link
            href="/memories"
            className="px-4 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Launch App
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute top-40 right-1/4 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-500/20 bg-cyan-500/5 text-cyan-400 text-xs font-medium mb-6">
              <Sparkles className="w-3 h-3" />
              AI-Powered Knowledge Management
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight mb-6">
              Your AI-Powered{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-teal-400 to-cyan-300 bg-clip-text text-transparent">
                Internet Memory
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto mb-8 leading-relaxed">
              Save, search, and connect everything you read online. Build a personal knowledge graph that grows smarter with every article, paper, and idea you save.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/memories"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-white font-semibold rounded-xl transition-all shadow-lg shadow-cyan-500/20"
              >
                Explore Your Memory
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="https://github.com/kuldeep"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium rounded-xl transition-colors border border-zinc-700"
              >
                View on GitHub
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">
              Everything you need for{' '}
              <span className="text-cyan-400">connected thinking</span>
            </h2>
            <p className="text-zinc-500 max-w-lg mx-auto">
              A complete toolkit for capturing, organizing, and rediscovering the knowledge that matters to you.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="group p-5 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800/50 hover:border-zinc-700 transition-all duration-300"
              >
                <div className="p-2 rounded-lg bg-cyan-500/10 w-fit mb-3">
                  <feature.icon className="w-5 h-5 text-cyan-400" />
                </div>
                <h3 className="text-base font-semibold text-zinc-100 mb-1.5">{feature.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 border-t border-zinc-800">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { value: '32+', label: 'Memories Organized' },
              { value: '7', label: 'Categories' },
              { value: 'AI', label: 'Powered Connections' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-zinc-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            Start building your memory network
          </h2>
          <p className="text-zinc-500 mb-8">
            Every article, paper, code snippet, and idea — connected and searchable.
          </p>
          <Link
            href="/memories"
            className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-white font-semibold rounded-xl transition-all shadow-lg shadow-cyan-500/20"
          >
            Launch MemoryNet
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Brain className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-semibold text-zinc-400">MemoryNet</span>
          </div>
          <p className="text-xs text-zinc-600">
            Built by Kuldeep Dave &middot; SWE2 @ Meta &middot; Portfolio Project
          </p>
        </div>
      </footer>
    </div>
  );
}
