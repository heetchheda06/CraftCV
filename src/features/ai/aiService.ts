import type { DomainId } from '../../types/resume';
import {
  applyOfflineQuickEdit,
  generateOfflineBulletOptions,
  limitWords,
  type BulletQuickAction,
  type CareerLevel,
} from './offlineHelper';

const AI_ENDPOINT = (import.meta.env.VITE_AI_ENDPOINT as string | undefined)?.trim() || '';
const AI_API_KEY = (import.meta.env.VITE_AI_API_KEY as string | undefined)?.trim() || '';
const AI_MODEL = (import.meta.env.VITE_AI_MODEL as string | undefined)?.trim() || 'gpt-4o-mini';

const MAX_REQUESTS_PER_MINUTE = 12;
const requestTimestamps: number[] = [];

function checkRateLimit(): boolean {
  const now = Date.now();
  while (requestTimestamps.length > 0 && now - requestTimestamps[0] > 60_000) {
    requestTimestamps.shift();
  }
  if (requestTimestamps.length >= MAX_REQUESTS_PER_MINUTE) {
    return false;
  }
  requestTimestamps.push(now);
  return true;
}

export function isRemoteAiConfigured(): boolean {
  return Boolean(AI_ENDPOINT && AI_API_KEY);
}

async function callWithRetry(
  prompt: string,
  onChunk?: (partial: string) => void
): Promise<string> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${AI_API_KEY}`,
        },
        body: JSON.stringify({
          model: AI_MODEL,
          stream: Boolean(onChunk),
          temperature: 0.4,
          messages: [
            {
              role: 'system',
              content:
                'You write clear, honest resume points in plain English. Never invent numbers, employers, or achievements. Use [number] if details are missing. Avoid I/my/we. Keep each option under 25 words.',
            },
            { role: 'user', content: prompt },
          ],
        }),
      });

      if (!res.ok) {
        throw new Error(`AI request failed (${res.status})`);
      }

      const contentType = res.headers.get('content-type') ?? '';
      if (onChunk && contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let full = '';
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const payload = trimmed.slice(5).trim();
            if (payload === '[DONE]') break;
            try {
              const parsed = JSON.parse(payload) as {
                choices?: Array<{ delta?: { content?: string } }>;
              };
              const delta = parsed.choices?.[0]?.delta?.content ?? '';
              if (delta) {
                full += delta;
                onChunk(full);
              }
            } catch {
              // Ignore partial SSE JSON
            }
          }
        }
        return full.trim();
      }

      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      return json.choices?.[0]?.message?.content?.trim() ?? '';
    } catch (err) {
      lastError = err as Error;
    }
  }

  throw lastError ?? new Error('AI unavailable');
}

export async function writeBulletOptions(params: {
  input: string;
  domain: DomainId;
  level: CareerLevel;
  useRemote: boolean;
  onStream?: (text: string) => void;
}): Promise<{ options: string[]; usedOffline: boolean }> {
  const { input, domain, level, useRemote, onStream } = params;

  if (!useRemote || !isRemoteAiConfigured() || !checkRateLimit()) {
    return {
      options: generateOfflineBulletOptions(input, domain, level),
      usedOffline: true,
    };
  }

  try {
    const prompt = `Field: ${domain}. Level: ${level}. User note: "${input}". Return exactly 3 short resume bullet options, one per line, no numbering or bullets.`;
    const raw = await callWithRetry(prompt, onStream);
    const lines = raw
      .split('\n')
      .map((l) => l.replace(/^(?:[-•*]|\d+[.)])\s*/, '').trim())
      .filter(Boolean)
      .slice(0, 3)
      .map((l) => limitWords(l, 25));

    if (lines.length === 0) {
      return {
        options: generateOfflineBulletOptions(input, domain, level),
        usedOffline: true,
      };
    }
    return { options: lines, usedOffline: false };
  } catch {
    return {
      options: generateOfflineBulletOptions(input, domain, level),
      usedOffline: true,
    };
  }
}

export async function runQuickBulletEdit(params: {
  bullet: string;
  action: BulletQuickAction;
  domain: DomainId;
  numberAnswer?: string;
  useRemote: boolean;
}): Promise<{ text: string; usedOffline: boolean }> {
  const { bullet, action, domain, numberAnswer, useRemote } = params;

  if (!useRemote || !isRemoteAiConfigured() || !checkRateLimit()) {
    return {
      text: applyOfflineQuickEdit(bullet, action, domain, numberAnswer),
      usedOffline: true,
    };
  }

  try {
    const instruction =
      action === 'shorten'
        ? 'Make this resume bullet shorter (under 16 words).'
        : action === 'numbers'
          ? `Add this real detail without inventing anything else: "${numberAnswer || '[number]'}".`
          : action === 'stronger'
            ? 'Start with a stronger action verb for this field.'
            : 'Rewrite with simpler everyday words.';

    const prompt = `${instruction} Field: ${domain}. Bullet: "${bullet}". Return only the rewritten line under 25 words.`;
    const raw = await callWithRetry(prompt);
    const clean = limitWords(raw.replace(/^(?:[-•*]|\d+[.)])\s*/, '').trim(), 25);
    return {
      text: clean || applyOfflineQuickEdit(bullet, action, domain, numberAnswer),
      usedOffline: !clean,
    };
  } catch {
    return {
      text: applyOfflineQuickEdit(bullet, action, domain, numberAnswer),
      usedOffline: true,
    };
  }
}
