import { validatePlan } from "./ai-policy";
import support from "../../plans/studio/customer-support.json";
import recordings from "../../plans/studio/recording-workspace.json";
import profile from "../../plans/studio/profile.json";
import chat from "../../plans/studio/chat.json";
import email from "../../plans/studio/email.json";
import finances from "../../plans/studio/finances.json";
import wallet from "../../plans/studio/crypto-wallet.json";
import fitness from "../../plans/studio/fitness.json";
import notifications from "../../plans/studio/notifications.json";
import schedule from "../../plans/studio/schedule.json";
import dashboard from "../../plans/studio/dashboard.json";
import crm from "../../plans/studio/crm.json";
import landing from "../../plans/studio/ai-chat-landing.json";
import login from "../../plans/studio/login-card.json";
import contact from "../../plans/studio/contact-form.json";
import wizard from "../../plans/studio/form-wizard.json";
import course from "../../plans/studio/course-detail.json";
import library from "../../plans/studio/prompt-library.json";
import shell from "../../plans/studio/shell-nav.json";
import canvas from "../../plans/studio/canvas-editor.json";
import checkout from "../../plans/studio/checkout-wizard.json";
import board from "../../plans/studio/kanban-board.json";

type PlanPart = { component: string; children?: PlanPart[] };
export type Template = {
  name: string;
  group: string;
  description: string;
  plan: { kind: string; children: PlanPart[] };
  reference?: string;
  keywords?: string[];
};

export const templateIndex = "All templates";

// Shared by the gallery, navigation and Reuse. Plans describe the examples.
// The preview always mounts a reviewed React composition, never a plan interpreter.
export const templates: Template[] = [
  { name: "Customer support", group: "Tools", plan: support,
    description: "Triage conversations, reply to customers and review the device and case history together." },
  { name: "Recording workspace", group: "Tools", plan: recordings,
    description: "Play a recording, correct the bilingual transcript and recover a draft from trash." },
  { name: "Email", group: "Tools", plan: email,
    description: "Scan the inbox, resize the reading pane and undo an archive without losing your reply." },
  { name: "Schedule", group: "Tools", plan: schedule,
    description: "Choose a time and manage appointments alongside the agenda." },
  { name: "Canvas editor", group: "Tools", plan: canvas, reference: "canvas-editor", keywords: ["poster", "layers", "artboard", "画布"],
    description: "Edit a print edition on a layered canvas, save an editable project and export a full-resolution PNG." },
  { name: "Kanban board", group: "Tools", plan: board, reference: "kanban-board",
    keywords: ["tasks", "drag and drop", "project", "看板"],
    description: "Add release tasks, move them across stages and undo changes in reverse order." },
  { name: "AI chat landing", group: "AI Chat", plan: landing, reference: "ai-chat-landing",
    description: "Start with a suggested meeting question and follow up in the same conversation." },
  { name: "Chat", group: "AI Chat", plan: chat,
    description: "Keep separate drafts, select a reply format and read a streamed response with sources." },
  { name: "Login card", group: "Login", plan: login, reference: "login-card",
    description: "Try an email sign-in with a demo code, an incorrect code and a return to the email step." },
  { name: "Contact form", group: "Form", plan: contact, reference: "contact-form",
    description: "Prepare a routed request, save the reviewed handoff and reopen or download it." },
  { name: "Checkout wizard", group: "Form", plan: checkout, reference: "checkout-wizard", keywords: ["cart", "shipping", "order", "结账"],
    description: "Configure a bag, calculate delivery and discounts, and complete a local order with a downloadable receipt." },
  { name: "Form wizard", group: "Form", plan: wizard, reference: "form-wizard",
    description: "Set up a team workspace in three steps. Keep every choice when moving back." },
  { name: "Profile", group: "Settings", plan: profile,
    description: "Edit a public name and biography, then decide whether teammates can find the profile." },
  { name: "Notifications", group: "Settings", plan: notifications,
    description: "Review unread activity and choose which updates reach each channel." },
  { name: "Dashboard", group: "Dashboard", plan: dashboard,
    description: "Compare key metrics across periods and inspect the underlying activity." },
  { name: "Finances", group: "Dashboard", plan: finances,
    description: "Review spending by period, add an expense and inspect the transaction ledger." },
  { name: "Crypto wallet", group: "Dashboard", plan: wallet,
    description: "Check portfolio changes and allocation, with an option to hide balances." },
  { name: "Fitness", group: "Dashboard", plan: fitness,
    description: "Compare daily progress and log a workout against your goals." },
  { name: "CRM", group: "Table", plan: crm,
    description: "Search and edit contacts, update several rows together or restore deleted records." },
  { name: "Course detail", group: "Content", plan: course, reference: "course-detail",
    keywords: ["syllabus", "lessons", "learning", "课程"],
    description: "Work through a course syllabus, mark lessons complete and adjust the weekly study plan." },
  { name: "Prompt library", group: "Gallery", plan: library, reference: "library",
    keywords: ["card grid", "favorites", "collection", "图库", "提示词"],
    description: "Find prompts, edit the instructions and keep a reusable shortlist on this device." },
  { name: "Shell nav", group: "Shell", plan: shell, reference: "shell-nav",
    keywords: ["navigation", "documents", "workspace", "侧栏"],
    description: "Switch workspaces, search by title or author and file a review and keep a separate draft for each document." },
];

export const templateGroups = [...new Set(templates.map(item => item.group))];

function parts(children: PlanPart[]): string[] {
  return children.flatMap(child => [child.component, ...parts(child.children ?? [])]);
}

export const templateParts = new Map(templates.map(item => {
  validatePlan(item.plan);
  return [item.name, new Set(parts(item.plan.children))];
}));

export function matchingTemplates(query: string, group: string) {
  const normalize = (s: string) => s.toLowerCase().replace(/[\s_-]+/g, "");
  const key = normalize(query);
  return templates.filter(item =>
    (!group || group === item.group) &&
    [item.name, item.description, item.group, ...item.keywords ?? [], ...templateParts.get(item.name) ?? []]
      .some(value => normalize(value).includes(key)));
}
