"use client";

import * as React from "react";
import { FileText, MessageSquareText, PanelTopOpen, PanelTopClose, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { PromptInput } from "@/components/ui/composer";
import { CopyButton } from "@/components/ui/copy-button";
import { DatePicker, TimePicker } from "@/components/ui/date-picker";
import { SearchField, TextField } from "@/components/ui/field-controls";
import { Form, FieldError } from "@/components/ui/form";
import { Navbar } from "@/components/ui/layout";
import { ChatConversation, ChatListView, QueueFilters } from "@/components/ui/messaging";
import { DisclosureFields, DisclosureGroup } from "@/components/ui/navigation";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Typography } from "@/components/ui/surface";
import { Textarea } from "@/components/ui/input";
import { Divider } from "@/components/ui/misc";
import { Label } from "@/components/ui/label";
import { inView, me, preview, stages, views, type Thread, type ViewKey, type Issue } from "./support-model";

export type Translate = (cn: string, en: string) => string;
export function Choices({
  label,
  value,
  select,
  items,
}: {
  label: string;
  value: string;
  select: (key: string) => void;
  items: readonly (readonly [string, string])[];
}) {
  return (
    <Select value={value} onValueChange={select}>
      <SelectTrigger size="small" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map(([key, title]) => (
          <SelectItem key={key} value={key}>
            {title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function queueRows(rows: Thread[], t: Translate, group = false) {
  return rows.map((c) => ({
    id: c.id,
    title: c.name,
    time: c.messages.at(-1)?.time,
    unread: c.unread,
    preview: c.draft ? t("草稿 · ", "Draft · ") + c.draft : preview(c),
    detail: t("国内 App", "App") + " · " + t(stages[c.stage][0], stages[c.stage][1]),
    section:
      group && c.stage === "waiting"
        ? t("待接入", "Queue") + " " + rows.filter((r) => r.stage === "waiting").length
        : undefined,
    owner: c.owner,
    wait: c.minutes ? t("已等候 " + c.minutes + " 分钟", c.minutes + " min") : undefined,
  }));
}
export function queuePattern(
  rows: Thread[],
  t: Translate,
  view: ViewKey,
  stage: string,
  active: string,
  choose: (id: string) => void,
  filter: (view: ViewKey, stage: string) => void,
) {
  const group = rows.filter((c) => inView(c, view));
  const visible = group.filter((c) => stage === "all" || c.stage === stage);
  const label = t("会话列表", "Conversations"),
    unread = t("未读", "Unread");
  return {
    header: (
      <Navbar
        segmented
        label={t("会话视图", "Views")}
        value={view}
        onValueChange={(key) => filter(key as ViewKey, "all")}
        items={Object.entries(views).map(([value, title]) => ({ value, label: t(title[0], title[1]) }))}
      />
    ),
    list: (
      <>
        <QueueFilters summary={unread + " " + visible.reduce((n, r) => n + r.unread, 0)}>
          <Choices
            label={t("处理阶段", "Stage")}
            value={stage}
            select={(s) => filter(view, s)}
            items={[
              ["all", t("处理阶段", "All stages")],
              ...Object.entries(stages).map(([s, l]) => [s, t(l[0], l[1])] as const),
            ]}
          />
        </QueueFilters>
        <ChatListView
          label={label}
          value={active}
          onValueChange={choose}
          queue={{ empty: t("没有符合条件的会话", "No matching conversations"), unreadLabel: unread }}
          threads={queueRows(visible, t, view !== "queue")}
        />
      </>
    ),
  };
}

export function replyPattern({
  row,
  t,
  edit,
  send,
  quick,
  claim,
  query,
  search,
  input,
  focusEditor,
  modifier,
  photo,
  expanded,
  toggle,
}: {
  row: Thread;
  t: Translate;
  edit: (draft: Partial<Thread>) => void;
  send: (text: string, files: File[]) => void;
  quick: () => void;
  claim: () => void;
  query: string | null;
  search: (q: string) => void;
  input: React.RefCallback<HTMLTextAreaElement>;
  focusEditor: () => void;
  modifier: boolean;
  photo?: string;
  expanded: boolean;
  toggle: () => void;
}) {
  const mine = row.owner === me && row.stage !== "closed";
  const match = row.messages.filter((m) => m.text.toLowerCase().includes(query?.trim().toLowerCase() || ""));
  const focus = () => requestAnimationFrame(focusEditor);
  return {
    detail: (
      <>
        {query !== null && (
          <SearchField
            autoFocus
            value={query}
            onValueChange={search}
            size="small"
            aria-label={t("消息关键词", "Message keyword")}
            placeholder={t("消息关键词", "Search in conversation")}
            clearLabel={t("清除", "Clear")}
          />
        )}
        <ChatConversation
          label={row.name}
          threadId={row.id}
          introduction={query === null && <Divider label={t("今天", "Today")} />}
          empty={t("未找到消息", "No messages found")}
          messages={match.map((m) => ({
            id: m.id,
            author: m.agent || row.name,
            text: m.text,
            time: m.time,
            outgoing: !!m.agent,
            files: m.files,
            reply: {
              photo: m.agent ? photo : undefined,
              quote: m.quote,
              receipt: m.read ? t("已读", "Read") : undefined,
              labels: { copy: t("复制消息", "Copy message"), quote: t("引用消息", "Quote message") },
              onQuote: mine
                ? () => {
                    edit({ quote: (m.agent || row.name) + " · " + (m.text || m.files?.[0]?.name) });
                    focus();
                  }
                : undefined,
            },
          }))}
        />
      </>
    ),
    footer:
      row.stage === "waiting" ? (
        <Button size="small" variant="primary" mode="solid" onClick={claim}>
          {t("认领会话", "Claim conversation")}
        </Button>
      ) : !mine ? (
        <Typography>
          {row.stage === "closed"
            ? t("会话已结案。", "Conversation closed.")
            : t("当前负责人", "Assigned to") + " · " + row.owner}
        </Typography>
      ) : (
        <PromptInput
          key={row.id}
          value={row.draft}
          onValueChange={(draft) => edit({ draft })}
          files={row.files}
          onFilesChange={(files) => edit({ files })}
          onSend={(d) => send(d.text, d.files)}
          inputRef={input}
          label={t("回复消息", "Message")}
          placeholder={t("发送给 ", "Message ") + row.name + "…"}
          reply={{
            send: t("发送给客户", "Send"),
            attach: t("添加附件", "Attach files"),
            quote: row.quote,
            clear: t("移除引用", "Clear quote"),
            onClear: () => {
              edit({ quote: undefined });
              focus();
            },
            expanded,
            modifier,
            onCollapse: toggle,
          }}
          actions={
            <>
              <Button
                size="xsmall"
                iconOnly
                variant="neutral"
                mode="ghost"
                aria-label={t("快捷回复", "Quick replies")}
                tooltip={t("快捷回复", "Quick replies")}
                onClick={quick}
              >
                <MessageSquareText />
              </Button>
              <Button
                size="xsmall"
                iconOnly
                variant="neutral"
                mode="ghost"
                aria-label={t("插入诊断日志请求", "Draft log request")}
                tooltip={t("插入诊断日志请求", "Draft log request")}
                onClick={() => {
                  const request = t(
                    "方便在问题再次发生后，通过 App 反馈入口提交诊断日志，并告诉我发生时间吗？",
                    "If it happens again, could you submit diagnostics from the app’s feedback screen and tell me when it happened?",
                  );
                  edit({ draft: row.draft ? row.draft + "\n" + request : request });
                  focus();
                }}
              >
                <FileText />
              </Button>
              <Button
                size="xsmall"
                iconOnly
                variant="neutral"
                mode="ghost"
                aria-label={expanded ? t("收起输入框", "Collapse editor") : t("展开输入框", "Expand editor")}
                onClick={toggle}
              >
                {expanded ? <PanelTopClose /> : <PanelTopOpen />}
              </Button>
            </>
          }
        />
      ),
  };
}

export function detailsPattern(
  row: Thread,
  t: Translate,
  issues: boolean,
  edit: (issue?: Issue) => void,
  save: (issue: Issue) => void,
) {
  const manage = row.owner === me;
  const groups = [
    {
      value: "summary",
      label: t("接待概况", "Overview"),
      content: (
        <DisclosureFields
          items={[
            [t("来源", "Source"), t("国内 App", "App")],
            [t("服务组", "Team"), t("国内客服", "CN support")],
            [t("负责人", "Owner"), row.owner || t("待认领", "Unassigned")],
            [t("处理阶段", "Stage"), t(stages[row.stage][0], stages[row.stage][1])],
          ]}
        />
      ),
    },
    {
      value: "issues",
      label: t("当前问题", "Issues") + " · " + row.issues.length,
      content: (
        <>
          {!row.issues.length && <Typography>{t("暂无问题记录", "No issues yet")}</Typography>}
          {row.issues.map((i) => (
            <React.Fragment key={i.id}>
              <Typography variant="label">{i.title}</Typography>
              <Typography variant="caption">
                {i.status === "verify"
                  ? t("等待用户验证", "Awaiting confirmation")
                  : i.status === "closed"
                    ? t("已结案", "Closed")
                    : t("跟进中", "In progress")}{" "}
                {i.date} {i.time}
              </Typography>
              {i.progress && <Typography>{i.progress}</Typography>}
              {i.status === "verify" && (
                <Typography variant="caption">
                  {t(
                    "客户确认问题已解决后，再将这条问题结案。",
                    "Resolve this issue after the customer confirms it is fixed.",
                  )}
                </Typography>
              )}
              {manage && (
                <ButtonGroup>
                  <Button variant="neutral" mode="outline" size="xsmall" onClick={() => edit(i)}>
                    {t("编辑", "Edit")}
                  </Button>
                  <Button
                    variant="neutral"
                    mode="outline"
                    size="xsmall"
                    onClick={() =>
                      save({
                        ...i,
                        status: i.status === "open" ? "verify" : i.status === "verify" ? "closed" : "open",
                      })
                    }
                  >
                    {i.status === "open"
                      ? t("发起验证", "Verify")
                      : i.status === "verify"
                        ? t("确认结案", "Resolve")
                        : t("重开", "Reopen")}
                  </Button>
                </ButtonGroup>
              )}
            </React.Fragment>
          ))}
          {manage && (
            <Button variant="neutral" mode="outline" size="small" onClick={() => edit()}>
              <Plus />
              {t("新增问题", "Add issue")}
            </Button>
          )}
        </>
      ),
    },
    {
      value: "profile",
      label: t("客户与设备", "Customer & device"),
      content: (
        <DisclosureFields
          items={[
            [t("客户", "Customer"), row.name],
            [t("设备型号", "Model"), row.device],
            [t("操作系统", "System"), row.os],
          ]}
        />
      ),
    },
    ...(row.handoff
      ? [
          {
            value: "handoff",
            label: t("交接摘要", "Handoff notes"),
            content: <Typography>{row.handoff}</Typography>,
          },
        ]
      : []),
    {
      value: "ids",
      label: t("会话详情", "Session details"),
      content: (
        <>
          <DisclosureFields
            items={[
              [t("用户 ID", "Customer ID"), row.id],
              [t("会话 ID", "Session ID"), "viaim-demo-" + row.id],
            ]}
          />
          <CopyButton
            text={"viaim-demo-" + row.id}
            label={t("复制会话 ID", "Copy session ID")}
            size="xsmall"
            variant="neutral"
            mode="outline"
          />
        </>
      ),
    },
  ];
  return (
    <DisclosureGroup
      key={row.id + issues}
      multiple
      defaultValue={issues ? ["issues"] : ["summary", "issues", "profile"]}
      items={issues ? [groups[1], groups[0], ...groups.slice(2)] : groups}
    />
  );
}

export function IssueForm({ issue, t, save }: { issue: Issue; t: Translate; save: (issue: Issue) => void }) {
  const [item, set] = React.useState(issue);
  const [error, show] = React.useState("");
  const status = t("处理状态", "Status");
  return (
    <Form
      onValidSubmit={() => {
        if (!!item.date !== !!item.time)
          return show(
            t("请同时选择日期和时间，或将两项都留空。", "Choose both a date and a time, or leave both empty."),
          );
        save({ ...item, title: item.title.trim(), progress: item.progress?.trim() });
      }}
    >
      <TextField
        label={t("问题摘要", "Summary")}
        required
        value={item.title}
        onChange={(e) => set({ ...item, title: e.target.value })}
        validate={(v) => (v.trim() ? undefined : t("请填写问题摘要", "Enter a summary"))}
      />
      <Textarea
        aria-label={t("处理进展", "Progress")}
        placeholder={t("记录已尝试的步骤和结果（仅坐席可见）", "Steps taken and results (internal only)")}
        value={item.progress ?? ""}
        onChange={(e) => set({ ...item, progress: e.target.value })}
      />
      <Label>{status}</Label>
      <Choices
        label={status}
        value={item.status}
        select={(s) => set({ ...item, status: s as Issue["status"] })}
        items={[
          ["open", t("跟进中", "In progress")],
          ["verify", t("等待用户验证", "Awaiting confirmation")],
          ["closed", t("已结案", "Closed")],
        ]}
      />
      <DatePicker
        label={t("下次跟进日期（可选）", "Next follow-up (optional)")}
        locale={t("zh-CN", "en-US")}
        value={item.date}
        onValueChange={(date) => {
          show("");
          set({ ...item, date });
        }}
      />
      <TimePicker
        locale={t("zh-CN", "en-US")}
        label={t("跟进时间（北京时间）", "Time (Beijing)")}
        minuteStep={1}
        value={item.time}
        onValueChange={(time) => {
          show("");
          set({ ...item, time });
        }}
      />
      <FieldError>{error}</FieldError>
      <Button size="small" type="submit" variant="primary" mode="solid">
        {t("保存问题", "Save issue")}
      </Button>
    </Form>
  );
}
