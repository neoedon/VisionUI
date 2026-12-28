"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, CirclePlus, Copy, Download, Redo2, Save, Trash2, Undo2 } from "lucide-react";
import { Artboard, exportArtwork, type ArtLayer, type Artwork } from "@/components/ui/artboard";
import { InlineSelect } from "@/components/ui/action-menu";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DropZone } from "@/components/ui/composer";
import { TextField } from "@/components/ui/field-controls";
import { FieldMessage, Label } from "@/components/ui/label";
import { AppLayout } from "@/components/ui/layout";
import { LinkButton } from "@/components/ui/navigation";
import { NumberField } from "@/components/ui/number-field";
import { Surface, Typography } from "@/components/ui/surface";
import { firstEdition, inks, isArtwork } from "./print-edition";

const savedPrint = "visionui.print-room.v1";
const swatches = Object.entries(inks).map(([label, value]) => ({ label, value: String(value) }));
type History = { before: Artwork[]; art: Artwork; after: Artwork[] };
export function CanvasEditor() {
  const [history, setHistory] = React.useState<History>({ before: [], art: firstEdition, after: [] });
  const [selection, select] = React.useState("signals");
  const [zoom, magnify] = React.useState<1 | 1.5 | 2>(1);
  const [notice, report] = React.useState("");
  const [file, setFile] = React.useState<{ art: Artwork; url: string }>();
  const { art, before, after } = history;
  const layer = art.layers.find((l) => l.id === selection) ?? art.layers.at(-1);
  React.useEffect(() => {
    let active = true,
      url: string | undefined;
    exportArtwork(art)
      .then((blob) => {
        if (active) {
          url = URL.createObjectURL(blob);
          setFile({ art, url });
        }
      })
      .catch(() => {
        if (active) report("PNG export is unavailable in this browser. You can still download the project.");
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [art]);
  function change(next: Artwork) {
    setHistory((h) => ({ before: [...h.before.slice(-59), h.art], art: next, after: [] }));
    report("Unsaved changes");
  }
  function patch(id: string, changes: Partial<ArtLayer>) {
    change({ ...art, layers: art.layers.map((l) => (l.id === id ? { ...l, ...changes } : l)) });
  }
  function add(kind: ArtLayer["kind"], source?: ArtLayer) {
    const id = crypto.randomUUID();
    const item: ArtLayer = source
      ? { ...source, id, name: source.name + " copy", locked: false }
      : {
          id,
          name: kind === "type" ? "New title" : kind === "block" ? "Color block" : "Signal study",
          text: "New title",
          kind,
          x: 0,
          y: 0,
          width: Math.min(260, art.width),
          height: Math.min(kind === "type" ? 50 : 160, art.height),
          ink: inks.Spruce,
        };
    item.x = Math.min(art.width - item.width, item.x + 20);
    item.y = Math.min(art.height - item.height, item.y + 20);
    change({ ...art, layers: [...art.layers, item] });
    select(id);
  }
  function reorder(delta: number) {
    if (!layer) return;
    const items = [...art.layers],
      i = items.indexOf(layer);
    items.splice(i, 1);
    items.splice(i + delta, 0, layer);
    change({ ...art, layers: items });
  }
  function open(raw: string) {
    const input: unknown = JSON.parse(raw);
    if (!isArtwork(input)) throw Error("Invalid project");
    change(input);
    select(input.layers.at(-1)?.id ?? "");
    report("Project opened");
  }
  return (
    <Surface flow="section">
      <Surface flow="split">
        <Surface flow="field">
          <Typography variant="display" as="h3">
            {art.name}
          </Typography>
          <Typography variant="muted">
            Print room · {art.width} × {art.height} px · {art.layers.length} layers
          </Typography>
        </Surface>
        <Surface flow="row">
          <Button
            size="small"
            variant="neutral"
            mode="outline"
            disabled={!before.length}
            aria-label="Undo edit"
            onClick={() => {
              setHistory({ before: before.slice(0, -1), art: before[before.length - 1], after: [art, ...after] });
              report("Edit undone");
            }}
          >
            <Undo2 />
            Undo
          </Button>
          <Button
            size="small"
            variant="neutral"
            mode="outline"
            disabled={!after.length}
            aria-label="Redo edit"
            onClick={() => {
              setHistory({ before: [...before, art], art: after[0], after: after.slice(1) });
              report("Edit restored");
            }}
          >
            <Redo2 />
            Redo
          </Button>
          <LinkButton
            size="small"
            href={file?.art === art ? file.url : undefined}
            disabled={file?.art !== art}
            download={art.name + ".png"}
          >
            <Download />
            Export PNG
          </LinkButton>
        </Surface>
      </Surface>
      <AppLayout
        panels={{ asideResizable: true }}
        aside={
          <Card>
            <CardHeader>
              <CardTitle>{layer ? "Inspect layer" : "Empty canvas"}</CardTitle>
            </CardHeader>
            <CardContent>
              {layer ? (
                <Surface flow="stack">
                  <TextField
                    label="Layer name"
                    maxLength={80}
                    value={layer.name}
                    disabled={layer.locked}
                    onChange={(e) => patch(layer.id, { name: e.target.value })}
                  />
                  {layer.kind === "type" && (
                    <TextField
                      label="Print text"
                      maxLength={250}
                      value={layer.text}
                      disabled={layer.locked}
                      onChange={(e) => patch(layer.id, { text: e.target.value })}
                    />
                  )}
                  <Surface flow="pair">
                    {(["x", "y", "width", "height"] as const).map((key) => (
                      <NumberField
                        key={key}
                        label={key.toUpperCase()}
                        value={layer[key]}
                        hideControls
                        disabled={layer.locked}
                        min={key === "x" || key === "y" ? 0 : 1}
                        max={
                          key === "x"
                            ? art.width - layer.width
                            : key === "y"
                              ? art.height - layer.height
                              : key === "width"
                                ? art.width - layer.x
                                : art.height - layer.y
                        }
                        onValueChange={(v) => {
                          if (v !== null && Number.isInteger(v)) patch(layer.id, { [key]: v });
                        }}
                      />
                    ))}
                  </Surface>
                  <Label>Ink</Label>
                  <InlineSelect
                    label="Layer ink"
                    items={
                      swatches.some((s) => s.value === String(layer.ink))
                        ? swatches
                        : [...swatches, { label: "Custom ink", value: String(layer.ink) }]
                    }
                    value={String(layer.ink)}
                    disabled={layer.locked}
                    onValueChange={(ink) => patch(layer.id, { ink: Number(ink) })}
                  />
                  <Surface flow="row">
                    <Label>
                      <Checkbox checked={!layer.hidden} onCheckedChange={(v) => patch(layer.id, { hidden: !v })} />
                      Visible
                    </Label>
                    <Label>
                      <Checkbox
                        checked={!!layer.locked}
                        onCheckedChange={(v) => patch(layer.id, { locked: v === true })}
                      />
                      Lock layer
                    </Label>
                  </Surface>
                  <Surface flow="row">
                    <Button
                      size="small"
                      variant="neutral"
                      mode="outline"
                      disabled={layer.locked || layer === art.layers.at(-1)}
                      onClick={() => reorder(1)}
                    >
                      <ArrowUp />
                      Forward
                    </Button>
                    <Button
                      size="small"
                      variant="neutral"
                      mode="outline"
                      disabled={layer.locked || layer === art.layers[0]}
                      onClick={() => reorder(-1)}
                    >
                      <ArrowDown />
                      Backward
                    </Button>
                    <Button
                      size="small"
                      variant="neutral"
                      mode="outline"
                      disabled={art.layers.length >= 100}
                      onClick={() => add(layer.kind, layer)}
                    >
                      <Copy />
                      Duplicate
                    </Button>
                    <Button
                      size="small"
                      variant="danger"
                      mode="ghost"
                      disabled={layer.locked}
                      onClick={() => change({ ...art, layers: art.layers.filter((l) => l.id !== layer.id) })}
                    >
                      <Trash2 />
                      Delete
                    </Button>
                  </Surface>
                </Surface>
              ) : (
                <Typography>Add a text, shape or signal layer to begin.</Typography>
              )}
            </CardContent>
          </Card>
        }
      >
        <Surface flow="split">
          <Typography variant="label">Print preview</Typography>
          <Surface flow="row">
            {([1, 1.5, 2] as const).map((scale) => (
              <Button
                key={scale}
                size="xsmall"
                variant="neutral"
                mode={scale === zoom ? "outline" : "ghost"}
                aria-pressed={scale === zoom}
                onClick={() => magnify(scale)}
              >
                {scale === 1 ? "Fit" : scale * 100 + "%"}
              </Button>
            ))}
          </Surface>
        </Surface>
        <Artboard
          zoom={zoom}
          artwork={art}
          selected={layer?.id}
          onSelect={select}
          onMove={(id, x, y) => patch(id, { x, y })}
        />
        <Card>
          <CardHeader>
            <CardTitle>Layers</CardTitle>
          </CardHeader>
          <CardContent>
            <Surface flow="stack">
              <Surface flow="row">
                {(["type", "block", "signal"] as const).map((kind) => (
                  <Button
                    key={kind}
                    size="small"
                    variant="neutral"
                    mode="outline"
                    disabled={art.layers.length >= 100}
                    onClick={() => add(kind)}
                  >
                    <CirclePlus />
                    {kind === "type" ? "Text" : kind === "block" ? "Shape" : "Signal"}
                  </Button>
                ))}
              </Surface>
              <Surface flow="list">
                {[...art.layers].reverse().map((l) => (
                  <Button
                    key={l.id}
                    size="small"
                    variant="neutral"
                    mode={l.id === layer?.id ? "outline" : "ghost"}
                    aria-pressed={l.id === layer?.id}
                    onClick={() => select(l.id)}
                  >
                    {l.name}
                    {l.hidden ? " · hidden" : ""}
                    {l.locked ? " · locked" : ""}
                  </Button>
                ))}
              </Surface>
            </Surface>
          </CardContent>
        </Card>
      </AppLayout>
      <Surface flow="section">
        <TextField
          label="Project name"
          value={art.name}
          maxLength={150}
          onChange={(e) => change({ ...art, name: e.target.value })}
        />
        <Surface flow="row">
          <Button
            size="small"
            disabled={!art.name.trim()}
            onClick={() => {
              try {
                localStorage.setItem(savedPrint, JSON.stringify(art));
                report("Project saved on this device");
              } catch {
                report("Storage unavailable. Download the project to keep your edits.");
              }
            }}
          >
            <Save />
            Save project
          </Button>
          <Button
            size="small"
            variant="neutral"
            mode="outline"
            onClick={() => {
              try {
                const raw = localStorage.getItem(savedPrint);
                if (raw) open(raw);
                else report("No saved project on this device");
              } catch {
                report("Could not open the saved project");
              }
            }}
          >
            Open saved project
          </Button>
          <LinkButton
            size="small"
            variant="neutral"
            mode="outline"
            disabled={!art.name.trim()}
            href={"data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(art))}
            download={art.name + ".json"}
          >
            Download project
          </LinkButton>
          <DropZone
            compact
            label="Import project"
            accept=".json"
            maxBytes={256000}
            onFiles={async (files) => {
              try {
                if (files[0]) open(await files[0].text());
              } catch {
                report("Choose a valid Print room JSON project.");
              }
            }}
          />
        </Surface>
        <FieldMessage role="status">{notice}</FieldMessage>
      </Surface>
    </Surface>
  );
}
