import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { parseWorkoutText } from '@/lib/workout/workoutImportParser';

const requestSchema = z.object({
  text: z.string().min(1).max(10000),
});

const parsedExerciseSchema = z.object({
  name: z.string().min(1).max(120),
  sets: z.number().int().min(1).max(20),
  reps: z.number().int().min(1).max(100),
  weight: z.number().positive().max(2000).optional(),
});

const responseSchema = z.object({
  exercises: z.array(parsedExerciseSchema),
});

function dedupeExercises(exercises: z.infer<typeof parsedExerciseSchema>[]) {
  const seen = new Set<string>();
  const unique: z.infer<typeof parsedExerciseSchema>[] = [];
  for (const ex of exercises) {
    const key = ex.name.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(ex);
  }
  return unique;
}

async function parseWithOpenAI(text: string) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const payload = {
    model: 'gpt-4o-mini',
    temperature: 0.1,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content: [
          'Extract workout exercises from messy pasted routines.',
          'Ignore non-exercises like "Rest", "Stretch", "Warmup".',
          'If only reps are present, use sets = 1.',
          'If weight is present but reps missing, use reps = 10.',
          'Return strict JSON object only: {"exercises":[{"name":"...","sets":1,"reps":10,"weight":25}]}',
        ].join(' '),
      },
      {
        role: 'user',
        content: `Extract exercises from this text:\n\n${text}`,
      },
    ],
  };

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) return null;
  const data = await res.json() as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content;
  if (!content) return null;

  try {
    const jsonStart = content.indexOf('{');
    const jsonEnd = content.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1 || jsonEnd <= jsonStart) return null;
    const parsedJson = JSON.parse(content.slice(jsonStart, jsonEnd + 1));
    const validated = responseSchema.parse(parsedJson);
    return dedupeExercises(validated.exercises);
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = requestSchema.parse(await req.json());

    const llmParsed = await parseWithOpenAI(body.text);
    if (llmParsed && llmParsed.length > 0) {
      return NextResponse.json({ exercises: llmParsed, source: 'llm' as const });
    }

    const fallback = dedupeExercises(parseWorkoutText(body.text));
    if (fallback.length === 0) {
      return NextResponse.json(
        {
          error: 'Could not detect exercises in that text. Include exercise names with sets/reps (for example: "Bench Press 3x10").',
          source: 'rules' as const,
        },
        { status: 422 }
      );
    }
    return NextResponse.json({ exercises: fallback, source: 'rules' as const });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
