export interface ParsedWorkoutExercise {
  name: string;
  sets: number;
  reps: number;
  weight?: number;
}

function clampPositiveInt(value: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(1, Math.round(value));
}

function clampPositiveNumber(value: number): number | undefined {
  if (!Number.isFinite(value)) return undefined;
  return value > 0 ? Number(value) : undefined;
}

function normalizeName(rawName: string): string {
  return rawName
    .replace(/\b(total|between)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseWorkoutText(raw: string): ParsedWorkoutExercise[] {
  const results: ParsedWorkoutExercise[] = [];
  const lines = raw.split(/[\n,;]/).map((l) => l.trim()).filter(Boolean);

  for (const line of lines) {
    const stripped = line
      .replace(/^[-*•]\s*/, '')
      .replace(
      /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday|day\s*\d+)[\s:–-]*/i,
      ''
    )
      .trim();
    if (!stripped) continue;
    if (/^(rest|stretch|warmup|warm-up|cooldown|cool-down)$/i.test(stripped)) continue;

    let m = stripped.match(
      /^(.+?)\s+(\d+)\s*[x×*]\s*(\d+)\s*(?:[x×*]\s*(\d+(?:\.\d+)?)\s*(?:kg|lb[s]?)?)?$/i
    );
    if (m) {
      const name = normalizeName(m[1]);
      if (!name) continue;
      results.push({
        name,
        sets: clampPositiveInt(parseInt(m[2], 10), 3),
        reps: clampPositiveInt(parseInt(m[3], 10), 10),
        weight: m[4] ? clampPositiveNumber(parseFloat(m[4])) : undefined,
      });
      continue;
    }

    m = stripped.match(/^(\d+)\s+sets?\s+(?:of\s+)?(\d+)\s+(?:reps?\s+)?(.+)$/i);
    if (m) {
      const name = normalizeName(m[3]);
      if (!name) continue;
      results.push({
        name,
        sets: clampPositiveInt(parseInt(m[1], 10), 3),
        reps: clampPositiveInt(parseInt(m[2], 10), 10),
      });
      continue;
    }

    m = stripped.match(/^(.+?)\s*[-–]\s*(\d+)\s+sets?\s+[x×]?\s*(\d+)\s+reps?(?:\s*@\s*(\d+(?:\.\d+)?))?/i);
    if (m) {
      const name = normalizeName(m[1]);
      if (!name) continue;
      results.push({
        name,
        sets: clampPositiveInt(parseInt(m[2], 10), 3),
        reps: clampPositiveInt(parseInt(m[3], 10), 10),
        weight: m[4] ? clampPositiveNumber(parseFloat(m[4])) : undefined,
      });
      continue;
    }

    // Pattern D: "20 25lb hammer curls" (reps, weight, name)
    m = stripped.match(/^(\d+)\s+(\d+(?:\.\d+)?)\s*(?:lb|lbs|kg)\s+(.+)$/i);
    if (m) {
      const name = normalizeName(m[3]);
      if (!name) continue;
      results.push({
        name,
        sets: 1,
        reps: clampPositiveInt(parseInt(m[1], 10), 10),
        weight: clampPositiveNumber(parseFloat(m[2])),
      });
      continue;
    }

    // Pattern E: "Shoulder press 25 lbs (20)" / "... 25lbs 20 reps"
    m = stripped.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*(?:lb|lbs|kg)\s*\(?\s*(\d+)\s*(?:reps?)?\s*\)?$/i);
    if (m) {
      const name = normalizeName(m[1]);
      if (!name) continue;
      results.push({
        name,
        sets: 1,
        reps: clampPositiveInt(parseInt(m[3], 10), 10),
        weight: clampPositiveNumber(parseFloat(m[2])),
      });
      continue;
    }

    // Pattern F: "Tricep kickbacks (20)" (name + reps)
    m = stripped.match(/^(.+?)\s*\(\s*(\d+)\s*\)\s*$/);
    if (m) {
      const name = normalizeName(m[1]);
      if (!name) continue;
      results.push({
        name,
        sets: 1,
        reps: clampPositiveInt(parseInt(m[2], 10), 10),
      });
      continue;
    }

    // Pattern G: "30 regular pushups" (reps + name)
    m = stripped.match(/^(\d+)\s+(.+)$/);
    if (m) {
      const name = normalizeName(m[2]);
      if (!name) continue;
      results.push({
        name,
        sets: 1,
        reps: clampPositiveInt(parseInt(m[1], 10), 10),
      });
      continue;
    }

    // Pattern H: "50 lb total shrugs between" (weight + name, unknown reps)
    m = stripped.match(/^(\d+(?:\.\d+)?)\s*(?:lb|lbs|kg)\s+(.+)$/i);
    if (m) {
      const name = normalizeName(m[2]);
      if (!name) continue;
      results.push({
        name,
        sets: 1,
        reps: 10,
        weight: clampPositiveNumber(parseFloat(m[1])),
      });
    }
  }

  return results;
}
