import { useLayoutEffect, useState } from 'react'
import {
  EMAIL_CANDIDATE_STATUS,
  EMAIL_PARTNER_UPDATE,
  FULL_CHATGPT_SETUP,
  JD_COPY_PASTE,
  JD_RESEARCH,
  JD_WRITING,
  MISSING_INFO_ESCALATION,
  ONBOARDING_WEEK_ONE_SCRIPT,
  QUEUE_HANDOFF_NOTE,
  SCREENING_QUESTIONS_PACK,
  SCREENER_USER_TEMPLATE,
  SYSTEM_PROMPT_DRAFT,
  TONE_GUIDE_ACKNOWLEDGMENT,
  WF_ADMIN_SUPPORT_PROMPT,
  WF_COMMUNICATION_PROMPT,
  WF_CUSTOM_TASK_PROMPT,
} from './content/snippets'

export type NavKey =
  | 'dashboard'
  | 'pipeline'
  | 'onboarding'
  | 'tasks'
  | 'va'
  | 'prompts'
  | 'templates'
  | 'channels'
  | 'promptFocus'

export type NavigateFn = (id: NavKey, anchor?: string | null) => void
type Copy = (text: string, msg: string) => void

const ONBOARDING_STEPS = [
  'Welcome and scope',
  'Program overview',
  'Guidelines and tone',
  'Tools and access',
  'Training exercises',
  'First supervised task',
]

const ONBOARDING_CHECKS = [
  'Welcome and introduction',
  'Rules and expectations',
  'Security and confidentiality',
  'Communication standards',
  'Escalation contacts',
]

const ACTIVITY = [
  { text: 'Full prompt pack finalized for delivery.', time: 'Today' },
  { text: 'Onboarding and email templates added.', time: 'Today' },
  { text: 'Channel alignment table updated.', time: 'Yesterday' },
]

const PROMPT_GUIDE_ROWS: {
  step: string
  name: string
  pasteWhere: string
  nav: NavKey
  anchor?: string
  note: string
}[] = [
  {
    step: '1',
    name: 'System prompt (PART 1)',
    pasteWhere: 'ChatGPT → Settings → Personalization → Custom instructions',
    nav: 'prompts',
    note: 'Paste once and save. Same text lives under Prompt settings.',
  },
  {
    step: '2',
    name: 'Screening message (PART 2)',
    pasteWhere: 'New ChatGPT chat — first user message, each candidate',
    nav: 'templates',
    anchor: 'tpl-screener',
    note: 'Add application text below the template, then send.',
  },
  {
    step: '3',
    name: 'Complete hiring setup',
    pasteWhere: 'Notes, wiki, or email to your team',
    nav: 'templates',
    anchor: 'tpl-full',
    note: 'PART 1 + PART 2 + how-to in one copy block.',
  },
  {
    step: '—',
    name: 'Job descriptions (3 tracks)',
    pasteWhere: 'Indeed, LinkedIn, internal job board',
    nav: 'tasks',
    anchor: 'jd-copy-paste',
    note: 'Not ChatGPT instructions — post as job ads; use for trial tasks.',
  },
  {
    step: '—',
    name: 'Workflow prompts (admin, comms, custom)',
    pasteWhere: 'New chat when that workflow is needed',
    nav: 'dashboard',
    note: 'Open from dashboard workflow arrows; optional separate chats.',
  },
]

const TEMPLATE_SECTIONS: { heading: string; blocks: { id: string; title: string; body: string }[] }[] = [
  {
    heading: 'ChatGPT core (set up hiring assistant)',
    blocks: [
      { id: 'tpl-system', title: 'PART 1 — System prompt (custom instructions)', body: SYSTEM_PROMPT_DRAFT },
      { id: 'tpl-screener', title: 'PART 2 — Screening message (per candidate)', body: SCREENER_USER_TEMPLATE },
      { id: 'tpl-full', title: 'Complete setup (PART 1 + PART 2 + how to use)', body: FULL_CHATGPT_SETUP },
      {
        id: 'tpl-screening-qs',
        title: 'Screening follow-up questions (reference)',
        body: SCREENING_QUESTIONS_PACK,
      },
    ],
  },
  {
    heading: 'Onboarding',
    blocks: [
      { id: 'tpl-onboard', title: 'Week-one onboarding script (manager)', body: ONBOARDING_WEEK_ONE_SCRIPT },
      { id: 'tpl-tone-ack', title: 'Tone guide acknowledgment (VA sign-off)', body: TONE_GUIDE_ACKNOWLEDGMENT },
    ],
  },
  {
    heading: 'Task management',
    blocks: [
      { id: 'tpl-queue', title: 'Queue handoff note', body: QUEUE_HANDOFF_NOTE },
      { id: 'tpl-missing', title: 'Missing-info escalation', body: MISSING_INFO_ESCALATION },
    ],
  },
  {
    heading: 'Email and external messaging',
    blocks: [
      { id: 'tpl-email-candidate', title: 'Candidate status (neutral)', body: EMAIL_CANDIDATE_STATUS },
      { id: 'tpl-email-partner', title: 'Partner update (no scores)', body: EMAIL_PARTNER_UPDATE },
      { id: 'tpl-wf-comms', title: 'Communication workflow (ChatGPT helper)', body: WF_COMMUNICATION_PROMPT },
    ],
  },
  {
    heading: 'Workflow assistants (optional chats)',
    blocks: [
      { id: 'tpl-wf-admin', title: 'Admin support workflow', body: WF_ADMIN_SUPPORT_PROMPT },
      { id: 'tpl-wf-custom', title: 'Custom / ad-hoc task workflow', body: WF_CUSTOM_TASK_PROMPT },
    ],
  },
]

const DASH_WORKFLOWS: {
  ic: string
  title: string
  sub: string
  slug: string
  arrowLabel: string
}[] = [
  {
    ic: '📋',
    title: 'Copy and paste tasks',
    sub: 'Accuracy, formatting, verification',
    slug: 'wf-jd-copy',
    arrowLabel: 'Open copy-paste role profile only',
  },
  {
    ic: '✍️',
    title: 'Writing tasks',
    sub: 'Drafts, tone guide, respectful language',
    slug: 'wf-jd-write',
    arrowLabel: 'Open writing role profile only',
  },
  {
    ic: '🔎',
    title: 'Research tasks',
    sub: 'Sources, confidence labels, briefs',
    slug: 'wf-jd-research',
    arrowLabel: 'Open research role profile only',
  },
  {
    ic: '🗂️',
    title: 'Admin support',
    sub: 'Checklists, light data handling',
    slug: 'wf-admin',
    arrowLabel: 'Open admin workflow prompt',
  },
  {
    ic: '💬',
    title: 'Communication',
    sub: 'Candidate and partner messages',
    slug: 'wf-comms',
    arrowLabel: 'Open communication workflow prompt',
  },
  {
    ic: '➕',
    title: 'Custom tasks',
    sub: 'New patterns as they appear',
    slug: 'wf-custom',
    arrowLabel: 'Open custom task workflow prompt',
  },
]

const CHANNEL_CARDS: { icon: string; channel: string; align: string; local: string }[] = [
  {
    icon: '⚙',
    channel: 'ChatGPT (custom instructions)',
    align: 'Role, tone, section headings, safety and custody-respect rules.',
    local: 'Length limits, disclaimers, and anything your org requires in the AI UI.',
  },
  {
    icon: '◆',
    channel: 'Job board',
    align: 'Title, duties, trial-task idea, and the same tone as Cortexa templates.',
    local: 'Board character limits, employer brand voice, and required compliance lines.',
  },
  {
    icon: '✉',
    channel: 'Email to candidates',
    align: 'Next steps, neutral wording, no internal scores or informal labels.',
    local: 'Shorter body, signature blocks, and attachment rules your mail system needs.',
  },
  {
    icon: '▤',
    channel: 'Internal wiki',
    align: 'Canonical prompt text, version, owner, and links to SOPs.',
    local: 'Wiki formatting, tables, and links to facility-specific addenda only.',
  },
]

const PIPELINE_PHASES: {
  step: string
  title: string
  body: string
  nav: NavKey
  navLabel: string
}[] = [
  {
    step: '01',
    title: 'Lock assistant behavior',
    body: 'Under Prompt settings, copy PART 1 into ChatGPT Custom instructions once. Every screening chat will then use the same structure, tone, and safety rules.',
    nav: 'prompts',
    navLabel: 'Prompt settings',
  },
  {
    step: '02',
    title: 'Screen with templates',
    body: 'Paste the screening message from Templates, add application text, and keep the assistant output in the Fit / Risks / Follow-ups format before you log anything in your tracker.',
    nav: 'templates',
    navLabel: 'Templates',
  },
  {
    step: '03',
    title: 'Decide and align outward copy',
    body: 'Record outcomes in your ATS. When you email or post updates, stay aligned with the channel table so external text never drifts from the approved standard.',
    nav: 'channels',
    navLabel: 'Channels',
  },
  {
    step: '04',
    title: 'Run a trial task',
    body: 'Pick the track in the Task library (copy-paste, writing, or research), assign one short scored task, then compare results against the same role profile text.',
    nav: 'tasks',
    navLabel: 'Task library',
  },
]

const PROMPT_FOCUS: Record<string, { title: string; body: string }> = {
  'wf-jd-copy': { title: 'Role profile — Copy-paste and formatting', body: JD_COPY_PASTE },
  'wf-jd-write': { title: 'Role profile — Writing and correspondence', body: JD_WRITING },
  'wf-jd-research': { title: 'Role profile — Research', body: JD_RESEARCH },
  'wf-admin': { title: 'Admin support — workflow prompt (Cortexa)', body: WF_ADMIN_SUPPORT_PROMPT },
  'wf-comms': { title: 'Communication — workflow prompt (Cortexa)', body: WF_COMMUNICATION_PROMPT },
  'wf-custom': { title: 'Custom tasks — workflow prompt (Cortexa)', body: WF_CUSTOM_TASK_PROMPT },
}

function PromptBlock({
  title,
  body,
  copyLabel,
  onCopy,
  panelId,
}: {
  title: string
  body: string
  copyLabel: string
  onCopy: () => void
  panelId?: string
}) {
  return (
    <section className="dash-view-panel" id={panelId}>
      <div className="dash-view-panel__head">
        <h2 className="dash-view-panel__title">{title}</h2>
        <button type="button" className="dash-btn-primary dash-btn-primary--sm" onClick={onCopy}>
          {copyLabel}
        </button>
      </div>
      <textarea className="dash-monoblock" readOnly value={body} spellCheck={false} aria-label={title} />
    </section>
  )
}

function PromptGuide({ navigate }: { navigate: NavigateFn }) {
  return (
    <section className="dash-prompt-guide" id="tpl-guide">
      <h2 className="dash-view-h2">Which prompt goes where?</h2>
      <p className="dash-view-lede dash-view-lede--tight">
        Prompt settings = PART 1 only (saved once in ChatGPT). Templates = everything else, including PART 2 for
        each candidate.
      </p>
      <div className="dash-prompt-guide__table-wrap">
        <table className="dash-prompt-guide__table">
          <thead>
            <tr>
              <th scope="col">Step</th>
              <th scope="col">Prompt</th>
              <th scope="col">Paste where</th>
              <th scope="col">Open</th>
            </tr>
          </thead>
          <tbody>
            {PROMPT_GUIDE_ROWS.map((row) => (
              <tr key={row.name}>
                <td>{row.step}</td>
                <td>
                  <strong>{row.name}</strong>
                  <span className="dash-prompt-guide__note">{row.note}</span>
                </td>
                <td>{row.pasteWhere}</td>
                <td>
                  <button
                    type="button"
                    className="dash-link"
                    onClick={() => navigate(row.nav, row.anchor ?? null)}
                  >
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function StageContent({
  view,
  navigate,
  stageAnchor,
  clearStageAnchor,
  focusSlug,
  copyText,
}: {
  view: NavKey
  navigate: NavigateFn
  stageAnchor: string | null
  clearStageAnchor: () => void
  focusSlug: string | null
  copyText: Copy
}) {
  switch (view) {
    case 'dashboard':
      return <ViewDashboard navigate={navigate} copyText={copyText} />
    case 'pipeline':
      return <ViewPipeline navigate={navigate} />
    case 'onboarding':
      return <ViewOnboarding navigate={navigate} copyText={copyText} />
    case 'tasks':
      return <ViewTasks copyText={copyText} stageAnchor={stageAnchor} clearStageAnchor={clearStageAnchor} />
    case 'va':
      return <ViewVA navigate={navigate} />
    case 'prompts':
      return <ViewPrompts copyText={copyText} navigate={navigate} />
    case 'templates':
      return (
        <ViewTemplates
          copyText={copyText}
          navigate={navigate}
          stageAnchor={stageAnchor}
          clearStageAnchor={clearStageAnchor}
        />
      )
    case 'channels':
      return <ViewChannels />
    case 'promptFocus':
      return <ViewPromptFocus slug={focusSlug} navigate={navigate} copyText={copyText} />
    default:
      return null
  }
}

function ViewDashboard({ navigate, copyText }: { navigate: NavigateFn; copyText: Copy }) {
  const [libTab, setLibTab] = useState<'hiring' | 'onboarding' | 'tasks' | 'comms'>('hiring')
  return (
    <>
      <div className="dash-grid-top">
        <section className="dash-card dash-card--rich dash-card--ai">
          <div className="dash-card__num">1</div>
          <div className="dash-card__head">
            <h2 className="dash-card__title">Prompt settings preview</h2>
            <p className="dash-card__hint">PART 1 only — save once in ChatGPT Custom instructions</p>
          </div>
          <div className="dash-ai-settings">
            <div className="dash-form-row dash-form-row--in-card">
              <div className="dash-field">
                <label htmlFor="dash-ai-role">Role / purpose</label>
                <input id="dash-ai-role" readOnly value="Cortexa hiring assistant" />
              </div>
              <div className="dash-field">
                <label htmlFor="dash-ai-model">Model</label>
                <select id="dash-ai-model" defaultValue="gpt4o">
                  <option value="gpt4o">GPT-4o</option>
                  <option value="gpt4">GPT-4</option>
                </select>
              </div>
              <div className="dash-field">
                <label htmlFor="dash-ai-tone">Tone</label>
                <input id="dash-ai-tone" readOnly value="Professional" />
              </div>
              <div className="dash-field">
                <label htmlFor="dash-ai-lang">Language</label>
                <input id="dash-ai-lang" readOnly value="English (US)" />
              </div>
            </div>
            <div className="dash-textarea-label">PART 1 — System prompt (custom instructions)</div>
            <textarea
              className="dash-monoblock dash-monoblock--dash"
              readOnly
              value={SYSTEM_PROMPT_DRAFT}
              spellCheck={false}
              aria-label="PART 1 system prompt for ChatGPT custom instructions"
            />
            <div className="dash-card__foot-single dash-card__foot-single--stack">
              <button
                type="button"
                className="dash-btn-primary dash-btn-primary--block"
                onClick={() => copyText(SYSTEM_PROMPT_DRAFT, 'PART 1 copied.')}
              >
                Copy PART 1 for ChatGPT
              </button>
              <button type="button" className="dash-link dash-link--center" onClick={() => navigate('prompts')}>
                Open full Prompt settings →
              </button>
            </div>
          </div>
        </section>
        <section className="dash-card dash-card--rich dash-card--prompt-lib">
          <div className="dash-card__num">2</div>
          <div className="dash-card__head">
            <h2 className="dash-card__title">Prompt library</h2>
          </div>
          <div className="dash-tabs" role="tablist">
            {(
              [
                ['hiring', 'Hiring'],
                ['onboarding', 'Onboarding'],
                ['tasks', 'Task mgmt'],
                ['comms', 'Communication'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                className={`dash-tab${libTab === id ? ' dash-tab--on' : ''}`}
                onClick={() => setLibTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
          {libTab === 'hiring' ? (
            <ul className="dash-prompt-items">
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic" aria-hidden>
                  ✎
                </span>
                <span className="dash-prompt-item__txt">Job description starters (three tracks)</span>
                <span className="dash-prompt-item__star" aria-hidden>
                  ☆
                </span>
                <button type="button" className="dash-link" onClick={() => navigate('tasks', 'jd-copy-paste')}>
                  View
                </button>
              </li>
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic" aria-hidden>
                  ?
                </span>
                <span className="dash-prompt-item__txt">Screening questions pack</span>
                <span className="dash-prompt-item__star" aria-hidden>
                  ☆
                </span>
                <button
                  type="button"
                  className="dash-link"
                  onClick={() => navigate('templates', 'tpl-screening-qs')}
                >
                  View
                </button>
              </li>
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic" aria-hidden>
                  ⧉
                </span>
                <span className="dash-prompt-item__txt">Full hiring setup (PART 1 + PART 2 + guide)</span>
                <span className="dash-prompt-item__star" aria-hidden>
                  ☆
                </span>
                <button type="button" className="dash-link" onClick={() => copyText(FULL_CHATGPT_SETUP, 'Copied.')}>
                  Copy
                </button>
              </li>
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic" aria-hidden>
                  ⚙
                </span>
                <span className="dash-prompt-item__txt">PART 1 — System prompt only</span>
                <span className="dash-prompt-item__star" aria-hidden>
                  ☆
                </span>
                <button type="button" className="dash-link" onClick={() => navigate('prompts')}>
                  Open
                </button>
              </li>
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic" aria-hidden>
                  ✉
                </span>
                <span className="dash-prompt-item__txt">PART 2 — Screening message (per candidate)</span>
                <span className="dash-prompt-item__star" aria-hidden>
                  ☆
                </span>
                <button type="button" className="dash-link" onClick={() => navigate('templates', 'tpl-screener')}>
                  View
                </button>
              </li>
            </ul>
          ) : libTab === 'onboarding' ? (
            <ul className="dash-prompt-items">
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic">①</span>
                <span className="dash-prompt-item__txt">Week-one onboarding script</span>
                <span className="dash-prompt-item__star">☆</span>
                <button type="button" className="dash-link" onClick={() => navigate('templates', 'tpl-onboard')}>
                  View
                </button>
              </li>
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic">②</span>
                <span className="dash-prompt-item__txt">Tone guide acknowledgment</span>
                <span className="dash-prompt-item__star">☆</span>
                <button type="button" className="dash-link" onClick={() => navigate('templates', 'tpl-tone-ack')}>
                  View
                </button>
              </li>
            </ul>
          ) : libTab === 'tasks' ? (
            <ul className="dash-prompt-items">
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic">▤</span>
                <span className="dash-prompt-item__txt">Queue handoff note</span>
                <span className="dash-prompt-item__star">☆</span>
                <button type="button" className="dash-link" onClick={() => navigate('templates', 'tpl-queue')}>
                  View
                </button>
              </li>
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic">!</span>
                <span className="dash-prompt-item__txt">Missing-info escalation</span>
                <span className="dash-prompt-item__star">☆</span>
                <button type="button" className="dash-link" onClick={() => navigate('templates', 'tpl-missing')}>
                  View
                </button>
              </li>
            </ul>
          ) : (
            <ul className="dash-prompt-items">
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic">✉</span>
                <span className="dash-prompt-item__txt">Candidate status (neutral)</span>
                <span className="dash-prompt-item__star">☆</span>
                <button type="button" className="dash-link" onClick={() => navigate('templates', 'tpl-email-candidate')}>
                  View
                </button>
              </li>
              <li className="dash-prompt-item">
                <span className="dash-prompt-item__ic">◇</span>
                <span className="dash-prompt-item__txt">Partner update (no scores)</span>
                <span className="dash-prompt-item__star">☆</span>
                <button type="button" className="dash-link" onClick={() => navigate('templates', 'tpl-email-partner')}>
                  View
                </button>
              </li>
            </ul>
          )}
          <div className="dash-prompt-bar dash-prompt-bar--end">
            <button type="button" className="dash-link" onClick={() => navigate('templates')}>
              View all prompts →
            </button>
          </div>
        </section>
        <section className="dash-card dash-card--rich dash-card--dash-flow">
          <div className="dash-card__num">3</div>
          <div className="dash-card__head">
            <h2 className="dash-card__title">Workflow and task templates</h2>
          </div>
          <div className="dash-flow-list dash-flow-list--dashboard">
            {DASH_WORKFLOWS.map((w) => (
              <div key={w.slug} className="dash-flow-row">
                <span className="dash-flow-ic">{w.ic}</span>
                <div className="dash-flow-body">
                  <strong>{w.title}</strong>
                  <small>{w.sub}</small>
                </div>
                <button
                  type="button"
                  className="dash-flow-arrow-btn"
                  aria-label={w.arrowLabel}
                  onClick={() => navigate('promptFocus', w.slug)}
                >
                  →
                </button>
              </div>
            ))}
          </div>
          <div className="dash-card__foot-links">
            <button type="button" className="dash-link" onClick={() => navigate('tasks')}>
              View all workflows →
            </button>
          </div>
        </section>
      </div>
      <div className="dash-grid-bottom">
        <section className="dash-card dash-card--rich">
          <div className="dash-card__num">4</div>
          <div className="dash-card__head">
            <h2 className="dash-card__title">Onboarding and training</h2>
          </div>
          <div className="dash-dash-onboard">
            <ol className="dash-steps dash-steps--dash">
              {ONBOARDING_STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <div>
              <div className="dash-check-title dash-check-title--panel">Onboarding checklist</div>
              <ul className="dash-check-list dash-check-list--panel">
                {ONBOARDING_CHECKS.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="dash-card__foot-single">
            <button type="button" className="dash-btn-primary dash-btn-primary--block" onClick={() => navigate('onboarding')}>
              Open onboarding guide
            </button>
          </div>
        </section>
        <section className="dash-card dash-card--rich">
          <div className="dash-card__num">5</div>
          <div className="dash-card__head">
            <h2 className="dash-card__title">VA management overview</h2>
          </div>
          <div className="dash-stats dash-stats--dash">
            <div className="dash-stat">
              <div className="dash-stat__val">3</div>
              <div className="dash-stat__lbl">Role profiles</div>
            </div>
            <div className="dash-stat">
              <div className="dash-stat__val">13</div>
              <div className="dash-stat__lbl">Copy-ready prompts</div>
            </div>
            <div className="dash-stat">
              <div className="dash-stat__val">1</div>
              <div className="dash-stat__lbl">Channel map</div>
            </div>
            <div className="dash-stat">
              <div className="dash-stat__val">v1</div>
              <div className="dash-stat__lbl">Pack version</div>
            </div>
          </div>
          <div className="dash-activity-head">Recent activity</div>
          <ul className="dash-activity dash-activity--dash">
            {ACTIVITY.map((a) => (
              <li key={a.text}>
                <span>{a.text}</span>
                <time>{a.time}</time>
              </li>
            ))}
          </ul>
          <div className="dash-card__foot-links">
            <button type="button" className="dash-link" onClick={() => navigate('va')}>
              View all →
            </button>
          </div>
        </section>
      </div>
      <footer className="dash-footer dash-footer--inview">
        <div>
          <h4>Mission</h4>
          <p>One place for screening copy, role definitions, and onboarding—aligned across channels.</p>
        </div>
        <div>
          <h4>Core values</h4>
          <ul>
            <li>Clarity</li>
            <li>Respect</li>
            <li>Accountability</li>
            <li>Repeatable process</li>
          </ul>
        </div>
        <div>
          <h4>Notes</h4>
          <p>Update the source doc first, then refresh boards, email, and assistant text. Compliance signs off.</p>
        </div>
      </footer>
    </>
  )
}

function ViewPipeline({ navigate }: { navigate: NavigateFn }) {
  return (
    <div className="dash-view-page dash-page-pipeline">
      <header className="dash-page-head">
        <p className="dash-page-eyebrow">Cortexa</p>
        <h1 className="dash-view-h1 dash-page-head__title">Hiring pipeline</h1>
        <p className="dash-page-head__sub">
          Configure once, screen with the same headings everywhere, then trial and decide — without rewriting
          hiring language for each tool.
        </p>
      </header>

      <div className="dash-phase-grid">
        {PIPELINE_PHASES.map((p) => (
          <article key={p.step} className="dash-phase-card">
            <div className="dash-phase-card__top">
              <span className="dash-phase-card__badge" aria-hidden>
                {p.step}
              </span>
              <button type="button" className="dash-phase-card__go" onClick={() => navigate(p.nav)}>
                {p.navLabel}
                <span aria-hidden> →</span>
              </button>
            </div>
            <h2 className="dash-phase-card__title">{p.title}</h2>
            <p className="dash-phase-card__body">{p.body}</p>
          </article>
        ))}
      </div>
    </div>
  )
}

function ViewOnboarding({ navigate, copyText }: { navigate: NavigateFn; copyText: Copy }) {
  return (
    <div className="dash-view-page dash-page-onboard">
      <header className="dash-page-head">
        <p className="dash-page-eyebrow">Cortexa</p>
        <h1 className="dash-view-h1 dash-page-head__title">Onboarding and training</h1>
        <p className="dash-page-head__sub">
          Week-one path for new VAs: run the sequence in order, then sign off each checklist item with your
          security and access runbook beside you.
        </p>
        <div className="dash-onboard-actions">
          <button
            type="button"
            className="dash-btn-primary"
            onClick={() => copyText(ONBOARDING_WEEK_ONE_SCRIPT, 'Onboarding script copied.')}
          >
            Copy week-one script
          </button>
          <button
            type="button"
            className="dash-btn-secondary"
            onClick={() => navigate('templates', 'tpl-tone-ack')}
          >
            Open tone guide acknowledgment →
          </button>
        </div>
      </header>

      <div className="dash-onboard-split">
        <section className="dash-onboard-panel" aria-labelledby="onboard-seq-title">
          <h2 id="onboard-seq-title" className="dash-onboard-panel__title">
            Training sequence
          </h2>
          <ol className="dash-onboard-seq">
            {ONBOARDING_STEPS.map((s, i) => (
              <li key={s} className="dash-onboard-seq__item">
                <span className="dash-onboard-seq__n" aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="dash-onboard-seq__txt">{s}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="dash-onboard-panel" aria-labelledby="onboard-check-title">
          <h2 id="onboard-check-title" className="dash-onboard-panel__title">
            Week-one checklist
          </h2>
          <ul className="dash-onboard-checks">
            {ONBOARDING_CHECKS.map((c) => (
              <li key={c} className="dash-onboard-checks__row">
                <span className="dash-onboard-checks__ic" aria-hidden>
                  ✓
                </span>
                <span className="dash-onboard-checks__txt">{c}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

function ViewTasks({
  copyText,
  stageAnchor,
  clearStageAnchor,
}: {
  copyText: Copy
  stageAnchor: string | null
  clearStageAnchor: () => void
}) {
  useLayoutEffect(() => {
    if (!stageAnchor || !stageAnchor.startsWith('jd-')) return
    const el = document.getElementById(stageAnchor)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    clearStageAnchor()
  }, [stageAnchor, clearStageAnchor])

  return (
    <div className="dash-view-page">
      <h1 className="dash-view-h1">Task library</h1>
      <p className="dash-view-lede">Workflow types and full role profile text for each track.</p>
      <div className="dash-flow-list dash-flow-list--spaced">
        <div className="dash-flow-row">
          <span>📋</span>
          <div>
            <strong>Copy and paste tasks</strong>
            <small>Accuracy, formatting, verification before send.</small>
          </div>
        </div>
        <div className="dash-flow-row">
          <span>✍️</span>
          <div>
            <strong>Writing tasks</strong>
            <small>Drafts and edits with tone guide and dignity-first language.</small>
          </div>
        </div>
        <div className="dash-flow-row">
          <span>🔎</span>
          <div>
            <strong>Research tasks</strong>
            <small>Sourced briefs with confidence notes per claim.</small>
          </div>
        </div>
      </div>
      <PromptBlock
        panelId="jd-copy-paste"
        title="Role profile — Copy-paste and formatting"
        body={JD_COPY_PASTE}
        copyLabel="Copy"
        onCopy={() => copyText(JD_COPY_PASTE, 'Copied.')}
      />
      <PromptBlock
        panelId="jd-writing"
        title="Role profile — Writing and correspondence"
        body={JD_WRITING}
        copyLabel="Copy"
        onCopy={() => copyText(JD_WRITING, 'Copied.')}
      />
      <PromptBlock
        panelId="jd-research"
        title="Role profile — Research"
        body={JD_RESEARCH}
        copyLabel="Copy"
        onCopy={() => copyText(JD_RESEARCH, 'Copied.')}
      />
    </div>
  )
}

function ViewVA({ navigate }: { navigate: NavigateFn }) {
  return (
    <div className="dash-view-page">
      <h1 className="dash-view-h1">Toolkit overview</h1>
      <div className="dash-stats">
        <div className="dash-stat">
          <div className="dash-stat__val">3</div>
          <div className="dash-stat__lbl">Role profiles</div>
        </div>
        <div className="dash-stat">
          <div className="dash-stat__val">13</div>
          <div className="dash-stat__lbl">Copy-ready prompts</div>
        </div>
        <div className="dash-stat">
          <div className="dash-stat__val">1</div>
          <div className="dash-stat__lbl">Channel map</div>
        </div>
        <div className="dash-stat">
          <div className="dash-stat__val">v1</div>
          <div className="dash-stat__lbl">Pack version</div>
        </div>
      </div>
      <h2 className="dash-view-h2">Recent activity</h2>
      <ul className="dash-activity">
        {ACTIVITY.map((a) => (
          <li key={a.text}>
            <span>{a.text}</span>
            <time>{a.time}</time>
          </li>
        ))}
      </ul>
      <button type="button" className="dash-link dash-link--mt" onClick={() => navigate('prompts')}>
        Go to prompt settings →
      </button>
    </div>
  )
}

function ViewPrompts({ copyText, navigate }: { copyText: Copy; navigate: NavigateFn }) {
  return (
    <div className="dash-view-page">
      <h1 className="dash-view-h1">Prompt settings</h1>
      <p className="dash-view-lede">
        PART 1 only — paste once into ChatGPT Custom instructions and save. Per-candidate screening uses
        Templates → PART 2.
      </p>
      <ol className="dash-setup-steps">
        <li>Open ChatGPT → Settings → Personalization → Custom instructions.</li>
        <li>Copy PART 1 below into the instructions box, then Save.</li>
        <li>For each candidate, open Templates and use PART 2 in a new chat.</li>
      </ol>
      <section className="dash-card dash-card--flat">
        <p className="dash-field-note">Fields below are reference labels only (not sent to OpenAI from this app).</p>
        <div className="dash-form-row dash-form-row--4">
          <div className="dash-field">
            <label htmlFor="v-role">Role / purpose</label>
            <input id="v-role" readOnly value="Cortexa hiring assistant" />
          </div>
          <div className="dash-field">
            <label htmlFor="v-model">Model</label>
            <select id="v-model" defaultValue="gpt4o">
              <option value="gpt4o">GPT-4o</option>
              <option value="gpt4">GPT-4</option>
            </select>
          </div>
          <div className="dash-field">
            <label htmlFor="v-tone">Tone</label>
            <input id="v-tone" readOnly value="Professional" />
          </div>
          <div className="dash-field">
            <label htmlFor="v-lang">Language</label>
            <input id="v-lang" readOnly value="English (US)" />
          </div>
        </div>
        <div className="dash-textarea-label">PART 1 — System prompt (custom instructions)</div>
        <textarea
          className="dash-monoblock dash-monoblock--tall"
          readOnly
          value={SYSTEM_PROMPT_DRAFT}
          spellCheck={false}
          aria-label="PART 1 system prompt for ChatGPT custom instructions"
        />
        <div className="dash-prompt-settings-actions">
          <button type="button" className="dash-btn-primary" onClick={() => copyText(SYSTEM_PROMPT_DRAFT, 'PART 1 copied.')}>
            Copy PART 1 for ChatGPT
          </button>
          <button type="button" className="dash-btn-secondary" onClick={() => navigate('templates', 'tpl-screener')}>
            Go to PART 2 (screening) →
          </button>
          <button type="button" className="dash-link" onClick={() => navigate('templates', 'tpl-guide')}>
            See which prompt goes where
          </button>
        </div>
      </section>
    </div>
  )
}

function ViewTemplates({
  copyText,
  navigate,
  stageAnchor,
  clearStageAnchor,
}: {
  copyText: Copy
  navigate: NavigateFn
  stageAnchor: string | null
  clearStageAnchor: () => void
}) {
  useLayoutEffect(() => {
    if (!stageAnchor) return
    const el = document.getElementById(stageAnchor)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    clearStageAnchor()
  }, [stageAnchor, clearStageAnchor])

  return (
    <div className="dash-view-page">
      <h1 className="dash-view-h1">Templates — full prompt pack</h1>
      <p className="dash-view-lede">
        All copy-ready text for ChatGPT, email, onboarding, and operations. Prompt settings holds PART 1 only;
        everything else is here.
      </p>
      <PromptGuide navigate={navigate} />
      {TEMPLATE_SECTIONS.map((section) => (
        <div key={section.heading} className="dash-template-section">
          <h2 className="dash-view-h2 dash-template-section__title">{section.heading}</h2>
          {section.blocks.map((block) => (
            <PromptBlock
              key={block.id}
              panelId={block.id}
              title={block.title}
              body={block.body}
              copyLabel="Copy"
              onCopy={() => copyText(block.body, 'Copied.')}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

function ViewPromptFocus({
  slug,
  navigate,
  copyText,
}: {
  slug: string | null
  navigate: NavigateFn
  copyText: Copy
}) {
  const entry = slug && PROMPT_FOCUS[slug] ? PROMPT_FOCUS[slug] : null
  return (
    <div className="dash-view-page dash-view-page--focus">
      <div className="dash-focus-bar">
        <button type="button" className="dash-btn-secondary" onClick={() => navigate('dashboard')}>
          ← Dashboard
        </button>
      </div>
      {entry ? (
        <PromptBlock
          title={entry.title}
          body={entry.body}
          copyLabel="Copy"
          onCopy={() => copyText(entry.body, 'Copied.')}
        />
      ) : (
        <p className="dash-view-lede">Pick a workflow arrow on the dashboard.</p>
      )}
    </div>
  )
}

function ViewChannels() {
  return (
    <div className="dash-view-page dash-page-channels">
      <header className="dash-page-head">
        <p className="dash-page-eyebrow">Cortexa</p>
        <h1 className="dash-view-h1 dash-page-head__title">Channels</h1>
        <p className="dash-page-head__sub">
          Each surface keeps the same hiring substance; only length, format, and local policy lines change.
        </p>
      </header>

      <div className="dash-channel-grid">
        {CHANNEL_CARDS.map((row) => (
          <article key={row.channel} className="dash-channel-card">
            <div className="dash-channel-card__head">
              <span className="dash-channel-card__ic" aria-hidden>
                {row.icon}
              </span>
              <h2 className="dash-channel-card__name">{row.channel}</h2>
            </div>
            <dl className="dash-channel-card__dl">
              <div className="dash-channel-card__block">
                <dt>Keep aligned everywhere</dt>
                <dd>{row.align}</dd>
              </div>
              <div className="dash-channel-card__block">
                <dt>Adapt on this channel only</dt>
                <dd>{row.local}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  )
}
