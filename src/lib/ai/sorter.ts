import { ruleBasedSort } from './rule-sorter';
import type { SortResult } from '@/lib/types';

export async function sortTranscript(
  transcript: string,
  strategy: 'auto' | 'rules' | 'cloud',
  cloudApiKey?: string
): Promise<SortResult> {
  if (transcript.trim().length === 0) {
    return { tasks: [], thoughts: [], method: 'rules' };
  }

  // Phase 1: Always use rule-based sorting
  // TODO: Add Apple Foundation Models (iOS 26+)
  // TODO: Add Cloud LLM (Claude API) opt-in

  return ruleBasedSort(transcript);
}
