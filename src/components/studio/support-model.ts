// The preview owns synthetic data only. IDs never depend on a label, locale or list position.
export type Stage = "waiting" | "open" | "follow" | "closed";
export type ViewKey = "mine" | "queue" | "follow" | "joined" | "team";
export type Issue = {
  id: string;
  title: string;
  progress?: string;
  status: "open" | "verify" | "closed";
  date: string;
  time: string;
};
export type Entry = {
  id: string;
  time: string;
  text: string;
  agent?: string;
  quote?: string;
  files?: { name: string; size: number }[];
  read?: boolean;
};
export type Thread = {
  id: string;
  name: string;
  handoff?: string;
  device: string;
  os: string;
  stage: Stage;
  owner: string;
  joined: boolean;
  unread: number;
  minutes: number;
  messages: Entry[];
  issues: Issue[];
  draft: string;
  quote?: string;
  files: File[];
};
export const me = "小林";
export const seats = [me, "何雨", "许成"];
export const stages = {
  waiting: ["待接入", "Waiting"],
  open: ["待回复", "Open"],
  follow: ["跟进中", "Follow-up"],
  closed: ["已结案", "Closed"],
} as const;
export const views = {
  mine: ["我的", "Mine"],
  queue: ["待接入", "Queue"],
  follow: ["待跟进", "Follow-up"],
  joined: ["已参与", "Joined"],
  team: ["本组全部", "Team"],
} as const;
function example(
  id: string,
  name: string,
  device: string,
  time: string,
  stage: Stage,
  unread: number,
  text: string,
  owner = me,
  minutes = 0,
): Thread {
  return {
    id,
    name,
    device,
    os: id.endsWith("1") ? "Android" : "iOS",
    stage,
    owner,
    joined: owner === me,
    minutes,
    unread,
    messages: [{ id: "first", time, text }],
    issues: [],
    draft: "",
    files: [],
  };
}
export function samples(): Thread[] {
  const first = example(
    "88001000",
    "陈亦然",
    "RecDot",
    "15:53",
    "open",
    0,
    "刚才试了几分钟，暂时没断。平时还能同时连两台设备吗？",
  );
  first.messages = [
    { id: "a", time: "15:47", text: "你好，最近开会的时候耳机会突然断开。" },
    {
      id: "b",
      time: "15:48",
      text: "您好，我是小林。请问用的是哪款耳机？断开时，两边都没有声音吗？",
      agent: me,
      read: true,
    },
    { id: "c", time: "15:49", text: "viaim RecDot，两边声音一起消失，几秒钟后又连上了。" },
    { id: "d", time: "15:50", text: "了解了。出现这个情况时，耳机还同时连接着电脑吗？", agent: me, read: true },
    { id: "e", time: "15:51", text: "是的，手机和 Mac 都连着。" },
    {
      id: "f",
      time: "15:52",
      text: "方便的话，先断开电脑上的蓝牙连接，只保留手机连接，再试一次通话。我会在这里等您的反馈。",
      agent: me,
      read: true,
    },
    ...first.messages,
  ];
  first.issues = [
    {
      id: "q1",
      title: "双设备连接时通话中断",
      progress: "已请客户断开电脑蓝牙，单独连接手机进行测试。",
      status: "open",
      date: "",
      time: "",
    },
  ];
  const repair = example("88001004", "周先生", "OpenNote", "15:42", "follow", 0, "你好，想查一下上周寄修的耳机。");
  repair.issues = [{ id: "q2", title: "查询寄修进度", status: "open", date: "", time: "" }];
  return [
    example("88001001", "林女士", "RecDot", "15:52", "waiting", 1, "新耳机配对不上，可以帮我看看吗？", "", 2),
    example("88001002", "北辰", "Air", "15:53", "waiting", 1, "想咨询一下会员的转写时长。", "", 1),
    first,
    example("88001003", "小禾", "Air", "15:48", "open", 1, "是同一个账号，已经确认过了。"),
    repair,
    example("88001005", "Mia", "RecDot", "15:36", "open", 1, "会议纪要可以单独导出吗？"),
    example("88001006", "张同学", "OpenNote", "15:27", "follow", 0, "请问面对面翻译可以同步保存吗？"),
    example("88001007", "云帆", "Air", "15:11", "open", 1, "换了新手机，之前的录音还能保留吗？"),
    example("88001008", "顾宁", "RecDot", "14:26", "closed", 0, "已经解决，谢谢。", "何雨"),
  ];
}
export function inView(t: Thread, view: ViewKey) {
  switch (view) {
    case "mine":
      return t.owner === me || t.stage === "waiting";
    case "queue":
      return t.stage === "waiting";
    case "follow":
      return t.stage === "follow" && t.owner === me;
    case "joined":
      return t.joined;
    case "team":
      return true;
  }
}
export function preview(t: Thread) {
  const last = t.messages.at(-1)!;
  return last.text || last.files?.[0]?.name || "";
}
export function search(t: Thread, query: string) {
  const q = query.trim().toLowerCase();
  return [
    t.name,
    t.id,
    t.device,
    ...t.messages.map((m) => m.text),
    ...t.issues.flatMap((i) => [i.title, i.progress ?? ""]),
  ].some((s) => s.toLowerCase().includes(q));
}
export function saveIssue(t: Thread, issue: Issue): Thread {
  const issues = t.issues.some((i) => i.id === issue.id)
    ? t.issues.map((i) => (i.id === issue.id ? issue : i))
    : [issue, ...t.issues];
  return { ...t, issues, stage: issues.every((i) => i.status === "closed") ? "closed" : "follow" };
}
export function replyTo(t: Thread, time: string, text: string, files: File[], alias = me): Thread {
  if (t.owner !== me || t.stage === "closed" || (!text.trim() && !files.length)) return t;
  const entry = {
    id: "reply-" + t.messages.length,
    agent: alias,
    text: text.trim(),
    time,
    quote: t.quote,
    files: files.map(({ name, size }) => ({ name, size })),
  };
  return { ...t, draft: "", quote: undefined, files: [], messages: [...t.messages, entry], stage: "follow" };
}
