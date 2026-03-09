import { Memory, SearchResult, SemanticCluster, InsightCard } from './types';

function tokenize(text: string): string[] {
  return text.toLowerCase().split(/\W+/).filter(t => t.length > 2);
}

function fuzzyMatch(query: string, target: string): number {
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  if (t.includes(q)) return 1;
  if (q.includes(t)) return 0.7;

  const qTokens = tokenize(q);
  const tTokens = tokenize(t);

  let matches = 0;
  for (const qt of qTokens) {
    for (const tt of tTokens) {
      if (tt.includes(qt) || qt.includes(tt)) {
        matches++;
        break;
      }
    }
  }
  return qTokens.length > 0 ? matches / qTokens.length : 0;
}

export function search(query: string, memories: Memory[]): SearchResult[] {
  if (!query.trim()) return [];

  const results: SearchResult[] = [];

  for (const memory of memories) {
    let score = 0;
    let matchedOn = '';

    const titleScore = fuzzyMatch(query, memory.title);
    if (titleScore > 0) {
      score += titleScore * 3;
      matchedOn = 'title';
    }

    const contentScore = fuzzyMatch(query, memory.content);
    if (contentScore > 0) {
      score += contentScore * 1.5;
      if (!matchedOn) matchedOn = 'content';
    }

    const qTokens = tokenize(query);
    let tagMatches = 0;
    for (const tag of memory.tags) {
      for (const qt of qTokens) {
        if (tag.toLowerCase().includes(qt) || qt.includes(tag.toLowerCase())) {
          tagMatches++;
        }
      }
    }
    if (tagMatches > 0) {
      score += (tagMatches / Math.max(qTokens.length, 1)) * 2;
      if (!matchedOn) matchedOn = 'tags';
    }

    const highlightScore = memory.highlights.reduce((acc, h) => {
      return acc + fuzzyMatch(query, h) * 0.5;
    }, 0);
    score += highlightScore;

    const notesScore = fuzzyMatch(query, memory.notes) * 0.5;
    score += notesScore;

    if (score > 0.3) {
      results.push({ memory, score: Math.min(score / 5, 1), matchedOn: matchedOn || 'content' });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

export function findRelated(memoryId: string, allMemories: Memory[]): Memory[] {
  const target = allMemories.find(m => m.id === memoryId);
  if (!target) return [];

  const scored = allMemories
    .filter(m => m.id !== memoryId)
    .map(m => {
      let score = 0;

      // Direct connections
      if (target.connections.includes(m.id)) score += 3;
      if (m.connections.includes(target.id)) score += 3;

      // Same category
      if (m.category === target.category) score += 1;

      // Shared tags
      const sharedTags = m.tags.filter(t => target.tags.includes(t)).length;
      score += sharedTags * 0.8;

      return { memory: m, score };
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 8).map(r => r.memory);
}

export function generateClusters(memories: Memory[]): SemanticCluster[] {
  const tagGroups: Record<string, string[]> = {};

  for (const memory of memories) {
    for (const tag of memory.tags) {
      if (!tagGroups[tag]) tagGroups[tag] = [];
      tagGroups[tag].push(memory.id);
    }
  }

  // Merge overlapping groups into clusters
  const clusterMap: Record<string, Set<string>> = {
    'AI & Deep Learning': new Set<string>(),
    'Distributed Systems': new Set<string>(),
    'Frontend Engineering': new Set<string>(),
    'Programming Languages': new Set<string>(),
    'Engineering Practices': new Set<string>(),
    'Developer Tools': new Set<string>(),
    'Career & Culture': new Set<string>(),
  };

  const tagToCluster: Record<string, string> = {
    'transformers': 'AI & Deep Learning',
    'NLP': 'AI & Deep Learning',
    'deep-learning': 'AI & Deep Learning',
    'attention': 'AI & Deep Learning',
    'AI': 'AI & Deep Learning',
    'LLMs': 'AI & Deep Learning',
    'RLHF': 'AI & Deep Learning',
    'scaling-laws': 'AI & Deep Learning',
    'GPT': 'AI & Deep Learning',
    'alignment': 'AI & Deep Learning',
    'training': 'AI & Deep Learning',
    'embeddings': 'AI & Deep Learning',
    'AI-agents': 'AI & Deep Learning',
    'prompt-engineering': 'AI & Deep Learning',
    'distributed-systems': 'Distributed Systems',
    'system-design': 'Distributed Systems',
    'scaling': 'Distributed Systems',
    'consensus': 'Distributed Systems',
    'CAP-theorem': 'Distributed Systems',
    'MapReduce': 'Distributed Systems',
    'databases': 'Distributed Systems',
    'consistency': 'Distributed Systems',
    'availability': 'Distributed Systems',
    'React': 'Frontend Engineering',
    'RSC': 'Frontend Engineering',
    'server-components': 'Frontend Engineering',
    'Next.js': 'Frontend Engineering',
    'frontend': 'Frontend Engineering',
    'hooks': 'Frontend Engineering',
    'TypeScript': 'Frontend Engineering',
    'Tailwind': 'Frontend Engineering',
    'CSS': 'Frontend Engineering',
    'Rust': 'Programming Languages',
    'Go': 'Programming Languages',
    'concurrency': 'Programming Languages',
    'async': 'Programming Languages',
    'goroutines': 'Programming Languages',
    'systems-programming': 'Programming Languages',
    'WebAssembly': 'Programming Languages',
    'WASI': 'Programming Languages',
    'clean-code': 'Engineering Practices',
    'best-practices': 'Engineering Practices',
    'code-review': 'Engineering Practices',
    'readability': 'Engineering Practices',
    'refactoring': 'Engineering Practices',
    'simplicity': 'Engineering Practices',
    'developer-tools': 'Developer Tools',
    'Copilot': 'Developer Tools',
    'open-source': 'Developer Tools',
    'tools': 'Developer Tools',
    'sandbox': 'Developer Tools',
    'code-interpreter': 'Developer Tools',
    'career': 'Career & Culture',
    'interviews': 'Career & Culture',
    'newsletter': 'Career & Culture',
    'engineering': 'Career & Culture',
    'big-tech': 'Career & Culture',
    'management': 'Career & Culture',
    'engineering-culture': 'Career & Culture',
    'senior-engineer': 'Career & Culture',
  };

  for (const memory of memories) {
    for (const tag of memory.tags) {
      const cluster = tagToCluster[tag];
      if (cluster) {
        clusterMap[cluster].add(memory.id);
      }
    }
  }

  return Object.entries(clusterMap)
    .filter(([, ids]) => ids.size > 0)
    .map(([label, ids], i) => ({
      id: `cluster-${i + 1}`,
      label,
      memoryIds: Array.from(ids),
    }));
}

export function generateInsights(memories: Memory[]): InsightCard[] {
  const insights: InsightCard[] = [];

  // Count categories
  const categoryCounts: Record<string, number> = {};
  for (const m of memories) {
    categoryCounts[m.category] = (categoryCounts[m.category] || 0) + 1;
  }

  const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0];
  if (topCategory) {
    insights.push({
      id: 'insight-001',
      type: 'summary',
      title: 'Your Knowledge Profile',
      content: `You've saved ${memories.length} memories. Your most active category is "${topCategory[0]}" with ${topCategory[1]} entries. You're building a strong foundation in technical knowledge.`,
      relatedMemories: memories.filter(m => m.category === topCategory[0]).slice(0, 3).map(m => m.id),
    });
  }

  // Find connection patterns
  const dsMemories = memories.filter(m =>
    m.tags.some(t => ['distributed-systems', 'system-design', 'scaling', 'consensus'].includes(t))
  );
  if (dsMemories.length >= 3) {
    insights.push({
      id: 'insight-002',
      type: 'trend',
      title: 'Trending Topic: Distributed Systems',
      content: `You've saved ${dsMemories.length} items about distributed systems this month. Topics span consensus algorithms, system design, and scaling patterns. Consider creating a study plan.`,
      relatedMemories: dsMemories.slice(0, 4).map(m => m.id),
    });
  }

  // Connection discovery
  const aiMemories = memories.filter(m =>
    m.tags.some(t => ['AI', 'LLMs', 'deep-learning', 'transformers', 'RLHF'].includes(t))
  );
  if (aiMemories.length >= 2) {
    insights.push({
      id: 'insight-003',
      type: 'connection',
      title: 'Connection: AI Research → Developer Tools',
      content: 'Your AI research papers and developer tools bookmarks are converging. The intersection of LLMs and developer productivity (Copilot, code interpreters, AI agents) is a rapidly growing field.',
      relatedMemories: ['mem-006', 'mem-021', 'mem-025', 'mem-027'],
    });
  }

  // Recommendation
  insights.push({
    id: 'insight-004',
    type: 'recommendation',
    title: 'Revisit: Attention Is All You Need',
    content: 'You saved this foundational paper over 2 months ago. Given your recent interest in LLMs and AI agents, it might be worth re-reading with fresh context. It connects to 3 other memories.',
    relatedMemories: ['mem-006', 'mem-001', 'mem-007'],
  });

  insights.push({
    id: 'insight-005',
    type: 'connection',
    title: 'Bridge: Systems + AI',
    content: 'Your knowledge of distributed systems and AI is creating a unique intersection. Scaling ML systems, distributed training, and model serving all live at this crossroads.',
    relatedMemories: ['mem-002', 'mem-007', 'mem-013'],
  });

  insights.push({
    id: 'insight-006',
    type: 'recommendation',
    title: 'Complete the Distributed Systems Series',
    content: 'You\'ve saved Lecture 1 of MIT 6.824. The next lectures cover GFS, Raft, and Zookeeper — topics that directly connect to your other saved resources on consensus and CAP theorem.',
    relatedMemories: ['mem-013', 'mem-023', 'mem-030'],
  });

  return insights;
}
