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

import incidentConsole from "../../plans/studio/incident-console.json";
import serviceMonitoring from "../../plans/studio/service-monitoring-dashboard.json";
import workItem from "../../plans/studio/work-item-detail.json";
import projectStatus from "../../plans/studio/project-status-dashboard.json";
import pageEditor from "../../plans/studio/page-editor.json";
import fileExplorer from "../../plans/studio/file-explorer.json";
import docsCatalog from "../../plans/studio/documentation-catalog.json";
import docsTechnical from "../../plans/studio/documentation-technical.json";
import searchableTable from "../../plans/studio/searchable-table.json";
import groupedTable from "../../plans/studio/grouped-table.json";
import comparisonTable from "../../plans/studio/comparison-table.json";
import orderDetail from "../../plans/studio/order-detail.json";
import analyticsDashboard from "../../plans/studio/analytics-dashboard.json";
import dataDashboard from "../../plans/studio/data-dashboard.json";
import executiveSummary from "../../plans/studio/executive-summary-dashboard.json";
import settingsPanels from "../../plans/studio/settings-panels.json";
import dialogWizard from "../../plans/studio/dialog-wizard.json";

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
const catalog: Template[] = [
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
  { name: "Prompt library", group: "Gallery", plan: library, reference: "card-grid",
    keywords: ["card grid", "favorites", "collection", "图库", "提示词"],
    description: "Find prompts, edit the instructions and keep a reusable shortlist on this device." },
  { name: "Shell nav", group: "Shell", plan: shell, reference: "shell-nav",
    keywords: ["navigation", "documents", "workspace", "侧栏"],
    description: "Switch workspaces, search by title or author and file a review and keep a separate draft for each document." },
  { name: "Incident console", group: "Tools", plan: incidentConsole, reference: "incident-console",
    description: "Triage service incidents by severity, claim an investigation and record a resolution in the incident timeline." },
  { name: "Service monitoring dashboard", group: "Dashboard", plan: serviceMonitoring, reference: "service-monitoring-dashboard",
    description: "Inspect latency and error rates by service and time window, then open the incident queue for an affected service." },
  { name: "Work item detail", group: "Tools", plan: workItem, reference: "work-item-detail",
    description: "Review a launch blocker, assign its owner, complete acceptance checks and record the handoff." },
  { name: "Project status dashboard", group: "Dashboard", plan: projectStatus, reference: "project-status-dashboard",
    description: "Track release milestones, review outstanding acceptance checks and inspect the work behind each milestone." },
  { name: "Page editor", group: "Tools", plan: pageEditor, reference: "page-editor",
    description: "Compose a release bulletin from ordered blocks, preview edits live and download the finished Markdown." },
  { name: "File explorer", group: "Tools", plan: fileExplorer, reference: "file-explorer",
    description: "Browse a production archive by folder, inspect source documents and revisions, and download the selected file." },
  { name: "Documentation catalog", group: "Content", plan: docsCatalog, reference: "documentation-catalog",
    description: "Find a publishing runbook by topic, inspect its prerequisites and open the selected walkthrough." },
  { name: "Documentation technical", group: "Content", plan: docsTechnical, reference: "documentation-technical",
    description: "Follow a release runbook with copyable examples, track completed steps and download the handoff checklist." },
  { name: "Searchable table", group: "Table", plan: searchableTable, reference: "searchable-table",
    description: "Search the dispatch ledger, filter by region and fulfillment status, sort orders and export the matching totals." },
  { name: "Grouped table", group: "Table", plan: groupedTable, reference: "grouped-table",
    description: "Review orders by dispatch region, expand a shipment group and inspect the selected order alongside the manifest." },
  { name: "Comparison table", group: "Table", plan: comparisonTable, reference: "comparison-table",
    description: "Compare supplier quotes across cost, lead time and quality, highlight the best terms and save a sourcing shortlist." },
  { name: "Order detail", group: "Tools", plan: orderDetail, reference: "order-detail",
    description: "Inspect line totals and dispatch history, add a packing note, and advance a shipment with a downloadable packing slip." },
  { name: "Analytics dashboard", group: "Dashboard", plan: analyticsDashboard, reference: "analytics-dashboard",
    description: "Explore readership trends, acquisition channels and the editions that account for the selected reporting period." },
  { name: "Data dashboard", group: "Dashboard", plan: dataDashboard, reference: "data-dashboard",
    description: "Compare edition performance across channels and reporting periods with matched baselines and a segment breakdown." },
  { name: "Executive summary dashboard", group: "Dashboard", plan: executiveSummary, reference: "executive-summary-dashboard",
    description: "Review an editorial scorecard against its targets, inspect the largest shortfall and download the period briefing." },
  { name: "Settings panels", group: "Settings", plan: settingsPanels, reference: "settings-panels",
    description: "Configure proof delivery, routing and archive preferences, then preview the resulting publication policy." },
  { name: "Dialog wizard", group: "Form", plan: dialogWizard, reference: "dialog-wizard",
    description: "Schedule a proof review in a dialog, verify the briefing, then revise or cancel the local booking." },
];

export const templateGroups = [...new Set(catalog.map(item => item.group))];
export const templates = templateGroups.flatMap(group => catalog.filter(item => item.group === group));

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
