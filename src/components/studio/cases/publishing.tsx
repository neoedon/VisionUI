"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { ListView } from "@/components/ui/collections";
import { SearchField } from "@/components/ui/field-controls";
import { Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/misc";
import { LinkButton } from "@/components/ui/navigation";
import { EmptyState, Surface, Timeline, Typography } from "@/components/ui/surface";
import { CheckboxGroup } from "@/components/ui/choice-group";
import { CodeBlock } from "@/components/ui/writing";
import { textList, useTemplateDocument } from "../template-store";
import { Download, Filter, options, Panel } from "./shared";

type Block = { id: string; kind: string; body: string };
const kinds = ["Heading", "Paragraph", "Pull quote"];
const seed: Block[] = [
  { id: "title", kind: "Heading", body: "Estuary / production notes" },
  {
    id: "intro",
    kind: "Paragraph",
    body: "The spring atlas follows six tidal routes. This proof brings the route index, sound notes and revised cover together for the first time.",
  },
  { id: "quote", kind: "Pull quote", body: "At low tide the footpath returns, and the map changes with it." },
];
function isPage(v: unknown): v is Block[] {
  return (
    Array.isArray(v) &&
    v.every((b) => b && typeof b.id === "string" && kinds.includes(b.kind) && typeof b.body === "string") &&
    new Set(v.map((b) => b.id)).size === v.length
  );
}
export function PageEditor() {
  const [blocks, save] = useTemplateDocument("press-bulletin", seed, isPage);
  const [id, select] = React.useState("title");
  const block = blocks.find((b) => b.id === id) ?? blocks[0];
  const index = blocks.indexOf(block);
  const [kind, choose] = React.useState("Paragraph");
  const label = React.useId();
  function move(by: number) {
    if (!block) return;
    save((prev) => {
      const from = prev.findIndex((b) => b.id === block.id),
        to = from + by;
      if (from < 0 || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  }
  function add() {
    const next = { id: crypto.randomUUID(), kind, body: "" };
    save((prev) => [...prev, next]);
    select(next.id);
  }
  const markdown = blocks
    .map((b) => (b.kind === "Heading" ? "## " : b.kind === "Pull quote" ? "> " : "") + b.body)
    .join("\n\n");
  return (
    <Surface flow="section">
      <Surface flow="split">
        <Typography variant="heading">Bulletin desk</Typography>
        <Download file="field-bulletin.md" content={markdown}>
          Download Markdown
        </Download>
      </Surface>
      <Surface flow="columns">
        <Panel
          title="Document outline"
          description="Choose a block to edit. Changes are saved on this device."
        >
          {!!blocks.length && (
            <ListView
              label="Bulletin blocks"
              searchable={false}
              pageSize={8}
              value={block.id}
              onValueChange={select}
              items={blocks.map((b, i) => ({
                value: b.id,
                label: i + 1 + ". " + b.kind,
                description: b.body.slice(0, 56) || "Empty block",
              }))}
            />
          )}
          <Filter label="New block type" values={kinds} value={kind} onChange={choose} />
          <Button variant="neutral" mode="outline" onClick={add}>
            Insert block
          </Button>
          {block && (
            <>
              <Label htmlFor={label}>{block.kind} text</Label>
              <Textarea
                id={label}
                value={block.body}
                onChange={(e) =>
                  save(blocks.map((b) => (b.id === block.id ? { ...b, body: e.target.value } : b)))
                }
              />
              <ButtonGroup>
                <Button
                  variant="neutral"
                  mode="outline"
                  size="small"
                  disabled={index === 0}
                  onClick={() => move(-1)}
                >
                  Move up
                </Button>
                <Button
                  variant="neutral"
                  mode="outline"
                  size="small"
                  disabled={index === blocks.length - 1}
                  onClick={() => move(1)}
                >
                  Move down
                </Button>
                <Button
                  variant="neutral"
                  mode="ghost"
                  size="small"
                  onClick={() => {
                    select((blocks[index + 1] ?? blocks[index - 1])?.id ?? "");
                    save(blocks.filter((b) => b.id !== block.id));
                  }}
                >
                  Remove block
                </Button>
              </ButtonGroup>
            </>
          )}
        </Panel>
        <Panel title="Edition preview" description={"Bulletin 04 · " + blocks.length + " blocks"}>
          {blocks.map((b) =>
            b.kind === "Pull quote" ? (
              <Surface tone="subtle" key={b.id}>
                <Typography variant="subtitle">{b.body && "“" + b.body + "”"}</Typography>
              </Surface>
            ) : (
              <Typography key={b.id} variant={b.kind === "Heading" ? "title" : "body"}>
                {b.body}
              </Typography>
            ),
          )}
          {!blocks.length && <Typography>Insert a block to begin your bulletin.</Typography>}
        </Panel>
      </Surface>
    </Surface>
  );
}

const archive = [
  {
    folder: "Editorial",
    file: "imprint.md",
    owner: "Mira Vale",
    rev: 3,
    body: "# Spring imprint\n\nEditor: Mira Vale\nPrinter: Alder Press\nPaper: 100 gsm uncoated\nEdition of 2,000 copies.",
    history: ["Corrected print quantity", "Confirmed the paper stock", "Approved colophon"],
  },
  {
    folder: "Editorial",
    file: "route-index.csv",
    owner: "Asha Lin",
    rev: 2,
    body: "Route,Start,Distance km\nNorth inlet,Beacon 4,6.2\nSalt marsh,Lock 2,3.8\nSouth channel,Old pier,5.1",
    history: ["Imported field routes", "Checked distances"],
  },
  {
    folder: "Production",
    file: "press-ticket.txt",
    owner: "Leon Park",
    rev: 2,
    body: "Press ticket 41\nCover: 300 gsm\nInside: 100 gsm\nInk: black + spruce\nHold plates until proof is signed.",
    history: ["Opened press ticket", "Added ink drawdown"],
  },
  {
    folder: "Production",
    file: "dispatch.csv",
    owner: "Jo Reed",
    rev: 1,
    body: "Batch,Destination,Cartons\nA,West depot,14\nB,East depot,8",
    history: ["Prepared dispatch manifest"],
  },
  {
    folder: "Rights",
    file: "image-credits.md",
    owner: "Mira Vale",
    rev: 2,
    body: "# Image credits\n\nCover photograph: West Basin Survey\nMap plates: Field Office\nPermission: print edition only.",
    history: ["Logged image credits", "Confirmed print license"],
  },
  {
    folder: "Rights",
    file: "permissions.txt",
    owner: "Asha Lin",
    rev: 1,
    body: "Interview 04: signed print permission\nInterview 05: attribution required\nInterview 06: omit the location from captions",
    history: ["Reviewed contributor consent"],
  },
];
export function FileExplorer() {
  const [folder, pick] = React.useState("Editorial"),
    [file, select] = React.useState(archive[0].file);
  const files = archive.filter((f) => f.folder === folder);
  const current = files.find((f) => f.file === file) ?? files[0];
  return (
    <Surface flow="section">
      <Typography variant="heading">Production archive / Spring edition</Typography>
      <Surface flow="columns">
        <Panel title="Folders">
          <ListView
            label="Archive folders"
            searchable={false}
            value={folder}
            onValueChange={(v) => {
              pick(v);
              select(archive.find((f) => f.folder === v)!.file);
            }}
            items={[...new Set(archive.map((f) => f.folder))].map((value) => ({
              label: value,
              value,
              description:
                "Spring edition · " + archive.filter((f) => f.folder === value).length + " documents",
            }))}
          />
        </Panel>
        <Panel title={folder} description="Select a document to inspect its current revision.">
          <ListView
            label="Source documents"
            value={current.file}
            onValueChange={select}
            searchable={false}
            items={files.map((f) => ({
              value: f.file,
              label: f.file,
              description: f.owner + " · Revision " + f.rev,
            }))}
          />
        </Panel>
      </Surface>
      <Panel title={current.file} description={folder + " / " + current.file + " · " + current.owner}>
        <Badge status="neutral">Revision {current.rev}</Badge>
        <CodeBlock code={current.body} language={current.file.split(".").at(-1)} highlight={false} />
        <Timeline
          label="Revision history"
          items={current.history.map((title, i) => ({ id: String(i), time: "r" + (i + 1), title }))}
        />
        <Download file={current.file} content={current.body}>
          Download source file
        </Download>
      </Panel>
    </Surface>
  );
}

const guides = [
  {
    id: "press",
    title: "Release a print proof",
    topic: "Production",
    prereq: "A press ticket, the signed PDF and its revision number.",
    steps: [
      {
        name: "Identify the revision",
        body: "Verify that the printer and editor refer to the same edition and proof.",
        code: "edition: estuary-spring\nproof: 04\nrevision: 3",
      },
      {
        name: "Check the output ticket",
        body: "Read back the paper and ink requirements against the press ticket.",
        code: "stock: uncoated-100\ninks: [black, spruce]\nbleed_mm: 3",
      },
      {
        name: "Record approval",
        body: "Attach the proof number to the production handoff before releasing plates.",
        code: "approved_proof: 04-r3\nhandoff: plate-room",
      },
    ],
  },
  {
    id: "shipment",
    title: "Prepare a wholesale shipment",
    topic: "Dispatch",
    prereq: "A picked order and a confirmed distribution address.",
    steps: [
      {
        name: "Match the invoice",
        body: "Compare the buyer and destination with the dispatch ledger.",
        code: "order: FS-1804\naccount: Low Tide Books\nregion: West",
      },
      {
        name: "Count the editions",
        body: "Count titles separately and initial the carton manifest.",
        code: "estuary: 6\nmargins: 8\ncartons: 1",
      },
      {
        name: "Release to the carrier",
        body: "Save the carrier and collection reference on the packing slip.",
        code: "service: ground\ncollection: WEST-041\nstate: dispatched",
      },
    ],
  },
  {
    id: "rights",
    title: "Clear image permissions",
    topic: "Editorial",
    prereq: "The contributor’s credit line and written usage terms.",
    steps: [
      {
        name: "Identify the asset",
        body: "Record the file and contributor as they appear on the signed release.",
        code: "asset: inlet-cover.tif\ncredit: West Basin Survey",
      },
      {
        name: "Verify the uses",
        body: "Separate print permissions from any web or archive rights.",
        code: "print: allowed\nweb: pending\nterritory: worldwide",
      },
      {
        name: "Deliver the credit",
        body: "Provide the approved wording and scope to the layout editor.",
        code: "placement: colophon\ncredit_line: West Basin Survey\nreview: cleared-for-print",
      },
    ],
  },
];
function useGuide() {
  const [id, pick] = useTemplateDocument("press-runbook", "press", (v): v is string => typeof v === "string");
  return { guide: guides.find((g) => g.id === id) ?? guides[0], pick };
}
export function DocsCatalog() {
  const { pick } = useGuide();
  const [query, search] = React.useState(""),
    [topic, set] = React.useState("All");
  const visible = guides.filter(
    (g) =>
      (topic === "All" || topic === g.topic) &&
      [g.title, g.prereq, g.topic].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <Surface flow="section">
      <Panel
        title="Production handbook"
        description="Runbooks for taking an independent edition from rights clearance to dispatch."
      >
        <SearchField
          aria-label="Search handbook"
          placeholder="Find a procedure or prerequisite"
          value={query}
          onValueChange={search}
        />
        <Filter
          label="Handbook section"
          values={["All", ...guides.map((g) => g.topic)]}
          value={topic}
          onChange={set}
        />
      </Panel>
      <Surface flow="columns">
        {visible.map((g) => (
          <Panel key={g.id} title={g.title} description={g.topic + " · " + g.steps.length + " steps"}>
            <Typography variant="label">Before you start</Typography>
            <Typography>{g.prereq}</Typography>
            <LinkButton href="#templates/documentation-technical" onClick={() => pick(g.id)}>
              Open {g.topic.toLowerCase()} runbook
            </LinkButton>
          </Panel>
        ))}
      </Surface>
      {!visible.length && (
        <EmptyState
          title="No matching runbooks"
          action={
            <Button
              onClick={() => {
                search("");
                set("All");
              }}
            >
              Clear handbook filters
            </Button>
          }
        />
      )}
    </Surface>
  );
}
export function DocsTechnical() {
  const { guide, pick } = useGuide();
  const [all, check] = useTemplateDocument("press-runbook-completed", [], textList);
  const count = guide.steps.filter((s) => all.includes(guide.id + s.name)).length;
  return (
    <Surface flow="section">
      <Filter
        label="Runbook"
        values={guides.map((g) => g.topic)}
        value={guide.topic}
        onChange={(topic) => pick(guides.find((g) => g.topic === topic)!.id)}
      />
      <Panel title={guide.title} description={"Prerequisites · " + guide.prereq}>
        <Progress value={(100 * count) / guide.steps.length} aria-label="Runbook completion" />
        <Typography>
          {count} of {guide.steps.length} steps verified
        </Typography>
      </Panel>
      {guide.steps.map((s, i) => {
        const key = guide.id + s.name;
        return (
          <Panel key={key} title={i + 1 + ". " + s.name} description={s.body}>
            <CodeBlock code={s.code} language="yaml" highlight={false} />
            <CheckboxGroup
              label={"Verify step " + (i + 1)}
              options={options([s.name])}
              value={all.includes(key) ? [s.name] : []}
              onValueChange={(v) =>
                check((prev) =>
                  v.length ? [...prev.filter((x) => x !== key), key] : prev.filter((x) => x !== key),
                )
              }
            />
          </Panel>
        );
      })}
      <Download
        file={guide.id + "-handoff.txt"}
        content={[
          guide.title,
          ...guide.steps.map(
            (s) => (all.includes(guide.id + s.name) ? "[x] " : "[ ] ") + s.name + "\n" + s.code,
          ),
        ].join("\n\n")}
      >
        Download handoff checklist
      </Download>
    </Surface>
  );
}
