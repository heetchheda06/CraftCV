import { Router } from 'express';
import { z } from 'zod';

const router = Router();

const analyzeRequestSchema = z.object({
  domain: z.string().default('general'),
  mode: z.enum(['resume', 'cv']).default('resume'),
  targetRole: z.string().max(160).optional(),
  jobDescription: z.string().max(4000).optional(),
  resumeData: z.record(z.string(), z.unknown()),
});

export interface AiAnalysisResponse {
  overallScore: number;
  verdict: string;
  strengths: string[];
  missingSuggestions: Array<{
    section: string;
    title: string;
    reason: string;
  }>;
  summaryRewrite: string;
  bulletUpgrades: Array<{
    original: string;
    improved: string;
    reason: string;
  }>;
  recommendedSkills: string[];
  atsKeywordsMissing: string[];
}

function detectProvider(apiKey: string): 'gemini' | 'openai' {
  const configured = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (configured === 'openai' || configured === 'gemini') {
    return configured;
  }
  return apiKey.startsWith('sk-') ? 'openai' : 'gemini';
}

function extractJsonObject(rawText: string): unknown {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
  }
  return JSON.parse(cleaned);
}

async function callGemini(apiKey: string, prompt: string): Promise<string> {
  const model = process.env.AI_MODEL?.trim() || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 300)}`);
  }

  const json = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response from Gemini API');
  }
  return text;
}

async function callOpenAI(apiKey: string, prompt: string): Promise<string> {
  const model = process.env.AI_MODEL?.trim() || 'gpt-4o-mini';
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are an expert career coach and resume reviewer across all professions (healthcare, academia, trades, law, business, creative arts, students, government, and technology). Always respond with valid JSON only.',
        },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errText.slice(0, 300)}`);
  }

  const json = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = json.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error('Empty response from OpenAI API');
  }
  return text;
}

router.post('/analyze', async (req, res) => {
  const apiKey = process.env.AI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your-ai-api-key-here') {
    res.status(503).json({
      error: 'AI API key not configured',
      message:
        'Add your AI_API_KEY (and optional AI_PROVIDER=gemini|openai) to the .env file on the server, then restart to enable live AI analysis.',
    });
    return;
  }

  const parsed = analyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid resume data for analysis' });
    return;
  }

  const { domain, mode, targetRole, jobDescription, resumeData } = parsed.data;

  // Strip photo data URL before sending to AI so payload stays small and fast
  const sanitizedData = { ...resumeData } as Record<string, unknown>;
  if (sanitizedData.personalInfo && typeof sanitizedData.personalInfo === 'object') {
    const pi = { ...(sanitizedData.personalInfo as Record<string, unknown>) };
    delete pi.photoDataUrl;
    sanitizedData.personalInfo = pi;
  }

  const prompt = `Analyze this ${mode === 'cv' ? 'multi-page CV' : 'resume'} for a candidate in the "${domain}" field.
${targetRole ? `Target Role: ${targetRole}` : ''}
${jobDescription ? `Target Job Description:\n${jobDescription}` : ''}

Resume JSON:
${JSON.stringify(sanitizedData)}

Return a JSON object with this exact shape:
{
  "overallScore": <integer 0-100>,
  "verdict": "<2-sentence candid assessment tailored to their profession>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "missingSuggestions": [
    {
      "section": "<one of: summary, experience, education, skills, projects, certifications, awards, languages, volunteering, publications, references, customSections>",
      "title": "<short actionable title of what else to add>",
      "reason": "<specific explanation of why adding this helps in their field>"
    }
  ],
  "summaryRewrite": "<a polished, ready-to-use professional summary tailored to their background>",
  "bulletUpgrades": [
    {
      "original": "<exact existing bullet from experience, or empty string if none exist>",
      "improved": "<stronger action-verb + quantified impact rewrite>",
      "reason": "<why this is stronger>"
    }
  ],
  "recommendedSkills": ["<relevant skill 1>", "<relevant skill 2>", "<relevant skill 3>", "<relevant skill 4>"],
  "atsKeywordsMissing": ["<keyword 1>", "<keyword 2>", "<keyword 3>"]
}

Ensure every suggestion fits the candidate's actual profession (never force software/tech jargon onto non-tech careers). Provide 3-5 items in missingSuggestions and up to 3 bulletUpgrades.`;

  try {
    const provider = detectProvider(apiKey);
    const raw =
      provider === 'openai' ? await callOpenAI(apiKey, prompt) : await callGemini(apiKey, prompt);
    const analysis = extractJsonObject(raw) as AiAnalysisResponse;
    res.json({ provider, analysis });
  } catch (err) {
    console.error('[AI Analyze Error]', err);
    res.status(502).json({
      error: 'AI analysis failed',
      message: (err as Error).message || 'Could not reach the configured AI provider.',
    });
  }
});

export default router;
