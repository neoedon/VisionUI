"use client";

import { Card } from "@/components/ui/card";
import { ColorSwatch } from "@/components/color-swatch";
import { Check, RotateCcw } from "lucide-react";
import { wcagContrast } from "culori";
import { defaultConfig, densities, densityPatch, fontByName, radiusStops, resolveHeadingWeight, scaleFor, spacingFor, type Mode, type NeutralName } from "@/design-system/config";
import { metrics, typeMetrics, editableColors } from "@/design-system/foundation-values";
import { isViaimPrimary, neutralScale, primaryFor, semanticTokens, stateColors } from "@/design-system/tokens";
import type { Section } from "@/design-system/catalog";
import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-picker";
import { Slider } from "@/components/ui/slider";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { FontSelect, ShadowSection } from "@/components/studio/customizer";
import { useTheme } from "@/components/studio/theme-provider";
import { Label } from "@/components/ui/label";
import { Tile, TileGroup } from "@/components/ui/tile-group";
import { Tooltip } from "@/components/ui/tooltip";

export const muted = "text-body-xs text-fg-muted";

function Reset({ label, onClick }: { label: string; onClick: () => void }) {
  return <Button size="xxsmall" iconOnly mode="ghost" variant="neutral" aria-label={label} tooltip={label} onClick={onClick}><RotateCcw /></Button>;
}

export function MetricControl({ name }: { name: string }) {
  const { config, update } = useTheme();
  const spec = metrics[name] ?? typeMetrics[name];
  const base = name === "ds-spacing" ? spacingFor({ ...config, adjustments: {} })
    : name === "ds-font-scale" ? scaleFor({ ...config, adjustments: {} }) : spec.initial;
  const value = config.adjustments[name] ?? base;
  const display = spec.unit === "steps" ? `${value} × ${spacingFor(config)}px` : value + spec.unit;
  function set(n: number) {
    const adjustments = { ...config.adjustments };
    if (n === base) delete adjustments[name];
    else adjustments[name] = n;
    update({ adjustments });
  }
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-(--ds-space-2)">
        <Label asChild><span>{spec.label}</span></Label>
        {name in config.adjustments && <Reset label={`Reset --${name}`} onClick={() => set(base)} />}
        <span className="ml-auto font-mono text-body-xs text-fg-muted tabular-nums">{display}</span>
      </div>
      <Slider min={spec.min} max={spec.max} step={spec.step} value={[value]} onValueChange={([n]) => set(n)} aria-label={spec.label} />
    </div>
  );
}

function Shade({ name, mode }: { name: string; mode: Mode }) {
  const { config, update } = useTheme();
  const primary = name === "primary";
  const hasEdit = primary ? (mode === "dark" ? !!config.primaryDark : config.primary !== defaultConfig.primary) : name in config.colors[mode];
  const change = (hex?: string) => {
    if (primary) return update(mode === "light" ? { primary: hex ?? defaultConfig.primary } : { primaryDark: hex ?? null });
    const colors = { ...config.colors[mode] };
    if (hex) colors[name] = hex;
    else delete colors[name];
    update({ colors: { ...config.colors, [mode]: colors } });
  };
  const label = mode === "light" ? "Light" : "Dark";
  return (
    <div className="min-w-0 space-y-1">
      <div className="flex items-center justify-between gap-(--ds-space-1)">
        <Label asChild><span>{label}</span></Label>
        {hasEdit && <Reset label={`Reset ${label} --${name}`} onClick={() => change()} />}
      </div>
      <ColorField
        aria-label={`${label} --${name}`}
        align={mode === "dark" ? "end" : "start"}
        value={primary ? primaryFor(config, mode) : semanticTokens(config, mode)[name]}
        onChange={change}
      />
    </div>
  );
}

export function ColorControls({ name }: { name: string }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Shade name={name} mode="light" />
      <Shade name={name} mode="dark" />
    </div>
  );
}

export const canEdit = (key: string) => key === "primary" || editableColors.includes(key) || key in metrics || key in typeMetrics;

function ColorSettings() {
  const { config, update } = useTheme();
  const t = semanticTokens(config, config.mode);
  const brandException = isViaimPrimary(t["primary-action"]) && t["primary-foreground"] === t.white;
  const swatches = [defaultConfig.primary, stateColors.danger.base, stateColors.warning.base, stateColors.caution.base, stateColors.success.base, stateColors.info.base, stateColors.highlight.base];
  return (
    <>
      <div className="space-y-2">
        <h3 className="text-ui-sm">Primary color</h3>
        <ColorControls name="primary" />
        <div className="flex flex-wrap justify-between gap-1 pt-1">
          {swatches.map((hex) => (
            <Button key={hex} type="button" size="xsmall" iconOnly variant="neutral" mode="ghost"
              aria-label={`Set primary ${hex}`} tooltip={hex} aria-pressed={config.primary === hex}
              onClick={() => update({ primary: hex })}>
              <ColorSwatch value={hex} className="grid size-full place-items-center rounded-full">
                {config.primary === hex && <Check style={{ color: wcagContrast(hex, t.white) >= 3 ? t.white : t.black }} />}
              </ColorSwatch>
            </Button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-ui-sm">Neutral palette</h3>
        <TileGroup aria-label="Neutral palette" value={config.neutral} onValueChange={(neutral) => update({ neutral: neutral as NeutralName })}
          className="grid-cols-[repeat(auto-fit,minmax(min(100%,var(--ds-size-control)),1fr))]">
          {(["gray", "slate", "zinc", "stone", "tinted"] as NeutralName[]).map((name) => {
            const ramp = neutralScale({ ...config, neutral: name }, config.mode);
            return (
              <Tile key={name} value={name} layout="compact" aria-label={name}>
                <span className="flex h-6 w-full overflow-hidden rounded-concentric-1">{([300, 500, 700] as const).map((k) => <span className="flex-1" key={k} style={{ background: ramp[k] }} />)}</span>
                <span className="max-w-full truncate capitalize">{name}</span>
              </Tile>
            );
          })}
        </TileGroup>
      </div>
      <div className="grid gap-(--ds-space-1)" aria-live="polite">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-md bg-primary-action text-ui-sm text-primary-foreground">Aa</span>
          <div className="flex-1 text-ui-sm">Action contrast</div>
          <span className="font-mono text-body-xs text-fg-muted">{wcagContrast(t["primary-action"], t["primary-foreground"]).toFixed(2)}:1</span>
        </div>
        {brandException && <p className={muted}>Primary brand exception · Below WCAG AA for normal text.</p>}
      </div>
    </>
  );
}

function TypographySettings() {
  const { config, update } = useTheme();
  const heading = fontByName(config.fontDisplay);
  return (
    <>
      <FontSelect label="Interface" value={config.fontSans} onChange={(fontSans) => update({ fontSans })} categories={["sans"]} />
      <FontSelect label="Headings" value={config.fontDisplay} onChange={(fontDisplay) => update({ fontDisplay })} categories={["display", "sans", "serif"]} />
      <FontSelect label="Mono" value={config.fontMono} onChange={(fontMono) => update({ fontMono })} categories={["mono"]} />
      <div className="space-y-2">
        <h3 className="text-ui-sm">Heading weight</h3>
        <Tabs value={String(resolveHeadingWeight(config))} onValueChange={(v) => update({ headingWeight: Number(v) })}>
          <SegmentedList aria-label="Heading weight">
            {[400, 500, 600, 700].map((w) => (
              <SegmentedTrigger key={w} value={String(w)} disabled={!heading.weights.includes(w)}>{w}</SegmentedTrigger>
            ))}
          </SegmentedList>
        </Tabs>
      </div>
    </>
  );
}

function ShapeSettings() {
  const { config, update } = useTheme();
  return (
    <>
      <div className="space-y-2">
        <h3 className="text-ui-sm">Base radius · px</h3>
        <TileGroup aria-label="Base radius" value={String(config.radius)} onValueChange={(r) => update({ radius: Number(r) })}
          className="grid-cols-[repeat(auto-fit,minmax(min(100%,var(--ds-size-xs)),1fr))]">
          {radiusStops.map((r) => (
            <Tile key={r} layout="compact" value={String(r)} aria-label={`Radius ${r}px`}>
              <Tooltip content={`${r}px`}>
                <span className="size-5 bg-track-strong" style={{ borderRadius: r }} />
              </Tooltip>
              {r}
            </Tile>
          ))}
        </TileGroup>
      </div>
      <Tabs value={config.buttonShape} onValueChange={(v) => update({ buttonShape: v === "match" ? "match" : "pill" })}>
        <SegmentedList aria-label="Button shape">
          <SegmentedTrigger value="match">Match radius</SegmentedTrigger>
          <SegmentedTrigger value="pill">Pill buttons</SegmentedTrigger>
        </SegmentedList>
      </Tabs>
    </>
  );
}

function DensitySettings() {
  const { config, update } = useTheme();
  return (
    <div className="space-y-2">
      <h3 className="text-ui-sm">Density presets</h3>
      <p className={muted}>Presets set both spacing and type scale.</p>
      <TileGroup aria-label="Density presets"
        value={densities.find((d) => d.id === config.density && scaleFor(config) === d.text && spacingFor(config) === d.unit)?.id ?? ""}
        onValueChange={(id) => {
          const preset = densities.find((d) => d.id === id);
          if (preset) update(densityPatch(config, preset.id));
        }}>
        {densities.map((d) => (
          <Tile key={d.id} value={d.id} layout="row">
            {d.label}<span className="font-mono text-body-xs">{d.unit}px · ×{d.text}</span>
          </Tile>
        ))}
      </TileGroup>
    </div>
  );
}

const notes: Partial<Record<Section, string>> = {
  Icons: "Lucide icons in buttons, selects and inputs. Stroke uses the 24-unit Lucide grid.",
  Layout: "Applied to the main content area in the component gallery.",
  Material: "Open a dialog to test the backdrop. Overlay colors adapt to light and dark mode.",
  Stroke: "Focus a button or input with Tab to check its keyboard focus.",
  Sizing: "Buttons, inputs and selects follow the base spacing unit.",
  Typography: "Expand a text variable to edit its base value. Sizes are shown at a 16px root.",
  Tailwind: "These build-time names connect Tailwind utilities to the theme. Copy the declaration or open the linked CSS variable.",
  "shadcn/ui": "These aliases inherit values from VisionUI. Open a row to find its source.",
};

export function Controls({ section }: { section: Section }) {
  return (
    <Card className="grid min-w-0 grid-cols-1 gap-(--ds-space-4) p-(--ds-space-3)">
      {section === "Color" && <ColorSettings />}
      {section === "Typography" && <TypographySettings />}
      {section === "Spacing" && <DensitySettings />}
      {section === "Radius" && <ShapeSettings />}
      {section === "Elevation" && <ShadowSection standalone />}
      {Object.entries(metrics).filter(([, m]) => m.section === section).map(([key]) => <MetricControl key={key} name={key} />)}
      {notes[section] && <p className={muted}>{notes[section]}</p>}
    </Card>
  );
}
