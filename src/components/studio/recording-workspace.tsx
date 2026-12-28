"use client";

import * as React from "react";
import {
  AudioLines,
  ClipboardList,
  CloudOff,
  Copy,
  Download,
  FileText,
  GitFork,
  ListChecks,
  NotebookPen,
  Pencil,
  Redo2,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { AudioPlayer, type Track } from "@/components/ui/audio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FileTree } from "@/components/ui/collections";
import { CopyButton } from "@/components/ui/copy-button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ControlField, SearchField } from "@/components/ui/field-controls";
import { FieldError } from "@/components/ui/form";
import { Textarea } from "@/components/ui/input";
import { AppLayout, Navbar, SplitView } from "@/components/ui/layout";
import { LinkButton } from "@/components/ui/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, Surface, Typography } from "@/components/ui/surface";
import { Switch } from "@/components/ui/switch";
import type { View } from "./navigation";
import { synthesizeTrack } from "./sample-audio";
import {
  changeDraft,
  defaults,
  readPreferences,
  samples,
  speaker,
  stamp,
  stepDraft,
  storageKey,
  transcript,
  type Preferences,
  type Recording,
} from "./recording-model";

type Update = (patch: Partial<Recording>) => void;

function Cancel() {
  return (
    <DialogClose asChild>
      <Button variant="neutral" mode="outline">
        取消
      </Button>
    </DialogClose>
  );
}

function RecordingPreferences({
  initial,
  apply,
  standalone = false,
}: {
  initial: Preferences;
  apply: (value: Preferences) => void;
  standalone?: boolean;
}) {
  const [value, set] = React.useState(initial);
  const [status, report] = React.useState("");
  const [error, fail] = React.useState("");
  function change(patch: Partial<Preferences>) {
    set({ ...value, ...patch });
    report("");
    fail("");
  }
  function save() {
    try {
      const data = JSON.stringify(value);
      localStorage.setItem(storageKey, data);
      if (localStorage.getItem(storageKey) !== data) throw Error();
      apply(value);
      report("已保存到此浏览器");
      fail("");
    } catch {
      fail("无法保存。请允许浏览器使用本地存储后重试。");
    }
  }
  return (
    <Surface flow="section">
      <Surface flow="field">
        <Typography variant="label">转写显示</Typography>
        <Select value={value.language} onValueChange={(language) => change({ language })}>
          <SelectTrigger aria-label="转写显示">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="zh">仅原文</SelectItem>
            <SelectItem value="en">仅译文</SelectItem>
            <SelectItem value="both">原文与译文</SelectItem>
          </SelectContent>
        </Select>
        <Typography variant="caption">没有译文时显示原文。编辑时始终使用原文。</Typography>
      </Surface>
      <ControlField label="显示说话人">
        <Switch checked={value.speakers} onCheckedChange={(speakers) => change({ speakers })} />
      </ControlField>
      <ControlField direction="start" label="在复制和导出的文字中保留每段录音的时间戳">
        <Checkbox checked={value.timestamps} onCheckedChange={(on) => change({ timestamps: on === true })} />
      </ControlField>
      <FieldError>{error}</FieldError>
      {status && (
        <Typography role="status" variant="caption">
          {status}
        </Typography>
      )}
      <Surface flow="split">
        <Button variant="primary" mode="ghost" size="small" onClick={() => change(defaults)}>
          <RotateCcw />
          重置
        </Button>
        <Surface flow="row">
          {standalone ? (
            <Button variant="neutral" mode="outline" onClick={() => change(initial)}>
              取消
            </Button>
          ) : (
            <Cancel />
          )}
          <Button onClick={save}>
            <Save />
            {error ? "重试" : "保存设置"}
          </Button>
        </Surface>
      </Surface>
    </Surface>
  );
}

function PreferencesDialog({ initial, apply }: { initial: Preferences; apply: (value: Preferences) => void }) {
  const [open, show] = React.useState(false);
  return (
    <Dialog open={open} onOpenChange={show}>
      <DialogTrigger asChild>
        <Button variant="neutral" mode="ghost" size="small">
          <Settings />
          偏好设置
        </Button>
      </DialogTrigger>
      <DialogContent scrollable>
        <DialogHeader title="录音偏好" description="修改仅适用于此浏览器中的录音案例。" />
        <DialogBody>
          <RecordingPreferences
            initial={initial}
            apply={(value) => {
              apply(value);
              show(false);
            }}
          />
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

function Confirm({
  trigger,
  title,
  message,
  action,
  confirm,
}: {
  trigger: React.ReactElement;
  title: string;
  message: string;
  action: string;
  confirm: () => void;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent scrollable>
        <DialogHeader title={title} description={message} />
        <DialogFooter>
          <Cancel />
          <DialogClose asChild>
            <Button variant="danger" mode="solid" onClick={confirm}>
              {action}
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RecordingLibrary({
  items,
  active,
  pick,
  batch,
  selected,
  toggle,
  reset,
}: {
  items: Recording[];
  active?: string;
  pick: (id: string) => void;
  batch: boolean;
  selected: string[];
  toggle: (id: string) => void;
  reset: () => void;
}) {
  if (!items.length)
    return (
      <EmptyState
        title="没有匹配的录音"
        action={
          <Button variant="primary" mode="ghost" onClick={reset}>
            <RotateCcw />
            重置筛选
          </Button>
        }
      />
    );
  return (
    <>
      {items.map((item) =>
        batch ? (
          <Surface key={item.id} flow="list">
            <ControlField direction="start" label={item.title} description={item.date + " · " + item.source}>
              <Checkbox checked={selected.includes(item.id)} onCheckedChange={() => toggle(item.id)} />
            </ControlField>
          </Surface>
        ) : (
          <Button
            key={item.id}
            variant="neutral"
            mode="ghost"
            layout="row"
            aria-current={item.id === active ? "page" : undefined}
            onClick={() => pick(item.id)}
          >
            <Surface flow="detail">
              <Typography as="span" variant="label">
                {item.title}
              </Typography>
              <Typography as="span" variant="caption">
                {item.date} · {item.source}
                {item.local ? " · 仅本地" : ""}
              </Typography>
            </Surface>
            {item.draft ? (
              <Badge status="neutral">草稿</Badge>
            ) : item.failed ? (
              <Badge status="danger">
                <CloudOff />
                未同步
              </Badge>
            ) : item.low ? (
              <Badge status="neutral">低音质</Badge>
            ) : null}
          </Button>
        ),
      )}
    </>
  );
}

function ShareTranscript({ row, prefs }: { row: Recording; prefs: Preferences }) {
  const both = transcript(row, prefs, "both");
  const original = transcript(row, prefs, "zh");
  const language = row.translation ? prefs.language : "zh";
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="small" variant="neutral" mode="ghost" iconOnly aria-label="复制与导出" tooltip="复制与导出">
          <Copy />
        </Button>
      </DialogTrigger>
      <DialogContent scrollable>
        <DialogHeader
          title="复制与导出"
          description={row.edited && row.translation ? row.title + " · 译文仍是原始版本" : row.title}
        />
        <DialogBody>
          <CopyButton label="复制原文" variant="neutral" mode="outline" text={original} />
          <CopyButton label="复制原文与译文" variant="neutral" mode="outline" disabled={!row.translation} text={both} />
          <CopyButton
            label="仅复制译文"
            variant="neutral"
            mode="outline"
            disabled={!row.translation}
            text={transcript(row, prefs, "en")}
          />
          {!row.translation && <Typography variant="caption">暂无对应译文，可复制或导出原文。</Typography>}
          <Typography variant="caption">
            导出当前显示语言{prefs.timestamps ? "，含时间戳" : "，不含时间戳"}。
          </Typography>
          <LinkButton
            variant="primary"
            mode="solid"
            download={row.title + ".txt"}
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(transcript(row, prefs, language))}
          >
            <Download />
            导出 TXT
          </LinkButton>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

function ReviewActions({
  row,
  update,
  prefs,
  notes,
  inspect,
}: {
  row: Recording;
  update: Update;
  prefs: Preferences;
  notes: boolean;
  inspect: (open: boolean) => void;
}) {
  const { draft } = row;
  if (row.trash)
    return (
      <Button
        size="small"
        variant="neutral"
        mode="outline"
        aria-label="恢复录音"
        onClick={() => update({ trash: false })}
      >
        <RotateCcw />
        恢复录音
      </Button>
    );
  if (draft)
    return (
      <>
        <Button
          size="small"
          variant="neutral"
          mode="ghost"
          iconOnly
          aria-label="撤销"
          tooltip="撤销"
          disabled={!draft.past.length}
          onClick={() => update({ draft: stepDraft(draft, true) })}
        >
          <Undo2 />
        </Button>
        <Button
          size="small"
          variant="neutral"
          mode="ghost"
          iconOnly
          aria-label="重做"
          tooltip="重做"
          disabled={!draft.future.length}
          onClick={() => update({ draft: stepDraft(draft, false) })}
        >
          <Redo2 />
        </Button>
        <Confirm
          title="放弃本次修改？"
          message="放弃后，转写将恢复为上次保存的内容。"
          action="放弃修改"
          confirm={() => update({ draft: undefined })}
          trigger={
            <Button size="small" variant="neutral" mode="ghost" iconOnly aria-label="取消编辑" tooltip="取消编辑">
              <X />
            </Button>
          }
        />
        <Button
          size="small"
          aria-label="保存转写"
          disabled={draft.lines.some((line) => !line.trim())}
          onClick={() =>
            update({
              lines: draft.lines,
              draft: undefined,
              edited: row.edited || draft.lines.some((l, i) => l !== row.lines[i]),
            })
          }
        >
          <Save />
          保存转写
        </Button>
      </>
    );
  return (
    <>
      <Button
        size="small"
        variant="neutral"
        mode="ghost"
        iconOnly
        aria-label="编辑转写"
        tooltip="编辑转写"
        onClick={() => update({ draft: { lines: row.lines, past: [], future: [] } })}
      >
        <Pencil />
      </Button>
      <ShareTranscript row={row} prefs={prefs} />
      <Button
        size="small"
        variant="neutral"
        mode="ghost"
        aria-label="录音笔记"
        aria-pressed={notes}
        tooltip="录音笔记"
        onClick={() => inspect(!notes)}
      >
        <NotebookPen />
        录音笔记
      </Button>
    </>
  );
}

function TranscriptReview({
  row,
  update,
  prefs,
  media,
}: {
  row: Recording;
  update: Update;
  prefs: Preferences;
  media: React.RefObject<HTMLAudioElement | null>;
}) {
  const { translation } = row;
  const draft = row.trash ? undefined : row.draft;
  const language = draft || !translation ? "zh" : prefs.language;
  return (
    <Surface flow="reading" aria-label="转写内容">
      <Surface flow="split">
        <Typography variant="caption">
          {row.source} · {row.date} · 00:24
        </Typography>
        {row.failed && !row.trash ? (
          <Button size="xsmall" variant="primary" mode="ghost" onClick={() => update({ failed: false })}>
            <RotateCcw />
            重试同步
          </Button>
        ) : (
          <Typography variant="caption">{row.trash ? "只读预览" : row.local ? "仅本地" : "已同步"}</Typography>
        )}
      </Surface>
      {draft && <Typography variant="caption">正在编辑原文。修改仅在本次预览生效。</Typography>}
      {row.edited && translation && <Typography variant="caption">原文已修改，译文仍是原始版本。</Typography>}
      {(draft?.lines ?? row.lines).map((line, i) => (
        <Surface key={i} flow="field">
          <Surface flow="inline">
            <Button
              size="xsmall"
              variant="neutral"
              mode="outline"
              aria-label={"跳转到 " + stamp(i)}
              onClick={() => {
                if (media.current) media.current.currentTime = i * 6;
              }}
            >
              {stamp(i)}
            </Button>
            {prefs.speakers && <Typography variant="label">{speaker(i)}</Typography>}
          </Surface>
          {draft ? (
            <>
              <Textarea
                aria-label={"第" + (i + 1) + "段原文"}
                value={line}
                aria-invalid={!line.trim()}
                onChange={(e) => update({ draft: changeDraft(draft, i, e.target.value) })}
              />
              <FieldError>{!line.trim() && "请填写本段原文。"}</FieldError>
            </>
          ) : (
            <>
              {language !== "en" && <Typography>{line}</Typography>}
              {language !== "zh" && (
                <Typography variant={language === "both" ? "muted" : "body"}>{translation?.[i]}</Typography>
              )}
            </>
          )}
        </Surface>
      ))}
    </Surface>
  );
}

function RecordingNotes({ row, update }: { row: Recording; update: Update }) {
  const [tab, set] = React.useState("summary");
  const done = row.done ?? [];
  return (
    <Surface flow="section">
      <Navbar
        segmented
        activationMode="manual"
        label="笔记视图"
        value={tab}
        onValueChange={set}
        items={[
          { value: "summary", label: "摘要", icon: <FileText /> },
          { value: "tasks", label: "待办", icon: <ClipboardList /> },
          { value: "map", label: "脑图", icon: <GitFork /> },
        ]}
      />
      <Typography variant="subtitle">{row.title}</Typography>
      {tab === "summary" ? (
        <Typography>{row.summary}</Typography>
      ) : tab === "tasks" ? (
        row.todo.map((task) => (
          <ControlField key={task} direction="start" label={task}>
            <Checkbox
              checked={done.includes(task)}
              onCheckedChange={(on) => update({ done: on ? [...done, task] : done.filter((t) => t !== task) })}
            />
          </ControlField>
        ))
      ) : (
        <FileTree
          expanded
          label="笔记脑图"
          nodes={[
            {
              id: "root",
              name: row.title,
              children: [
                { id: "summary", name: "摘要", children: [{ id: "brief", name: row.summary, icon: <FileText /> }] },
                {
                  id: "tasks",
                  name: "待办",
                  children: row.todo.map((task) => ({ id: task, name: task, icon: <ClipboardList /> })),
                },
              ],
            },
          ]}
        />
      )}
      <Typography variant="caption">笔记来自示例录音，编辑原文不会重新生成笔记。</Typography>
    </Surface>
  );
}

function ReviewPlayer({ id, media }: { id: string; media: React.RefObject<HTMLAudioElement | null> }) {
  const [track, set] = React.useState<Track>();
  React.useEffect(() => {
    let src: string | undefined;
    const frame = requestAnimationFrame(() => {
      const offset = samples.findIndex((item) => item.id === id) * 30;
      const audio = synthesizeTrack(
        [196, 247, 294, 370, 294, 247, 220, 196].map((note) => note + offset),
        true,
      );
      src = audio.src;
      set({ title: "本地合成试听", ...audio });
    });
    return () => {
      cancelAnimationFrame(frame);
      if (src) URL.revokeObjectURL(src);
    };
  }, [id]);
  return track ? (
    <AudioPlayer tracks={[track]} mediaRef={media} jumpSeconds={15} />
  ) : (
    <Typography variant="caption">正在准备音频…</Typography>
  );
}

export function RecordingWorkspace({ view }: { view: View }) {
  const library = view.item === "Recording library";
  const preferences = view.item === "Recording preferences";
  const review = view.item === "Transcript review";
  const [rows, setRows] = React.useState(samples);
  const [prefs, apply] = React.useState(() => {
    try {
      return readPreferences();
    } catch {
      return defaults;
    }
  });
  const [query, find] = React.useState("");
  const [scope, filter] = React.useState("all");
  const [active, pick] = React.useState(rows[0].id);
  const [open, show] = React.useState(false);
  const [notes, inspect] = React.useState(false);
  const [batch, manage] = React.useState(false);
  const [selected, select] = React.useState<string[]>([]);
  const media = React.useRef<HTMLAudioElement>(null);
  const trash = scope === "trash";
  const items = rows.filter(
    (item) =>
      !!item.trash === trash &&
      (scope !== "low" || item.low) &&
      [item.title, item.source, ...item.lines].some((text) => text.toLowerCase().includes(query.trim().toLowerCase())),
  );
  const row = items.find((item) => item.id === active) ?? items[0];
  const panel = notes && !!row && !row.draft && !trash;
  function update(patch: Partial<Recording>) {
    setRows((list) => list.map((item) => (item.id === row.id ? { ...item, ...patch } : item)));
    if (patch.draft) inspect(false);
    if (patch.trash === false) {
      filter("all");
      pick(row.id);
      show(false);
    }
  }
  function back() {
    media.current?.pause();
    show(false);
  }
  function reset() {
    find("");
    filter("all");
    leaveBatch();
  }
  function leaveBatch() {
    manage(false);
    select([]);
  }
  function move() {
    setRows((list) => list.map((item) => (selected.includes(item.id) ? { ...item, trash: !trash } : item)));
    leaveBatch();
    show(false);
    inspect(false);
  }
  const expand =
    view.tab === "Pages" && !view.native
      ? {
          label: view.full ? "返回 Vision UI" : "展开案例",
          active: !!view.full,
          toggle: () => {
            window.history.pushState(null, "", (view.legacyPages ? "#pages/recording-workspace" : "#templates/recording-workspace") + (view.full ? "" : "/full"));
            window.dispatchEvent(new Event("studio:navigate"));
          },
        }
      : undefined;
  const header = (
    <SearchField
      aria-label="搜索录音"
      placeholder="搜索标题、来源或原文"
      clearLabel="清空搜索"
      value={query}
      onValueChange={find}
    />
  );
  const filters = (
    <Navbar
      segmented
      label="录音范围"
      value={scope}
      onValueChange={(value) => {
        filter(value);
        inspect(false);
        show(false);
        leaveBatch();
      }}
      items={[
        { value: "all", label: "全部" },
        { value: "low", label: "低音质 " + rows.filter((item) => item.low && !item.trash).length },
        { value: "trash", label: "回收站" },
      ]}
    />
  );
  const footer = (
    <Surface flow="row">
      {batch ? (
        <>
          <Button size="small" mode="ghost" variant="neutral" onClick={leaveBatch}>
            取消
          </Button>
          {trash ? (
            <Button size="small" disabled={!selected.length} onClick={move}>
              <RotateCcw />
              恢复 ({selected.length})
            </Button>
          ) : (
            <Confirm
              title={"移入回收站 (" + selected.length + ")？"}
              message={rows
                .filter((item) => selected.includes(item.id))
                .map((item) => item.title)
                .join("、")}
              confirm={move}
              action="移入回收站"
              trigger={
                <Button size="small" variant="danger" mode="outline" disabled={!selected.length}>
                  <Trash2 />
                  移除 ({selected.length})
                </Button>
              }
            />
          )}
        </>
      ) : (
        <>
          <Typography variant="caption">{items.length} 条录音</Typography>
          <Button variant="neutral" mode="ghost" size="small" disabled={!items.length} onClick={() => manage(true)}>
            <ListChecks />
            批量管理
          </Button>
        </>
      )}
    </Surface>
  );
  return (
    <AppLayout
      workbar={{
        title: "录音工作台 · 示例",
        mark: (
          <Typography variant="subtitle">
            <AudioLines /> POVA AI
          </Typography>
        ),
        expand,
      }}
      header={preferences ? undefined : <PreferencesDialog initial={prefs} apply={apply} />}
    >
      {preferences ? (
        <Surface flow="reading">
          <Typography variant="heading">录音偏好</Typography>
          <RecordingPreferences initial={prefs} apply={apply} standalone />
        </Surface>
      ) : (
        <SplitView
          label="调整录音列表宽度"
          backLabel="返回录音列表"
          open={review || open}
          onBack={back}
          list={
            <Surface flow="list">
              {filters}
              <RecordingLibrary
                items={items}
                active={row?.id}
                pick={(id) => {
                  pick(id);
                  show(!library);
                  inspect(false);
                }}
                batch={batch}
                selected={selected}
                toggle={(id) =>
                  select(selected.includes(id) ? selected.filter((key) => key !== id) : [...selected, id])
                }
                reset={reset}
              />
            </Surface>
          }
          detail={
            row ? (
              <TranscriptReview key={row.id} row={row} update={update} prefs={prefs} media={media} />
            ) : (
              <EmptyState title="请选择录音" />
            )
          }
          workspace={{
            escapeToParent: true,
            solo: library ? "queue" : review ? "reply" : undefined,
            storageKey: "visionui.recording.library.width",
            listHeader: header,
            listFooter: footer,
            heading: <Typography variant="subtitle">{row?.title ?? "转写"}</Typography>,
            actions: row && <ReviewActions row={row} update={update} prefs={prefs} notes={notes} inspect={inspect} />,
            footer: row && !library && <ReviewPlayer key={row.id} id={row.id} media={media} />,
            inspector: panel
              ? {
                  title: "录音笔记",
                  close: "关闭笔记",
                  onClose: () => inspect(false),
                  content: <RecordingNotes key={row.id} row={row} update={update} />,
                }
              : undefined,
          }}
        />
      )}
    </AppLayout>
  );
}
