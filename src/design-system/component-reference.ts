import { aiContract, selectParents, validatePlan } from "./ai-policy";
import { componentDocs, componentNames, type ComponentName } from "./component-docs";
import { guidance } from "./docs/guidance";
import buttonGroup from "../../plans/studio/mcp/button-group.json" with { type: "json" };
import inlineSelect from "../../plans/studio/mcp/inline-select.json" with { type: "json" };
import selectAndAdd from "../../plans/studio/mcp/select-and-add.json" with { type: "json" };
import selectGroup from "../../plans/studio/mcp/select-group.json" with { type: "json" };

const examples: Partial<Record<ComponentName, object[]>> = {
  Button: [selectAndAdd, buttonGroup],
  "Button group": [buttonGroup],
  Select: [selectAndAdd, selectGroup],
  "Inline select": [inlineSelect],
};
for (const plan of new Set(Object.values(examples).flat())) validatePlan(plan);

const keywords: Partial<Record<ComponentName, string[]>> = {
  Button: ["按钮", "保存", "添加", "提交", "add", "submit"],
  "Button group": ["按钮组", "多个操作", "group actions"],
  Select: ["下拉", "选择器", "选项", "语言", "选择", "language", "choose", "select and add"],
  "Inline select": ["行内选择", "行内下拉", "inline choice"],
  "Search field": ["搜索", "查找"],
  "Combo box": ["搜索选择", "可搜索下拉", "filter options"],
  Input: ["输入框", "文本输入"],
  Dialog: ["对话框", "弹窗"],
  Card: ["卡片"],
  "Audio player": ["音频", "播放器"],
};

const normalize = (value: string) => value.toLowerCase().replace(/[\s_-]+/g, "");
const registered = (part: string) => Object.hasOwn(aiContract.components, part);
const owners = new Map<string, ComponentName[]>();
for (const guide of componentNames) {
  for (const part of componentDocs[guide].parts) {
    owners.set(part, [...(owners.get(part) ?? []), guide]);
  }
}

function entryFor(name: string, guide: ComponentName) {
  const doc = componentDocs[guide];
  const primary = doc.parts[0] === name;
  return {
    name, guide, registered: registered(name), description: doc.description,
    aliases: [normalize(name), ...(primary ? [normalize(guide)] : [])],
    keywords: primary ? (keywords[guide] ?? []).map(normalize) : [],
    text: primary ? normalize(doc.description + " " + doc.anatomy) : "",
  };
}
// Resolve a shared part to its own guide first, keeping the other usages discoverable.
const index = [...owners].map(([name, guides]) => {
  const guide = guides.find(title => normalize(title) === normalize(name))
    ?? guides.find(title => componentDocs[title].parts[0] === name) ?? guides[0];
  return entryFor(name, guide);
});
// A second guide for the same React root (Segmented control / Tabs) has its own title.
for (const guide of componentNames) {
  if (!index.some(item => item.guide === guide && item.name === componentDocs[guide].parts[0])) {
    const item = entryFor(componentDocs[guide].parts[0], guide);
    index.push({ ...item, aliases: [normalize(guide)] });
  }
}

export function searchComponents(query: string, limit = 10) {
  const key = normalize(query);
  if (!key) throw Error("Enter a component, part or task.");
  const matches = index.map(entry => {
    const taskMatches = entry.keywords.filter(word => key.includes(word)).length;
    const score = entry.aliases.includes(key) ? 100
      : entry.keywords.includes(key) ? 90
      : entry.aliases.some(alias => alias.startsWith(key)) ? 80
      : entry.aliases.some(alias => alias.includes(key)) ? 70
      : taskMatches ? 60 + taskMatches
      : entry.text.includes(key) ? 40 : 0;
    return { entry, score };
  }).filter(hit => hit.score).sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name));
  return {
    total: matches.length,
    components: matches.slice(0, limit).map(({ entry: { name, guide, registered, description } }) =>
      ({ name, guide, registered, description })),
  };
}

export function getComponent(query: string) {
  const key = normalize(query);
  const entry = index.find(item => item.aliases.includes(key));
  if (!entry) throw Error("Unknown component. Use search_components to find an exact name.");
  const { name, guide } = entry;
  const doc = componentDocs[guide];
  const source = doc.source.startsWith("studio/") ? doc.source : "ui/" + doc.source;
  const parts = doc.parts.filter(registered);
  const relationships = parts.flatMap(part => {
    const parents = selectParents.get(part);
    return parents ? [{ part, parents }] : [];
  });
  return {
    name, guide, description: doc.description, anatomy: doc.anatomy, usage: doc.customize,
    guidance: guidance[guide], related: doc.related,
    alsoUsedIn: owners.get(name)?.filter(title => title !== guide),
    studio: "https://neoedon.github.io/VisionUI/#components/" + guide.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    source: "https://github.com/neoedon/VisionUI/blob/main/src/components/" + source + ".tsx",
    react: {
      parts: doc.parts, example: doc.code,
      api: doc.api.map(([prop, accepts, initial]) => ({ prop, accepts, initial })),
    },
    plan: {
      registered: registered(name),
      props: registered(name) ? aiContract.components[name] : null,
      registeredParts: parts,
      context: relationships,
      guidance: !registered(name) ? "This part is for React reference only. Ask the maintainer before using it in a plan."
        : guide === "Select" ? "In pages and patterns use the listed Select contexts. Omit SelectTrigger.size for medium. The host supplies option values and events."
        : guide === "Button" || guide === "Button group" ? "Use sibling Buttons for independent actions. Never nest a Button inside a Button."
        : guide === "Inline select" ? "For a field paired with an Add action, prefer Select with the default trigger and a medium Button. Check alignment after rendering."
        : "Only listed plan props are writable. React API examples do not grant permissions.",
      examples: registered(name) ? examples[guide] ?? [] : [],
    },
  };
}
