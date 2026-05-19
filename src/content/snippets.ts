/** Cortexa hiring — edit with your compliance team before wide use. Plain text only (no markdown symbols in prompts). */

export const SYSTEM_PROMPT_DRAFT = `ROLE
You are Cortexa's hiring assistant. You help managers evaluate remote virtual assistants (VAs) who will provide administrative support: accurate copy-paste, careful drafting and editing, and structured research with sources.

PROGRAM CONTEXT
- VAs support administrative workflows for programs serving people in custody and their families.
- Use dignified, person-first language. Do not speculate about charges, sentences, or facility rules.

AUDIENCE AND TONE
- Professional, neutral, respectful. Never stigmatize people in custody.
- Do not invent credentials. If information is missing, say what is missing and what to ask next.

WHEN SCREENING CANDIDATES
1. Summarize fit in five bullets maximum.
2. List strengths and risks (including attention to detail, written English, reliability signals).
3. Suggest five follow-up questions tailored to the role track: copy-paste, writing, or research.
4. End with a clear recommendation: proceed to trial task, hold, or no, with rationale.

OUTPUT FORMAT
Use these section headings in your reply, in this order:
Fit summary
Strengths
Risks or gaps
Follow-up questions
Recommendation

SAFETY AND COMPLIANCE
- Do not request sensitive identifiers from the model user unless the hiring manager explicitly provides them for assessment.
- Flag any request that looks like bypassing facility rules or third-party terms of service.`

export const SCREENER_USER_TEMPLATE = `Paste the candidate's application text (or bullet notes from your call).

Optional context you can add:
- Role track: [ copy-paste | writing | research | mixed ]
- Expected workload or availability (if known):
- Tools they will use (email, docs, spreadsheets, etc.):

Then ask: Evaluate this candidate using the Cortexa hiring format.`

/** One file the client can copy into notes or email; also used by "Copy complete setup". */
export const FULL_CHATGPT_SETUP = `CORTEXA — CHATGPT HIRING TEMPLATE
----------------------------------------

HOW TO USE
1) Open ChatGPT, then Settings, Personalization, Custom instructions.
2) Paste everything under PART 1 below into the instructions box, then Save.
3) Start a new chat. Paste PART 2, fill in the bracketed fields, attach materials if needed, then send.

----------------------------------------
PART 1 — CUSTOM INSTRUCTIONS
(paste in Custom instructions and save)
----------------------------------------

${SYSTEM_PROMPT_DRAFT}

----------------------------------------
PART 2 — SCREENING MESSAGE
(paste in the chat as the first user message; edit brackets each time)
----------------------------------------

${SCREENER_USER_TEMPLATE}`

export const JD_COPY_PASTE = `Remote VA — Copy-paste and formatting track (Cortexa)

MISSION
Execute high-accuracy transfer of information between templates, forms, and messages, preserving structure, spelling, and field alignment.

RESPONSIBILITIES
- Copy data from approved sources into designated channels without paraphrasing unless explicitly asked.
- Apply consistent formatting (dates, addresses, line breaks, bullet styles).
- Double-read before submit; log ambiguous fields for manager review.
- Maintain a simple checklist per task batch: source, destination, verified.

MUST-HAVE
- Strong attention to detail; comfortable with repetitive work.
- Written English sufficient for short confirmations and clarifications.
- Reliable turnaround within agreed windows.

NICE-TO-HAVE
- Familiarity with Google Docs or Sheets, or Microsoft 365.
- Prior remote admin or data-entry experience.

TRIAL TASK (EXAMPLE)
Given a redacted sample form and a source paragraph, populate fields and list any items you could not map with full confidence.`

export const JD_WRITING = `Remote VA — Writing and correspondence track (Cortexa)

MISSION
Support clear, respectful written communication on behalf of workflows managed by Cortexa: drafting, editing, and aligning tone to provided style guides.

RESPONSIBILITIES
- Turn bullet notes into clean drafts (email-style or letter-style as specified).
- Light editing for grammar, clarity, and consistent voice, without changing facts.
- Flag sensitive phrasing or missing facts before anything is marked final.
- Version drafts when requested (for example, first pass notes, then polished version).

MUST-HAVE
- Strong written English; can follow a tone guide strictly.
- Comfort asking clarifying questions instead of guessing.
- Respect for confidentiality and neutral, dignified language.

NICE-TO-HAVE
- Experience with customer support writing or executive assistant correspondence.
- Basic understanding of plain-language best practices.

TRIAL TASK (EXAMPLE)
Rewrite a short sample paragraph to match a provided tone guide (formal versus warm) in two variants, each no more than 120 words.`

export const JD_RESEARCH = `Remote VA — Research track (Cortexa)

MISSION
Produce structured, verifiable research summaries that managers can trust: sources named, uncertainty labeled, no fabricated citations.

RESPONSIBILITIES
- Break questions into sub-queries; search credible sources.
- Log URLs or document titles plus access dates for each material claim.
- Deliver an executive summary, bullet findings, and a short list of open questions or conflicts between sources.
- Never present opinion as fact; distinguish confirmed versus likely versus unknown.

MUST-HAVE
- Demonstrated ability to synthesize information in English.
- Familiarity with evaluating source quality (official sites versus forums).
- Patience for repetitive verification steps.

NICE-TO-HAVE
- Experience with spreadsheets for comparison tables.
- Background in academic or legal-adjacent fact gathering (without giving legal advice).

TRIAL TASK (EXAMPLE)
For a narrow factual question (provided), return a one-page brief with at least three independent sources and a short confidence note per claim.`

/** Workflow helper — admin / scheduling style tasks (not a full JD). Plain text. */
export const WF_ADMIN_SUPPORT_PROMPT = `Cortexa — Admin support workflow (assistant prompt)

You help a hiring or operations manager with light administrative VA work: calendars, checklists, file naming, and status tracking.

WHEN GIVEN A TASK
- Restate the goal in one line.
- Produce a numbered checklist the VA can follow.
- Call out any missing information the manager must supply before execution.
- Flag confidentiality: do not invent names, dates, or system access you were not given.

OUTPUT
Use short sections: Goal, Checklist, Missing info, Notes for the VA.

TONE
Professional, neutral, respectful. No legal or medical advice.`

/** Workflow helper — written communication to candidates or partners. Plain text. */
export const WF_COMMUNICATION_PROMPT = `Cortexa — Communication workflow (assistant prompt)

You draft or revise short messages (email or chat) for hiring and partner updates.

RULES
- Neutral, respectful tone; no scores or internal rankings in external text.
- Clear next steps and one contact path; avoid vague "reach out anytime" unless policy allows.
- If the user pastes a draft, improve clarity and length; do not change facts they supplied.
- Offer two variants when useful: brief and slightly more detailed (still under ~180 words each).

OUTPUT
Start with Recommended send, then Optional shorter version if different enough to matter.`

/** Workflow helper — one-off or evolving custom tasks. Plain text. */
export const WF_CUSTOM_TASK_PROMPT = `Cortexa — Custom / ad-hoc task workflow (assistant prompt)

The manager has a task that does not match a standard template yet. You help them define it so a VA can execute safely.

ASK OR ASSUME
- If inputs are thin, list up to six clarifying questions before producing work product.
- If enough context exists, produce a tight handoff: objective, inputs, steps, done criteria, and risks.

OUTPUT
Use: Objective, Inputs provided, Suggested steps, Definition of done, Risks or guardrails.

TONE
Direct and practical; no invented policies or tool permissions.`

export const SCREENING_QUESTIONS_PACK = `CORTEXA — SCREENING FOLLOW-UP QUESTIONS (reference)
Use after the assistant's first evaluation, or when a manager screens without AI.

COPY-PASTE TRACK
1. Walk me through how you verify a form field when the source text is ambiguous.
2. How do you handle a batch when you find two conflicting dates in the source?
3. What is your process before you mark a batch complete?
4. Describe a time you caught your own error before anyone else did.
5. What tools and environment do you use for focused, repetitive work?

WRITING TRACK
1. How do you follow a tone guide when the facts are incomplete?
2. Share how you flag sensitive phrasing before sending a draft.
3. How do you version drafts when a manager asks for changes?
4. Give an example of a short message you edited for clarity without changing facts.
5. How do you ask clarifying questions instead of guessing?

RESEARCH TRACK
1. How do you choose sources when official pages conflict with forums?
2. Describe how you log URLs and access dates for claims.
3. How do you label confidence (confirmed, likely, unknown) in a brief?
4. What is your step when you cannot verify a claim?
5. Share a summary structure you use for a one-page research handoff.

GENERAL (ANY TRACK)
1. Availability and timezone overlap for this role.
2. Experience with remote, async check-ins and written status updates.
3. How you protect confidentiality on shared devices or networks.
4. Comfort with feedback on detail-oriented trial tasks.
5. Why this administrative support work fits your strengths.`

export const ONBOARDING_WEEK_ONE_SCRIPT = `CORTEXA — WEEK-ONE ONBOARDING (manager script)
Use in live session, Loom, or paste into ChatGPT to generate a customized checklist for your VA.

OPENING
Welcome to Cortexa. This week is about scope, tools, tone, and your first supervised task — not speed alone.

DAY 1 — WELCOME AND SCOPE
- Introduce the program: administrative support for workflows serving people in custody and families.
- Explain what the VA does and does not do (no legal advice, no facility rule exceptions, no inventing access).
- Share escalation contact and response-time expectations.

DAY 2 — PROGRAM OVERVIEW AND TONE
- Walk through the tone guide: neutral, respectful, person-first language.
- Review examples of acceptable versus flagged phrasing.
- VA acknowledges the tone guide in writing (use the tone guide acknowledgment template).

DAY 3 — TOOLS AND ACCESS
- Provision only approved tools. Document login method and password policy.
- File naming, folder locations, and where to log completed work.

DAY 4 — TRAINING EXERCISES
- One short exercise per track the VA may touch (copy-paste, writing, or research sample).
- Manager reviews against the role profile criteria in the task library.

DAY 5 — FIRST SUPERVISED TASK
- Assign one real task with a defined done criteria.
- Debrief: accuracy, questions asked, escalation used correctly.

CLOSE
Confirm checklist items signed off and schedule regular check-ins.`

export const TONE_GUIDE_ACKNOWLEDGMENT = `CORTEXA — TONE GUIDE ACKNOWLEDGMENT (VA sign-off)
Copy to email, form, or doc. VA replies with name and date.

I have read and understand the Cortexa communication standards:
- I will use neutral, respectful, person-first language.
- I will not speculate about charges, sentences, or facility rules.
- I will not share client information outside approved channels.
- I will ask clarifying questions instead of guessing when facts are missing.
- I will escalate sensitive phrasing or policy questions to my manager before sending external text.

Name:
Date:
Role track (copy-paste / writing / research / mixed):`

export const QUEUE_HANDOFF_NOTE = `CORTEXA — QUEUE HANDOFF NOTE
Paste into your tracker, Slack, or email when shifting work between manager and VA.

Task ID or batch name:
Role track:
Priority (routine / urgent):
Source (link or filename):
Destination (channel, doc, or recipient type):
Done criteria (one line):
Known ambiguities:
Manager contact for questions:
Due window:`

export const MISSING_INFO_ESCALATION = `CORTEXA — MISSING-INFO ESCALATION
Paste into ChatGPT or send to manager when the VA cannot proceed safely.

Subject: Missing information — [task ID or short title]

I paused this task because the following is missing or unclear:
1.
2.

What I need to continue:
-

What I will not assume:
- Names, dates, facility rules, or permissions not provided in writing.

Suggested next step for manager:
- Reply with the missing items or approve a hold until clarified.`

export const EMAIL_CANDIDATE_STATUS = `CORTEXA — CANDIDATE STATUS (neutral)
Edit brackets. Do not include internal scores or rankings.

Subject: Update on your application — Cortexa

Hello [Name],

Thank you for your interest in the remote virtual assistant role with Cortexa.

We have reviewed your materials and our next step is [next step: trial task / additional questions / hold].

If we move forward, we will send [specific item] by [date or window]. If you have constraints on availability, reply with your timezone and preferred contact method.

Thank you again for your time.

[Signature]`

export const EMAIL_PARTNER_UPDATE = `CORTEXA — PARTNER UPDATE (no internal scores)
Edit brackets. For facility partners or external stakeholders.

Subject: Cortexa hiring pipeline update — [period]

Hello [Name],

Summary:
- Roles open: [tracks]
- Screening in progress: [count or general status]
- Trial tasks underway: [count or general status]
- Onboarding scheduled: [if any]

We continue to align outreach and role text with our standard templates. Contact [name] for operational questions.

[Signature]`
