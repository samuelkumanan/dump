import type { SortResult, ThoughtCategory } from '@/lib/types';

const TASK_INDICATORS = {
  modalVerbs: /\b(muss|muessen|muesste|soll|sollte|will|werde|moechte|kann|koennte|brauche)\b/i,
  imperatives:
    /^(mach|kauf|ruf|schreib|send|bring|hol|check|pruef|organisier|plan|buche|bestell|frag|such|lern|ueberleg|kontaktier|vereinbar)/i,
  timeRefs:
    /\b(morgen|uebermorgen|naechste woche|naechsten monat|bis|deadline|dringend|heute|spaeter|bald|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\b/i,
  actionWords:
    /\b(erledigen|machen|kaufen|anrufen|schreiben|senden|organisieren|planen|buchen|bestellen|bezahlen|abholen|aufraumen|vorbereiten|fertigstellen)\b/i,
  listMarkers: /^(\d+\.|[-*]|erstens|zweitens|drittens|ausserdem|und dann|als naechstes)\s/i,
  reminderPattern: /\b(nicht vergessen|daran denken|erinnern|reminder|todo)\b/i,
  englishTask:
    /\b(need to|have to|must|should|todo|don't forget|remember to|gotta|gonna|i will|i'll)\b/i,
};

function splitIntoSentences(text: string): string[] {
  return text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3);
}

function isLikelyTask(sentence: string): boolean {
  let score = 0;
  if (TASK_INDICATORS.modalVerbs.test(sentence)) score += 2;
  if (TASK_INDICATORS.imperatives.test(sentence)) score += 3;
  if (TASK_INDICATORS.timeRefs.test(sentence)) score += 2;
  if (TASK_INDICATORS.actionWords.test(sentence)) score += 2;
  if (TASK_INDICATORS.listMarkers.test(sentence)) score += 1;
  if (TASK_INDICATORS.reminderPattern.test(sentence)) score += 3;
  if (TASK_INDICATORS.englishTask.test(sentence)) score += 2;
  return score >= 3;
}

function detectPriority(sentence: string): number {
  const urgentPatterns = /\b(dringend|sofort|asap|wichtig|kritisch|urgent|heute noch|unbedingt)\b/i;
  return urgentPatterns.test(sentence) ? 1 : 0;
}

function detectCategory(sentence: string): ThoughtCategory {
  if (/\b(idee|idea|vielleicht|was waere wenn|man koennte|cool waere)\b/i.test(sentence)) {
    return 'idea';
  }
  if (
    /\b(fuehl|fuehle|gestresst|gluecklich|traurig|dankbar|frustriert|nervoes|zufrieden|aergere|freue)\b/i.test(
      sentence
    )
  ) {
    return 'reflection';
  }
  return 'note';
}

function cleanTaskText(sentence: string): string {
  return sentence
    .replace(/^(ich\s+)?(muss|soll|will|werde|moechte)\s+/i, '')
    .replace(/^(erstens|zweitens|drittens|ausserdem|und dann|als naechstes)\s+/i, '')
    .replace(/^\d+\.\s*/, '')
    .replace(/^[-*]\s*/, '')
    .trim();
}

export function ruleBasedSort(transcript: string): SortResult {
  const sentences = splitIntoSentences(transcript);
  const tasks: SortResult['tasks'] = [];
  const thoughts: SortResult['thoughts'] = [];

  for (const sentence of sentences) {
    if (isLikelyTask(sentence)) {
      tasks.push({
        text: cleanTaskText(sentence) || sentence,
        priority: detectPriority(sentence),
      });
    } else {
      thoughts.push({
        text: sentence.trim(),
        category: detectCategory(sentence),
      });
    }
  }

  return { tasks, thoughts, method: 'rules' };
}
