export type Draft = { past: string[][]; lines: string[]; future: string[][] };
export type Recording = {
  id: string;
  title: string;
  date: string;
  source: string;
  local?: boolean;
  low?: boolean;
  failed?: boolean;
  edited?: boolean;
  trash?: boolean;
  lines: string[];
  translation?: string[];
  summary: string;
  todo: string[];
  draft?: Draft;
  done?: string[];
};

export const samples: Recording[] = [
  {
    id: "walk",
    title: "城市漫步 · 路线评审",
    date: "今天 10:30",
    source: "麦克风",
    lines: [
      "我们把起点定在老码头。第一段沿河走，过桥以后能看到旧书店。",
      "周末桥上人很多，录音的底噪也高。要不要把集合时间提到早上八点？",
      "可以。我会再走一遍，把轮椅能通行的坡道也标到地图上。",
      "那我周四去书店补录环境声，周五之前把新的音频发给大家。",
    ],
    translation: [
      "Let’s start at the old pier and follow the river. The bookshop is just across the bridge.",
      "The bridge is crowded and noisy on weekends. Could we meet at eight in the morning?",
      "Sure. I’ll walk the route again and mark wheelchair-accessible ramps on the map.",
      "I’ll record the bookshop ambience on Thursday and share the new audio before Friday.",
    ],
    summary: "早上八点在老码头集合，沿河过桥到旧书店。新路线需要标出无障碍坡道。",
    todo: ["林溪 · 补充无障碍路线", "陈屿 · 周四补录书店环境声"],
  },
  {
    id: "sound",
    title: "现场采音 · 河岸风声",
    date: "今天 09:15",
    source: "本地导入",
    local: true,
    low: true,
    lines: ["这次风声盖住了脚步声。", "换到桥下试试，离水面更近一些。", "背景清楚多了，保留第二段吧。"],
    summary: "桥下风噪更小，采用第二段素材。",
    todo: ["导出桥下的录音"],
  },
  {
    id: "guest",
    title: "书店访谈提纲",
    date: "昨天 16:20",
    source: "通话",
    failed: true,
    lines: ["先聊聊书店为什么开在桥边。", "然后请店主选一本能代表这座城市的书。"],
    summary: "从书店选址切入，再请店主荐书。",
    todo: ["与店主确认访谈时间"],
  },
  {
    id: "script",
    title: "双语导览校对",
    date: "昨天 14:00",
    source: "翻译",
    lines: ["这座桥有一个当地人才用的小名。", "英文导览里也保留这个名字。"],
    translation: ["The bridge has a local nickname.", "Let’s keep it in the English guide too."],
    summary: "双语导览都保留桥的旧称。",
    todo: ["核对旧称的拼写"],
  },
  {
    id: "archive",
    title: "试录 · 旧版开场",
    date: "周一 11:20",
    source: "麦克风",
    trash: true,
    lines: ["欢迎参加今天的声音漫步。", "请先检查一下耳机的音量。"],
    summary: "开场和设备检查。",
    todo: ["替换旧开场白"],
  },
];

export const storageKey = "visionui.recording.preferences.v1";
export const defaults = { language: "both", timestamps: true, speakers: true };
export type Preferences = typeof defaults;

export function readPreferences(): Preferences {
  const value = JSON.parse(localStorage.getItem(storageKey) ?? "null");
  return value &&
    ["zh", "en", "both"].includes(value.language) &&
    typeof value.timestamps === "boolean" &&
    typeof value.speakers === "boolean"
    ? value
    : defaults;
}

export function stamp(i: number) {
  return "00:" + String(i * 6).padStart(2, "0");
}
export function speaker(i: number) {
  return i % 2 ? "陈屿" : "林溪";
}

export function transcript(row: Recording, prefs: Preferences, language: string) {
  return row.lines
    .map((line, i) =>
      [
        [prefs.timestamps && stamp(i), prefs.speakers && speaker(i)].filter(Boolean).join("  "),
        language !== "en" && line,
        language !== "zh" && row.translation?.[i],
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n\n");
}

export function changeDraft(draft: Draft, index: number, text: string): Draft {
  return {
    past: [...draft.past.slice(-99), draft.lines],
    lines: draft.lines.map((line, i) => (i === index ? text : line)),
    future: [],
  };
}
export function stepDraft(draft: Draft, back: boolean): Draft {
  const { past, lines, future } = draft;
  if (back && past.length) return { past: past.slice(0, -1), lines: past.at(-1)!, future: [...future, lines] };
  if (!back && future.length) return { past: [...past, lines], lines: future.at(-1)!, future: future.slice(0, -1) };
  return draft;
}
