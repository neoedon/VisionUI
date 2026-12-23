import assert from "node:assert/strict";
import ts from "typescript";

// Each entry binds a navigation label to its declarative plan and required
// component uses in its implementation. These are anchors, not a JSX runner.
type Entry = [plan: string, source: string, parts: string];
const routes: Record<string, Record<string, Entry>> = {
  Patterns: {
    "All patterns": [
      "gallery-composition",
      "pattern-gallery",
      "Card CardContent Surface Typography Badge Progress Button",
    ],
    "Conversation queue": ["conversation-queue", "support-patterns", "ChatListView Select Navbar"],
    "Reply desk": ["reply-desk", "support-patterns", "ChatConversation PromptInput CopyButton"],
    "Case details": ["case-details", "support-patterns", "DisclosureGroup Form DatePicker"],
    "Recording library": ["recording-library", "recording-workspace", "SearchField Button Badge"],
    "Transcript review": ["transcript-review", "recording-workspace", "AudioPlayer Navbar Textarea"],
    "Recording preferences": ["recording-preferences", "recording-workspace", "ControlField Checkbox Select"],
    "Forms & teams": ["pattern-actions", "patterns", "Label Checkbox FieldMessage Button Switch"],
    "Data & charts": ["charts", "pattern-gallery", "BarChart LineChart"],
    Media: ["media", "pattern-gallery", "Widget SpeechInput"],
    Commerce: ["gallery-composition", "pattern-gallery", "Card Badge Button"],
    Travel: ["delivery-route", "pattern-gallery", "Widget CopyButton MapView Timeline"],
    Booking: ["booking", "scheduling", "Form ControlField DatePicker"],
    "Access request": ["access-request", "access-request", "Form NumberField CheckboxGroup TextField"],
    Contacts: ["contacts", "data-workspace", "DataGrid ActionBar CellSelect"],
    "Project board": ["board", "inbox", "Kanban TextField Widget"],
    "Draft review": ["drafting", "chat", "AgentProgress Markdown Reasoning Widget"],
    "Mobile check-in": ["mobile-check-in", "check-in", "SlideButton PhoneNumberField WheelDateTimePicker"],
  },
  Pages: {
    "Customer support": ["customer-support", "customer-support", "AppLayout SplitView ChatListView"],
    "Recording workspace": ["recording-workspace", "recording-workspace", "AppLayout SplitView Button"],
    Profile: ["profile", "page-samples", "Input Textarea Card"],
    Chat: ["chat", "chat", "AppLayout ChatListView ChatConversation ChatMessageActions PromptInput ModelSelector"],
    Email: ["email", "inbox", "AppLayout Navbar ListView SplitView"],
    Finances: ["finances", "reports", "BarChart DataGrid NumberField"],
    "Crypto wallet": ["crypto-wallet", "reports", "AreaChart PieChart NumberValue Table"],
    Fitness: ["fitness", "reports", "LineChart Timeline NumberStepper"],
    Notifications: ["notifications", "page-samples", "CardFooter Switch Checkbox"],
    Schedule: ["schedule", "scheduling", "Agenda"],
    Dashboard: ["dashboard", "data-workspace", "ComposedChart Timeline Table"],
    CRM: ["crm", "data-workspace", "DataGrid CellSelect CellSlider CellColorPicker"],
  },
};
type PlanPart = { component: string; children?: PlanPart[] };
function names(list: PlanPart[]): string[] {
  return list.flatMap((part) => [part.component, ...names(part.children ?? [])]);
}
export function checkRoutes(nav: ts.SourceFile, sources: Map<string, Set<string>>, plans: Map<string, PlanPart[]>) {
  let checked = 0;
  function visit(n: ts.Node) {
    if (
      ts.isVariableDeclaration(n) &&
      n.name.getText(nav) === "categories" &&
      n.initializer &&
      ts.isObjectLiteralExpression(n.initializer)
    ) {
      for (const prop of n.initializer.properties) {
        if (!ts.isPropertyAssignment(prop)) continue;
        const tab = prop.name.getText(nav);
        if (!Object.hasOwn(routes, tab)) continue;
        const list = prop.initializer;
        assert(ts.isArrayLiteralExpression(list) && list.elements.every(ts.isStringLiteral));
        assert.deepEqual(
          list.elements.map((e) => e.text),
          Object.keys(routes[tab]),
          tab + " coverage differs from navigation",
        );
        for (const [title, [plan, file, required]] of Object.entries(routes[tab])) {
          const source = sources.get("src/components/studio/" + file + ".tsx");
          const declared = names(plans.get(plan) ?? []);
          for (const part of required.split(" ")) {
            assert(declared.includes(part), title + " requires " + part + " in plan " + plan);
            assert(source?.has(part), title + " requires " + part + " in " + file + ".tsx");
          }
          checked++;
        }
      }
    }
    ts.forEachChild(n, visit);
  }
  visit(nav);
  assert.equal(checked, Object.values(routes).flatMap((t) => Object.keys(t)).length);
  console.log(checked + " page and pattern routes mapped to plans and JSX");
}
