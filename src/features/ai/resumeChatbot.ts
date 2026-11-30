import { getDomainPreset } from '../../data/domains';
import { evaluateAts, extractAtsPlainText } from '../ats/atsEngine';
import { detectMissingMetrics, detectWeakVerbs } from '../ats/actionVerbs';
import { getSuggestedSkillsForTitles } from '../suggest/useSuggestions';
import type { ResumeDocument, SectionKey } from '../../types/resume';
import { isRemoteAiConfigured } from './aiService';
import { generateOfflineBulletOptions } from './offlineHelper';

export interface ChatAction {
  label: string;
  type: 'apply-summary' | 'add-skill' | 'jump-section';
  payload: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  actions?: ChatAction[];
}

function makeMsgId() {
  return `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function buildResumeSnapshotText(resume: ResumeDocument): string {
  const { data } = resume;
  const roles = data.experience
    .map((e) => `${e.role || 'Role'} at ${e.organization || 'Company'}`)
    .slice(0, 3)
    .join('; ');
  const skills = data.skills.flatMap((g) => g.items).slice(0, 12).join(', ');
  return [
    `Name: ${data.personalInfo.fullName || 'Not set'}`,
    `Headline: ${data.personalInfo.headline || 'Not set'}`,
    `Domain: ${resume.domain}`,
    `Summary: ${data.summary || 'Empty'}`,
    `Experience: ${roles || 'None'}`,
    `Skills: ${skills || 'None'}`,
    `Projects: ${data.projects.length}, Education: ${data.education.length}, Certs: ${data.certifications.length}`,
  ].join('\n');
}

async function askRemoteChatbot(
  query: string,
  history: ChatMessage[],
  resume: ResumeDocument
): Promise<string | null> {
  if (!isRemoteAiConfigured()) return null;
  const endpoint = (import.meta.env.VITE_AI_ENDPOINT as string).trim();
  const apiKey = (import.meta.env.VITE_AI_API_KEY as string).trim();
  const model = ((import.meta.env.VITE_AI_MODEL as string | undefined) || 'gpt-4o-mini').trim();

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          {
            role: 'system',
            content: `You are CraftCV's helpful, concise resume assistant. Answer the user's question directly using their actual resume context below. Never invent fake numbers or employers; use [number] placeholders when suggesting metrics. Keep answers practical and under 160 words.\n\nResume context:\n${buildResumeSnapshotText(resume)}`,
          },
          ...history.slice(-6).map((m) => ({ role: m.role, content: m.text })),
          { role: 'user', content: query },
        ],
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return json.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

export async function generateChatbotReply(
  query: string,
  history: ChatMessage[],
  resume: ResumeDocument
): Promise<ChatMessage> {
  const trimmed = query.trim();
  const lower = trimmed.toLowerCase();
  const preset = getDomainPreset(resume.domain);
  const { data } = resume;

  const remoteText = await askRemoteChatbot(trimmed, history, resume);
  if (remoteText) {
    return {
      id: makeMsgId(),
      role: 'assistant',
      text: remoteText,
      timestamp: new Date().toISOString(),
    };
  }

  // 1. Summary / About Me queries
  if (/\b(summary|about me|profile|headline|bio|intro)\b/.test(lower)) {
    const roleTitle =
      data.personalInfo.headline?.trim() ||
      data.experience[0]?.role?.trim() ||
      preset.name;
    const topSkills = data.skills.flatMap((g) => g.items).slice(0, 4);
    const skillsClause =
      topSkills.length > 0 ? ` Skilled in ${topSkills.join(', ')}.` : '';
    const expCount = data.experience.length;
    const expClause =
      expCount > 0
        ? `Experience across ${expCount} ${expCount === 1 ? 'role' : 'roles'} delivering measurable results.`
        : 'Focused on delivering reliable, high-impact work.';
    const draftSummary = `${roleTitle} with hands-on background in ${preset.name.toLowerCase()}.${skillsClause} ${expClause}`.trim();

    return {
      id: makeMsgId(),
      role: 'assistant',
      text: `Here is a clean, tailored summary you can use:\n\n"${draftSummary}"\n\nTip: Keep it 2–3 sentences and mention your strongest role or achievement.`,
      timestamp: new Date().toISOString(),
      actions: [
        { label: 'Apply to Summary', type: 'apply-summary', payload: draftSummary },
        { label: 'Edit Summary', type: 'jump-section', payload: 'summary' },
      ],
    };
  }

  // 2. Skills queries
  if (/\b(skill|skills|tech stack|tools|technologies|keyword)\b/.test(lower)) {
    const existing = data.skills.flatMap((g) => g.items);
    const titles = [
      data.personalInfo.headline,
      ...data.experience.map((e) => e.role),
    ].filter(Boolean);
    const suggested = getSuggestedSkillsForTitles(titles, resume.domain, existing).slice(0, 6);

    if (suggested.length > 0) {
      return {
        id: makeMsgId(),
        role: 'assistant',
        text: `You currently have ${existing.length} skill${existing.length === 1 ? '' : 's'} listed. Based on your field (${preset.name}) and role, consider adding:\n\n• ${suggested.join('\n• ')}\n\nClick any skill below to add it directly:`,
        timestamp: new Date().toISOString(),
        actions: [
          ...suggested.slice(0, 4).map((s) => ({
            label: `+ ${s}`,
            type: 'add-skill' as const,
            payload: s,
          })),
          { label: 'Open Skills', type: 'jump-section', payload: 'skills' },
        ],
      };
    }

    return {
      id: makeMsgId(),
      role: 'assistant',
      text: `You already have ${existing.length} skills listed. Group them clearly (e.g., Core Skills, Tools & Technologies) and put your strongest job-relevant skills first.`,
      timestamp: new Date().toISOString(),
      actions: [{ label: 'Open Skills', type: 'jump-section', payload: 'skills' }],
    };
  }

  // 3. ATS / Review / Score / Fix queries
  if (/\b(ats|score|review|check|audit|fix|improve my resume|feedback|rate)\b/.test(lower)) {
    const report = evaluateAts(resume, extractAtsPlainText(resume));
    const topFixes = report.topFixes.slice(0, 3);
    const fixLines =
      topFixes.length > 0
        ? topFixes
            .map((f, i) => `${i + 1}. **${f.label}** (+${f.potentialGain} pts): ${f.message}`)
            .join('\n')
        : 'Everything looks strong! No major issues found.';

    const firstTarget = (topFixes[0]?.fixTarget &&
    topFixes[0].fixTarget !== 'customize' &&
    topFixes[0].fixTarget !== 'ats-safe'
      ? topFixes[0].fixTarget
      : 'experience') as SectionKey;

    return {
      id: makeMsgId(),
      role: 'assistant',
      text: `Your current ATS score is **${report.overallScore}/100**.\n\nTop ways to boost it:\n${fixLines}`,
      timestamp: new Date().toISOString(),
      actions: [{ label: 'Jump to Top Fix', type: 'jump-section', payload: firstTarget }],
    };
  }

  // 4. Bullet points / Work experience / Rewrite queries
  if (
    /\b(bullet|bullets|experience|work|job|rewrite|reword|phrase|verb|numbers|metrics|results)\b/.test(
      lower
    )
  ) {
    const weakVerbs = detectWeakVerbs(data, resume.domain);
    const missingMetrics = detectMissingMetrics(data, resume.domain);
    const sampleBullet =
      data.experience.flatMap((e) => e.bullets).find((b) => b.trim().length > 0) ||
      trimmed;
    const options = generateOfflineBulletOptions(sampleBullet, resume.domain, 'early');

    const diagnostics: string[] = [];
    if (weakVerbs.length > 0) {
      diagnostics.push(
        `• Found ${weakVerbs.length} bullet(s) starting with weak phrases like "${weakVerbs[0].weakPhrase}".`
      );
    }
    if (missingMetrics.length > 0) {
      diagnostics.push(
        `• ${missingMetrics.length} bullet(s) have no numbers yet — add %, $, or counts to show impact.`
      );
    }

    return {
      id: makeMsgId(),
      role: 'assistant',
      text: `${diagnostics.length > 0 ? diagnostics.join('\n') + '\n\n' : ''}Stronger ways to phrase your point:\n\n• ${options.join('\n• ')}`,
      timestamp: new Date().toISOString(),
      actions: [{ label: 'Edit Work History', type: 'jump-section', payload: 'experience' }],
    };
  }

  // 5. Projects / Education / Certificates / Awards queries
  if (/\b(project|projects|education|school|degree|cert|certificate|license|award)\b/.test(lower)) {
    if (/project/.test(lower)) {
      return {
        id: makeMsgId(),
        role: 'assistant',
        text: `You have ${data.projects.length} project(s) listed. For each project, include:\n• What you built & tools used\n• A measurable outcome or user impact\n• A live or GitHub link if available`,
        timestamp: new Date().toISOString(),
        actions: [{ label: 'Open Projects', type: 'jump-section', payload: 'projects' }],
      };
    }
    if (/cert|license/.test(lower)) {
      return {
        id: makeMsgId(),
        role: 'assistant',
        text: `You have ${data.certifications.length} entry/entries in Certificates & Licenses. You can mark each one as a Certificate, License, or Other, and customize the section heading at the top of that form.`,
        timestamp: new Date().toISOString(),
        actions: [{ label: 'Open Certificates', type: 'jump-section', payload: 'certifications' }],
      };
    }
    if (/award/.test(lower)) {
      return {
        id: makeMsgId(),
        role: 'assistant',
        text: `You have ${data.awards.length} award(s) listed. Mention the awarding organization, date, and why you won (e.g., "Top 5% of 200 participants").`,
        timestamp: new Date().toISOString(),
        actions: [{ label: 'Open Awards', type: 'jump-section', payload: 'awards' }],
      };
    }
    return {
      id: makeMsgId(),
      role: 'assistant',
      text: `You have ${data.education.length} education entry/entries. Keep dates in consistent YYYY-MM format (e.g., 2023-05) and include GPA or honors if strong.`,
      timestamp: new Date().toISOString(),
      actions: [{ label: 'Open Education', type: 'jump-section', payload: 'education' }],
    };
  }

  // 6. If user pasted a long sentence/job post or asks a general question
  if (trimmed.split(/\s+/).length >= 8) {
    const options = generateOfflineBulletOptions(trimmed, resume.domain, 'early');
    return {
      id: makeMsgId(),
      role: 'assistant',
      text: `Here are 3 cleaner ways to write that for your resume:\n\n• ${options.join('\n• ')}\n\nTip: Replace any [number] with your real metric before saving.`,
      timestamp: new Date().toISOString(),
      actions: [{ label: 'Edit Work History', type: 'jump-section', payload: 'experience' }],
    };
  }

  // 7. Default helpful fallback with resume overview
  const report = evaluateAts(resume, extractAtsPlainText(resume));
  return {
    id: makeMsgId(),
    role: 'assistant',
    text: `Your resume (${resume.name || 'Untitled'}) is at **${report.overallScore}/100** ATS readiness.\n\nYou can ask me to:\n• Write or improve your **summary**\n• Rewrite a **work bullet** (just paste it!)\n• Suggest **skills** for ${preset.name}\n• Show your top **ATS fixes**`,
    timestamp: new Date().toISOString(),
  };
}
