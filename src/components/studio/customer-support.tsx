"use client";

import * as React from "react";
import { CodeXml, Ellipsis, Flag, Forward, IdCard, Search, Settings, RotateCcw, Users } from "lucide-react";
import { Dropdown } from "@/components/ui/action-menu";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton, CopyFeedback } from "@/components/ui/copy-button";
import { Dialog, DialogContent, DialogHeader, DialogBody } from "@/components/ui/dialog";
import { DropZone, PromptSuggestion } from "@/components/ui/composer";
import { SearchField, TextField } from "@/components/ui/field-controls";
import { Form } from "@/components/ui/form";
import { Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppLayout, Navbar, SplitView } from "@/components/ui/layout";
import { ChatListView, ConversationIdentity } from "@/components/ui/messaging";
import { Toast, ToastProvider } from "@/components/ui/overlays";
import { EmptyState, Typography } from "@/components/ui/surface";
import {
  Choices,
  IssueForm,
  detailsPattern,
  queuePattern,
  queueRows,
  replyPattern,
  type Translate,
} from "./support-patterns";
import {
  inView,
  me,
  preview,
  replyTo,
  samples,
  saveIssue,
  search,
  seats,
  type Issue,
  type Thread,
  type ViewKey,
} from "./support-model";
import type { View } from "./navigation";

type Modal = "find" | "quick" | "issue" | "transfer" | "settings" | "assist" | "agents" | "reset";
type Inspector = "details" | "issues";
function templates(t: Translate) {
  return [
    t("您好，请问您使用的是哪款耳机？", "Which earbud model are you using?"),
    t(
      "请先断开电脑的蓝牙连接，再用手机试一次通话。",
      "Please disconnect Bluetooth on the computer and try a call on your phone.",
    ),
    t(
      "方便提供一下维修单号吗？我来帮您查询进度。",
      "Could you share your repair number so I can check its status?",
    ),
    t(
      "谢谢您的反馈。如果再次出现，麻烦告诉我具体时间。",
      "Thank you. If it happens again, please let me know the time.",
    ),
  ];
}
function AgentSettings({
  name,
  photo,
  shortcut,
  t,
  save,
}: {
  name: string;
  photo?: string;
  t: Translate;
  shortcut: string;
  save: (name: string, shortcut: string, photo?: string) => void;
}) {
  const [alias, rename] = React.useState(name);
  const [src, set] = React.useState(photo);
  const [key, choose] = React.useState(shortcut);
  const keyLabel = t("发送快捷键", "Send shortcut");
  return (
    <Form onValidSubmit={() => save(alias.trim(), key, src)}>
      <TextField
        label={t("对外昵称", "Display name")}
        value={alias}
        onChange={(e) => rename(e.target.value)}
        required
        maxLength={32}
        validate={(v) => (v.trim() ? undefined : t("请输入昵称", "Enter a name"))}
      />
      <Avatar src={src} alt={alias}>
        {alias[0]}
      </Avatar>
      <DropZone
        label={t("选择头像", "Choose photo")}
        accept="image/png,image/jpeg,image/webp"
        maxBytes={2000000}
        onFiles={([file]) => {
          const reader = new FileReader();
          reader.onload = () => set(String(reader.result));
          reader.readAsDataURL(file);
        }}
      />
      {src && (
        <Button type="button" size="small" variant="neutral" mode="outline" onClick={() => set(undefined)}>
          {t("恢复默认头像", "Reset photo")}
        </Button>
      )}
      <Label>{keyLabel}</Label>
      <Choices
        label={keyLabel}
        value={key}
        select={choose}
        items={[
          ["enter", "Enter"],
          ["modifier", "Ctrl / Cmd + Enter"],
        ]}
      />
      <Button type="submit" size="small">
        {t("保存设置", "Save settings")}
      </Button>
    </Form>
  );
}

function Handoff({
  row,
  t,
  transfer,
}: {
  row: Thread;
  t: Translate;
  transfer: (seat: string, note: string) => void;
}) {
  const [seat, pick] = React.useState(seats[1]);
  const [note, update] = React.useState(row.issues[0]?.title || preview(row));
  return (
    <Form onValidSubmit={() => transfer(seat, note)}>
      <Typography>{t("接收坐席", "Transfer to")}</Typography>
      <Choices
        label={t("接收坐席", "Transfer to")}
        value={seat}
        items={seats.slice(1).map((s) => [s, s])}
        select={pick}
      />
      <Textarea
        aria-label={t("交接摘要", "Handoff notes")}
        value={note}
        onChange={(e) => update(e.target.value)}
      />
      <CopyButton
        size="xsmall"
        variant="neutral"
        mode="outline"
        disabled={!note.trim()}
        label={t("复制交接摘要", "Copy handoff")}
        text={note}
      />
      <Button size="small" type="submit" disabled={!note.trim()}>
        {t("确认转接", "Confirm transfer")}
      </Button>
    </Form>
  );
}

function Finder({
  rows,
  t,
  choose,
  insert,
  quick,
  canInsert,
}: {
  rows: Thread[];
  t: Translate;
  choose: (id: string) => void;
  insert: (text: string) => void;
  quick: boolean;
  canInsert: boolean;
}) {
  const [scope, pick] = React.useState("inbox");
  const [query, edit] = React.useState("");
  const label = quick
    ? t("搜索模板", "Search replies")
    : t("搜索会话、用户或知识", "Search conversations or help");
  const answers = templates(t).filter((s) => s.toLowerCase().includes(query.trim().toLowerCase()));
  const empty = t("没有匹配的结果", "No results found");
  return (
    <>
      {!quick && (
        <Navbar
          segmented
          label={t("搜索范围", "Search scope")}
          value={scope}
          onValueChange={pick}
          items={[
            { label: t("会话记录", "Conversations"), value: "inbox" },
            { label: t("知识库", "Knowledge"), value: "help" },
          ]}
        />
      )}
      <SearchField
        aria-label={label}
        placeholder={label}
        value={query}
        onValueChange={edit}
        clearLabel={t("清除搜索", "Clear search")}
      />
      {quick || scope === "help" ? (
        <>
          {!answers.length && <EmptyState title={empty} />}
          {answers.map((text) =>
            canInsert ? (
              <PromptSuggestion text={text} key={text} onSelect={insert} />
            ) : (
              <Typography key={text}>{text}</Typography>
            ),
          )}
        </>
      ) : (
        <ChatListView
          label={t("搜索结果", "Search results")}
          queue={{ empty, unreadLabel: t("未读", "Unread") }}
          threads={queueRows(
            rows.filter((c) => search(c, query)),
            t,
          )}
          onValueChange={choose}
        />
      )}
    </>
  );
}

// Trusted host bindings. JSON plans declare structure only and never supply handlers or executable code.
export function CustomerSupport({ view, mark }: { view: View; mark?: React.ReactNode }) {
  const [rows, setRows] = React.useState(samples);
  const [active, select] = React.useState("88001000");
  const [open, setOpen] = React.useState(false);
  const [lang, language] = React.useState("zh");
  const [queue, setQueue] = React.useState<ViewKey>("mine");
  const [stage, setStage] = React.useState("all");
  const [query, find] = React.useState<string | null>(null);
  const [modal, show] = React.useState<Modal>();
  const [issue, setIssue] = React.useState<Issue>();
  const [panel, inspect] = React.useState<Inspector>();
  const [alias, rename] = React.useState(me);
  const [shortcut, setShortcut] = React.useState("enter");
  const [photo, setPhoto] = React.useState<string>();
  const [expanded, expand] = React.useState(false);
  const [online, status] = React.useState("online");
  const [notice, setNotice] = React.useState({ title: "", key: 0 });
  const [input, bindInput] = React.useState<HTMLTextAreaElement | null>(null);
  const [restore, returnFocus] = React.useState<HTMLElement | null>(null);
  const solo =
    view.item === "Conversation queue"
      ? "queue"
      : view.item === "Reply desk"
        ? "reply"
        : view.item === "Case details"
          ? "inspector"
          : undefined;
  const t: Translate = (zh, en) => (lang === "zh" ? zh : en);
  const row = rows.find((c) => c.id === active)!;
  const hasMatch = inView(row, queue) && (stage === "all" || stage === row.stage);
  const writable = hasMatch && row.owner === me && row.stage !== "closed";
  const notify = (title: string) => setNotice((prev) => ({ title, key: prev.key + 1 }));
  const update = (apply: (c: Thread) => Thread) =>
    setRows((prev) => prev.map((c) => (c.id === active ? apply(c) : c)));
  const edit = (change: Partial<Thread>) => update((c) => ({ ...c, ...change }));
  function pick(id: string) {
    select(id);
    find(null);
    inspect(undefined);
    setOpen(true);
    show(undefined);
    expand(false);
    setRows((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  }
  function filter(next: ViewKey, stage: string) {
    setQueue(next);
    setStage(stage);
    const match = rows.filter((c) => inView(c, next) && (stage === "all" || c.stage === stage));
    if (!match.some((c) => c.id === active)) {
      find(null);
      inspect(undefined);
      expand(false);
      setOpen(false);
      const nextRow = match[0];
      if (nextRow) select(nextRow.id);
    }
  }
  function go(id: string) {
    setQueue("team");
    setStage("all");
    pick(id);
  }
  function launch(next: Modal) {
    setNotice((n) => ({ ...n, title: "" }));
    returnFocus(document.activeElement as HTMLElement);
    show(next);
  }
  function insert(text: string) {
    if (!writable) return;
    edit({ draft: row.draft ? row.draft + "\n" + text : text });
    show(undefined);
    requestAnimationFrame(() => input?.focus());
  }
  function save(next: Issue) {
    update((c) => saveIssue(c, next));
    show(undefined);
    setStage("all");
    if (
      queue === "follow" &&
      next.status === "closed" &&
      row.issues.every((i) => i.id === next.id || i.status === "closed")
    )
      setQueue("mine");
    notify(t("已保存问题", "Issue saved"));
  }
  function claim() {
    if (row.stage !== "waiting") return;
    edit({ owner: me, joined: true, stage: "open", minutes: 0, unread: 0 });
    setQueue("mine");
    setStage("all");
    notify(t("已认领会话", "Conversation claimed"));
  }
  function transfer(owner: string, note: string) {
    edit({ owner, handoff: note.trim() });
    show(undefined);
    setQueue("joined");
    setStage("all");
    notify(t("已转接给 ", "Transferred to ") + owner);
  }
  const titles = {
    find: t("全局搜索", "Search"),
    quick: t("快捷回复", "Quick replies"),
    transfer: t("发起转接", "Transfer"),
    settings: t("个人设置", "Personal settings"),
    assist: t("Codex 排查", "Assistant"),
    agents: t("本组坐席", "Team agents"),
    issue: issue?.title ? t("编辑问题", "Edit issue") : t("新增问题", "Add issue"),
    reset: t("重置案例", "Reset demo"),
  };
  const labels = { details: t("会话资料", "Details"), issues: t("问题跟进", "Issues") };
  const selectedPanel = solo === "inspector" ? "details" : panel;
  const name = solo ? view.item : t("客服工作台", "Support desk");
  const feedback = (
    <ToastProvider anchored>
      {notice.title && (
        <Toast
          compact
          key={notice.key}
          title={notice.title}
          duration={1200}
          onOpenChange={(v) => {
            if (!v) setNotice((n) => (n.key === notice.key ? { ...n, title: "" } : n));
          }}
        />
      )}
    </ToastProvider>
  );
  const inbox = queuePattern(rows, t, queue, stage, active, pick, filter);
  const thread = replyPattern({
    row,
    t,
    edit,
    input: bindInput,
    focusEditor: () => input?.focus(),
    modifier: shortcut === "modifier",
    photo,
    query,
    search: find,
    claim,
    quick: () => launch("quick"),
    expanded,
    toggle: () => expand(!expanded),
    send: (text, files) => {
      const time = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      setStage("all");
      find(null);
      update((c) => replyTo(c, time, text, files, alias));
    },
  });
  const actions = [
    {
      name: t("会话内搜索", "Find in chat"),
      icon: Search,
      run: () => find(query === null ? "" : null),
      pressed: query !== null,
    },
    { name: titles.assist, icon: CodeXml, run: () => launch("assist") },
    ...(["details", "issues"] as const).map((key) => ({
      name: labels[key],
      icon: key === "details" ? IdCard : Flag,
      run: () => inspect(panel === key ? undefined : key),
      pressed: panel === key,
    })),
    { name: titles.transfer, icon: Forward, run: () => launch("transfer"), disabled: !writable },
  ];
  const prompt = row.device === "RecDot" ? templates(t)[1] : templates(t)[0];
  const changeSize = () => {
    window.history.pushState(null, "", "#pages/customer-support" + (view.full ? "" : "/full"));
    window.dispatchEvent(new Event("studio:navigate"));
  };
  return (
    <CopyFeedback.Provider
      value={(ok) =>
        notify(ok ? t("已复制", "Copied") : t("复制失败，请检查剪贴板权限", "Clipboard access denied"))
      }
    >
      <AppLayout
        workbar={{
          title: name,
          mark,
          notice: !modal && feedback,
          search: solo
            ? undefined
            : { label: t("搜索会话、用户或知识", "Search conversations or help"), open: () => launch("find") },
          expand:
            solo || view.native
              ? undefined
              : {
                  label: view.full ? t("返回 Vision UI", "Back to Vision UI") : t("展开案例", "Expand demo"),
                  active: !!view.full,
                  toggle: changeSize,
                },
        }}
        header={
          <Choices
            label={t("语言", "Language")}
            value={lang}
            select={language}
            items={[
              ["zh", "中文"],
              ["en", "English"],
            ]}
          />
        }
      >
        <SplitView
          open={open || (!!solo && solo !== "queue")}
          onBack={() => {
            setOpen(false);
            inspect(undefined);
          }}
          backLabel={t("返回列表", "Back to list")}
          label={t("调整会话栏宽度", "Resize conversations")}
          list={inbox.list}
          detail={
            hasMatch ? (
              thread.detail
            ) : (
              <EmptyState
                title={t(
                  "切换视图或调整处理阶段，查看其他会话。",
                  "Change the view or stage to see other conversations.",
                )}
              />
            )
          }
          workspace={{
            solo,
            listHeader: inbox.header,
            storageKey: "visionui:support:split",
            footer: hasMatch && thread.footer,
            listFooter: (
              <>
                <ConversationIdentity name={alias} avatar={alias} info={t("主管", "Lead")} photo={photo} />
                <Choices
                  label={t("接待状态", "Availability")}
                  value={online}
                  select={status}
                  items={[
                    ["online", t("可接待", "Available")],
                    ["away", t("暂离", "Away")],
                  ]}
                />
                <Dropdown
                  label={t("账号菜单", "Account")}
                  align="end"
                  items={[
                    { value: "settings", label: titles.settings, icon: <Settings /> },
                    { value: "agents", label: titles.agents, icon: <Users /> },
                    { value: "reset", label: titles.reset, icon: <RotateCcw /> },
                  ]}
                  onAction={(key) => launch(key as Modal)}
                >
                  <Button size="xsmall" variant="neutral" mode="ghost" iconOnly>
                    <Ellipsis />
                  </Button>
                </Dropdown>
              </>
            ),
            heading: hasMatch && (
              <ConversationIdentity
                name={row.name}
                status={
                  <Badge size="small" status={row.stage === "waiting" ? "warning" : "success"} variant="soft">
                    {row.stage === "waiting"
                      ? t("待接入", "Waiting")
                      : row.stage === "closed"
                        ? t("已结案", "Closed")
                        : t("人工接待", "Agent")}
                  </Badge>
                }
                info={
                  <>
                    ID {row.id}
                    <CopyButton
                      text={row.id}
                      label={t("复制用户 ID", "Copy ID")}
                      size="xxsmall"
                      iconOnly
                      variant="neutral"
                      mode="ghost"
                    />
                  </>
                }
              />
            ),
            actions:
              hasMatch &&
              !solo &&
              actions.map(({ name, icon: Icon, run, ...rest }) => (
                <Button
                  key={name}
                  aria-label={name}
                  size="xsmall"
                  mode="ghost"
                  variant="neutral"
                  disabled={"disabled" in rest && rest.disabled}
                  aria-pressed={"pressed" in rest ? rest.pressed : undefined}
                  tooltip={name}
                  onClick={run}
                >
                  <Icon />
                  <Typography as="span" variant="label">
                    {name}
                  </Typography>
                </Button>
              )),
            inspector:
              hasMatch && selectedPanel
                ? {
                    title: labels[selectedPanel],
                    close: t("关闭资料", "Close panel"),
                    onClose: () => inspect(undefined),
                    content: detailsPattern(
                      row,
                      t,
                      selectedPanel === "issues",
                      (i) => {
                        setIssue(
                          i ?? { id: "new-" + row.issues.length, title: "", date: "", time: "", status: "open" },
                        );
                        launch("issue");
                      },
                      save,
                    ),
                  }
                : undefined,
          }}
        />
      </AppLayout>
      <Dialog
        open={!!modal}
        onOpenChange={(v) => {
          if (!v) {
            show(undefined);
            setNotice((n) => ({ ...n, title: "" }));
          }
        }}
      >
        {modal && (
          <DialogContent
            scrollable
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              restore?.focus({ preventScroll: true });
            }}
          >
            <DialogHeader
              title={titles[modal]}
              description={
                modal === "reset"
                  ? t("将清除本次演示中的消息和草稿。", "Clear this session’s messages and drafts?")
                  : undefined
              }
            />
            {feedback}
            <DialogBody>
              {(modal === "find" || modal === "quick") && (
                <Finder
                  rows={rows}
                  t={t}
                  choose={go}
                  quick={modal === "quick"}
                  insert={insert}
                  canInsert={writable}
                />
              )}
              {modal === "issue" && issue && <IssueForm issue={issue} t={t} save={save} />}
              {modal === "transfer" && <Handoff row={row} t={t} transfer={transfer} />}
              {modal === "settings" && (
                <AgentSettings
                  name={alias}
                  photo={photo}
                  t={t}
                  shortcut={shortcut}
                  save={(value, key, src) => {
                    setShortcut(key);
                    rename(value);
                    setPhoto(src);
                    show(undefined);
                    notify(t("已保存设置", "Settings saved"));
                  }}
                />
              )}
              {modal === "agents" &&
                seats.map((s) => (
                  <Typography key={s}>
                    {s} · {rows.filter((c) => c.owner === s && c.stage !== "closed").length}{" "}
                    {t("个进行中", "open")}
                  </Typography>
                ))}
              {modal === "assist" && (
                <>
                  <Typography variant="caption">
                    {t("内部参考 · 模拟建议，不会自动发送", "Internal preview · never sent automatically")}
                  </Typography>
                  <Typography>{prompt}</Typography>
                  <CopyButton
                    text={prompt}
                    label={t("复制建议", "Copy suggestion")}
                    size="small"
                    variant="neutral"
                    mode="outline"
                  />
                  <Button size="small" disabled={!writable} onClick={() => insert(prompt)}>
                    {t("插入草稿", "Insert into draft")}
                  </Button>
                </>
              )}
              {modal === "reset" && (
                <Button
                  size="small"
                  onClick={() => {
                    setRows(samples());
                    pick("88001000");
                    setOpen(false);
                    setQueue("mine");
                    setStage("all");
                    rename(me);
                    setShortcut("enter");
                    setPhoto(undefined);
                    status("online");
                  }}
                >
                  {t("确认重置", "Reset demo")}
                </Button>
              )}
            </DialogBody>
          </DialogContent>
        )}
      </Dialog>
    </CopyFeedback.Provider>
  );
}
