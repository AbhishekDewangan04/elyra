import { db } from "@/lib/db";

export const STARTER_PROMPTS = [
  {
    title: "Turn messy notes into action items",
    text: "Read these notes and extract: 1) key decisions made, 2) open questions, and 3) next actions with clear owners.",
    category: "Work",
  },
  {
    title: "Prep a 1:1 meeting agenda",
    text: "Help me structure a focused 25-minute 1:1 agenda around these updates, blockers, and feedback topics.",
    category: "Work",
  },
  {
    title: "Summarize a long thread for leadership",
    text: "Summarize this email or Slack thread into 3 bullet points: context, decision needed, and recommended next step.",
    category: "Work",
  },
  {
    title: "Write a clear project status update",
    text: "Turn these rough bullet points into a concise weekly status update with On Track / At Risk status, wins, and blockers.",
    category: "Work",
  },
  {
    title: "Run a quick project pre-mortem",
    text: "Here is my project plan. List the top 5 ways this could slip or fail and one practical mitigation for each.",
    category: "Work",
  },
  {
    title: "Turn a vague goal into milestones",
    text: "Break this 6-week work goal into weekly milestones with clear deliverables and a realistic definition of done.",
    category: "Work",
  },
  {
    title: "Draft a crisp product spec outline",
    text: "Create a 1-page product brief from these notes covering problem, users, scope, non-goals, and success metrics.",
    category: "Work",
  },
  {
    title: "Push back on scope politely",
    text: "Draft a short, constructive reply explaining why this new request does not fit the current sprint and offering two alternatives.",
    category: "Work",
  },
  {
    title: "Explain a complex topic simply",
    text: "Explain this concept in plain language with one concrete everyday example and zero jargon.",
    category: "Study",
  },
  {
    title: "Quiz me on my notes",
    text: "Turn these study notes into 5 short-answer practice questions, then wait for my answers before grading.",
    category: "Study",
  },
  {
    title: "Create spaced-repetition flashcards",
    text: "Convert this chapter or set of notes into 10 concise question-and-answer flashcards focused on core principles.",
    category: "Study",
  },
  {
    title: "Build a 7-day exam study plan",
    text: "I have an exam on these topics in 7 days. Build a realistic daily study schedule with active recall and review blocks.",
    category: "Study",
  },
  {
    title: "Find gaps in my understanding",
    text: "Here is my explanation of a topic. Point out what I got right, what is missing, and any subtle misconceptions.",
    category: "Study",
  },
  {
    title: "Compare two concepts side by side",
    text: "Compare these two concepts in a clear table covering how they work, when to use each, and common pitfalls.",
    category: "Study",
  },
  {
    title: "Summarize a research paper clearly",
    text: "Break down this paper into research question, method, key findings, limitations, and why it matters.",
    category: "Study",
  },
  {
    title: "Give me a memorable analogy",
    text: "Explain how this system or theory works using a vivid real-world analogy, then map each part of the analogy back.",
    category: "Study",
  },
  {
    title: "Tighten a draft without losing voice",
    text: "Edit this draft to cut filler by 30% while keeping my natural tone and key points intact.",
    category: "Writing",
  },
  {
    title: "Write a calm, clear follow-up",
    text: "Draft a polite, direct follow-up message nudging on this overdue reply without sounding pushy.",
    category: "Writing",
  },
  {
    title: "Rewrite for three different audiences",
    text: "Rewrite this message in three versions: one for executives, one for teammates, and one for customers.",
    category: "Writing",
  },
  {
    title: "Give me 5 sharper headlines",
    text: "Read this article or post and suggest 5 clear, curiosity-sparking headlines without clickbait.",
    category: "Writing",
  },
  {
    title: "Turn bullet points into a smooth post",
    text: "Turn these rough bullets into a cohesive, engaging short post with a strong opening hook and clear takeaway.",
    category: "Writing",
  },
  {
    title: "Fix awkward phrasing and flow",
    text: "Polish the rhythm, transitions, and clarity of this paragraph while keeping every fact and my intended meaning.",
    category: "Writing",
  },
  {
    title: "Say no gracefully",
    text: "Write a warm, respectful decline to this invitation or request that leaves the relationship intact.",
    category: "Writing",
  },
  {
    title: "Outline a persuasive argument",
    text: "Structure a clear 4-part argument for this viewpoint, including the strongest counterargument and how to address it.",
    category: "Writing",
  },
  {
    title: "Break down a monthly budget",
    text: "Look at these income and expense numbers and suggest a realistic 50/30/20 split with quick wins.",
    category: "Money",
  },
  {
    title: "Compare two purchase options",
    text: "Compare the total 3-year cost and trade-offs between these two options in a simple Markdown table.",
    category: "Money",
  },
  {
    title: "Build a debt payoff plan",
    text: "Compare the avalanche vs. snowball payoff timelines for these balances and interest rates, and show monthly milestones.",
    category: "Money",
  },
  {
    title: "Audit recurring subscriptions",
    text: "Review this list of monthly charges and categorize them into essential, nice-to-have, and easy cuts with annual savings.",
    category: "Money",
  },
  {
    title: "Calculate an emergency fund target",
    text: "Based on these monthly fixed expenses, calculate a 3-month and 6-month emergency fund target and a monthly savings plan.",
    category: "Money",
  },
  {
    title: "Rent vs. buy sanity check",
    text: "Compare renting vs. buying with these numbers, including hidden ownership costs, opportunity cost, and break-even horizon.",
    category: "Money",
  },
  {
    title: "Plan a realistic travel budget",
    text: "Estimate a daily and total budget for this trip covering flights, stay, food, local transit, and a 15% buffer.",
    category: "Money",
  },
  {
    title: "Negotiate a recurring bill",
    text: "Write a short, polite phone or chat script to ask my provider for a lower rate or loyalty discount.",
    category: "Money",
  },
  {
    title: "Rewrite resume bullets for impact",
    text: "Rewrite these 3 resume bullets to lead with measurable outcomes and clear ownership.",
    category: "Career",
  },
  {
    title: "Mock interview prep",
    text: "Given this job description, ask me 5 likely behavioral and role-specific interview questions with brief tips.",
    category: "Career",
  },
  {
    title: "Turn a story into STAR format",
    text: "Shape these rough notes about a past project into a concise 90-second STAR interview answer.",
    category: "Career",
  },
  {
    title: "Draft a tailored cover note",
    text: "Write a concise, genuine 3-paragraph cover note connecting my background to the top priorities in this job post.",
    category: "Career",
  },
  {
    title: "Prepare smart questions for interviewers",
    text: "Suggest 6 thoughtful questions I can ask the hiring manager and team based on this role and company stage.",
    category: "Career",
  },
  {
    title: "Plan my first 90 days",
    text: "Outline a practical 30-60-90 day plan for stepping into this new role: learning, quick wins, and longer-term impact.",
    category: "Career",
  },
  {
    title: "Prepare a salary negotiation script",
    text: "Draft a collaborative, confident script to negotiate base pay and total compensation for this offer.",
    category: "Career",
  },
  {
    title: "Write a cold outreach message",
    text: "Write a short, respectful LinkedIn or email message to someone in this role asking for a 15-minute chat.",
    category: "Career",
  },
  {
    title: "Debug an error step by step",
    text: "Here is the error message and the relevant code snippet. Identify the root cause and the smallest clean fix.",
    category: "Code",
  },
  {
    title: "Review code for edge cases",
    text: "Review this function for edge cases, race conditions, and readability improvements. Keep suggestions concrete.",
    category: "Code",
  },
  {
    title: "Write focused unit tests",
    text: "Write unit tests covering the happy path, boundary inputs, and error cases for this function.",
    category: "Code",
  },
  {
    title: "Simplify and refactor a messy function",
    text: "Refactor this code to reduce nesting and improve clarity without changing any external behavior.",
    category: "Code",
  },
  {
    title: "Explain an unfamiliar codebase file",
    text: "Walk through what this file does, its inputs and outputs, key side effects, and any risky assumptions.",
    category: "Code",
  },
  {
    title: "Optimize a slow SQL query",
    text: "Analyze this SQL query and schema, spot potential bottlenecks, and suggest query rewrites or indexes.",
    category: "Code",
  },
  {
    title: "Design a clean REST API contract",
    text: "Design the endpoints, request/response JSON shapes, status codes, and validation rules for this feature.",
    category: "Code",
  },
  {
    title: "Write a clear pull request description",
    text: "Turn this diff summary into a crisp PR description with What changed, Why, and How it was tested.",
    category: "Code",
  },
];

let seedingPromise = null;

export async function ensureStarterPrompts() {
  if (!seedingPromise) {
    seedingPromise = (async () => {
      const existing = await db.Prompt.list({ sort: "-created_date", limit: 200 });
      const items = existing.items ?? [];
      const seen = new Set(items.map((p) => String(p.title || "").trim().toLowerCase()));
      const missing = STARTER_PROMPTS.filter((p) => !seen.has(p.title.trim().toLowerCase()));
      if (!missing.length) return items;
      const created = await db.Prompt.bulkCreate(missing);
      return [...created, ...items];
    })().finally(() => {
      seedingPromise = null;
    });
  }
  return seedingPromise;
}
