import type { Extracted } from '../types.ts';

const NUMBER_WORDS: Record<string, number> = { once: 1, one: 1, twice: 2, two: 2, three: 3, four: 4, five: 5, six: 6 };

/** Rule-based stand-in for the LLM extraction step described in the report. */
export function extract(question: string): Extracted {
  const q = question.trim();
  const age = q.match(/\b(\d{2,3})[\s-]*(?:years?[\s-]*old|yo\b|y\/o)/i) ?? q.match(/\bI(?:'m| am)\s+(\d{2,3})\b/i);
  const income =
    q.match(/\$\s?(\d[\d,]*)\s*(k\b)?/i) ??
    q.match(/(?:income|earn|make)\D{0,20}(\d[\d,]*)\s*(k\b)?/i);
  const location = q.match(/\b(?:live in|living in|from)\s+([A-Z][A-Za-z]*(?:[ ,]+[A-Z][A-Za-z]*)*)/);
  const doctor = q.match(/\bDr\.?\s+([A-Z][a-z]+)/);
  const household = q.match(/household of (\d)/i);
  const daycare = /day\s?care|day center/i.test(q);
  const perWeek = q.match(/\b(\d|once|twice|one|two|three|four|five|six)\s*(?:times|days)?\s*(?:a|per)\s*week/i);
  const must = (thing: string) =>
    new RegExp(`\\b(?:must|have to|need to|cannot|can't)\\b[^.?!]*${thing}`, 'i').test(q);

  return {
    inDomain: /insurance|medicare|medicaid|health\s?(?:care)?\s?plan|coverage/i.test(q),
    age: age ? Number(age[1]) : undefined,
    location: location?.[1],
    income: income ? Number(income[1].replace(/,/g, '')) * (income[2] ? 1000 : 1) : undefined,
    householdSize: household ? Number(household[1]) : undefined,
    doctor: doctor ? `Dr. ${doctor[1]}` : undefined,
    daycare,
    daycarePerWeek: daycare && perWeek ? NUMBER_WORDS[perWeek[1].toLowerCase()] ?? Number(perWeek[1]) : undefined,
    mustKeepDoctor: must('(?:doctor|Dr\\b)'),
    mustKeepDaycare: must('day\\s?care'),
  };
}
