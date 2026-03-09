export type MemoryCategory = 'article' | 'research' | 'code' | 'video' | 'tweet' | 'note' | 'bookmark';

export interface Memory {
  id: string;
  title: string;
  content: string;
  url?: string;
  source: string;
  tags: string[];
  category: MemoryCategory;
  embedding?: number[];
  createdAt: string;
  updatedAt: string;
  highlights: string[];
  notes: string;
  connections: string[];
}

export interface SearchResult {
  memory: Memory;
  score: number;
  matchedOn: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  memoryIds: string[];
  color: string;
  icon: string;
}

export interface SemanticCluster {
  id: string;
  label: string;
  memoryIds: string[];
  centroid?: number[];
}

export interface InsightCard {
  id: string;
  type: 'connection' | 'summary' | 'trend' | 'recommendation';
  title: string;
  content: string;
  relatedMemories: string[];
}

export interface DashboardStats {
  totalMemories: number;
  categories: Record<string, number>;
  recentActivity: number;
  storageUsed: string;
}
