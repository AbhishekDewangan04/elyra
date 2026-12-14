export const TOOLS = [
  {
    id: "document",
    name: "Document desk",
    icon: "FileText",
    blurb: "Upload a PDF or image. Get the summary, red flags, key dates and amounts.",
    action: "Read a document",
  },
  {
    id: "rewrite",
    name: "Message rewriter",
    icon: "PenLine",
    blurb: "Three variants of the same message, tuned to tone and channel.",
    action: "Rewrite a message",
  },
  {
    id: "study",
    name: "Study mode",
    icon: "GraduationCap",
    blurb: "Notes in, summary, flashcards and a five-question quiz out.",
    action: "Make study material",
  },
  {
    id: "career",
    name: "Career kit",
    icon: "Briefcase",
    blurb: "Resume bullets, a cover letter and interview questions.",
    action: "Build my career kit",
  },
  {
    id: "money",
    name: "Money helper",
    icon: "Wallet",
    blurb: "Bills, EMI, tax and budgets explained in plain numbers.",
    action: "Explain a money question",
  },
  {
    id: "decision",
    name: "Decision coach",
    icon: "Scale",
    blurb: "Pros, cons, a weighted score table and what would change your mind.",
    action: "Weigh a decision",
  },
];

export function getTool(id) {
  return TOOLS.find((tool) => tool.id === id);
}