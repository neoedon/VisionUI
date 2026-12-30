"use client";

import * as React from "react";
import { BookOpenIcon, CopyIcon, LinkIcon, SparklesIcon, TerminalIcon } from "lucide-react";
import { fontStylesheets } from "@/design-system/config";
import { themePreset } from "@/design-system/theme-library";
import { generatePrompt } from "@/design-system/prompt";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, SegmentedList, SegmentedTrigger } from "@/components/ui/tabs";
import { CopyButton, useCopy } from "./copy-button";
import { mcpEndpoint } from "@/lib/studio-path";
import { Surface, Typography } from "@/components/ui/surface";
import { useTheme } from "./theme-provider";

type Tab = "prompt" | "skill" | "install" | "mcp";

export function PromptDialog({ children, defaultTab = "prompt" }: { children: React.ReactNode; defaultTab?: Tab }) {
  const { theme, config, components, shareUrl, installCommand, skillCommand } = useTheme();
  // Stays on "prompt" until opened: the commands read window, which doesn't exist on the server.
  const [tab, setTab] = React.useState<string>("prompt");
  const prompt = React.useMemo(() => generatePrompt(config, components, undefined, themePreset(theme)?.id), [config, components, theme]);
  const share = useCopy();
  const fontLinks = React.useMemo(() => fontStylesheets(config).map((href) => `<link rel="stylesheet" href="${href}" />`).join("\n"), [config]);
  const command = tab === "mcp" ? mcpEndpoint : tab === "install" ? installCommand() : tab === "skill" ? skillCommand() : "";
  const text = tab === "prompt" ? prompt : command;
  const copyLabel = tab === "prompt" ? "Copy prompt" : tab === "mcp" ? "Copy MCP URL" : "Copy command";

  return (
    <Dialog onOpenChange={(open) => open && setTab(defaultTab)}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-dvh max-w-[720px] overflow-y-auto">
        <DialogHeader
          icon={<CopyIcon />}
          title="Use your design system"
          description="Prompt and Skill use the read-only VisionUI contract. Install the configured theme and components separately as a maintainer."
        />
        <div className="border-t border-line p-5 pt-4">
          <Tabs value={tab} onValueChange={setTab}>
            <SegmentedList className="mb-3 w-auto max-sm:w-full">
              <SegmentedTrigger roomy value="prompt"><SparklesIcon className="max-sm:hidden" /> AI prompt</SegmentedTrigger>
              <SegmentedTrigger roomy value="skill"><BookOpenIcon className="max-sm:hidden" /> Skill</SegmentedTrigger>
              <SegmentedTrigger roomy value="install"><TerminalIcon className="max-sm:hidden" /> Install</SegmentedTrigger>
              <SegmentedTrigger roomy value="mcp">MCP</SegmentedTrigger>
            </SegmentedList>
            <TabsContent value="mcp">
              <Surface flow="field">
                <Typography>Add this URL as a Streamable HTTP server in your MCP client.</Typography>
                <Typography>{mcpEndpoint}</Typography>
                <Typography>Read the rules, find components and templates, then validate your JSON plan. Check the rendered result in a browser.</Typography>
              </Surface>
            </TabsContent>
            <TabsContent value="skill">
              <div className="h-[50vh] space-y-4 overflow-auto">
                <p className="text-body-sm text-fg-muted">Run this in your project to add the system as an agent skill. Keep the installed components and settings file together. {config.mode === "dark" ? "Apply the dark class to the document root." : "Use a document root without the dark class."}</p>
                <pre className="overflow-x-auto rounded-xl bg-subtle p-4 font-mono text-body-xs whitespace-pre-wrap break-all text-fg-muted ring-1 ring-inset ring-line">{command}</pre>
                <ul className="list-disc space-y-2 pl-5 text-body-sm text-fg-muted">
                  <li>Saves the same rules as the prompt to <code className="font-mono">.claude/skills/visionui/SKILL.md</code>.</li>
                  <li>The skill covers both new interfaces and changes to existing projects.</li>
                  <li>For Codex, Cursor and other agents, save it to <code className="font-mono">.agents/skills/visionui/SKILL.md</code> instead.</li>
                  <li>Run the command again to refresh an installed copy after settings or VisionUI guidance change.</li>
                </ul>
              </div>
            </TabsContent>
            <TabsContent value="install">
              <div className="h-[50vh] space-y-4 overflow-auto">
                <p className="text-body-sm text-fg-muted">Run this in a shadcn/ui project. Keep the installed components and settings file together. {config.mode === "dark" ? "Apply the dark class to the document root." : "Use a document root without the dark class."}</p>
                <pre className="overflow-x-auto rounded-xl bg-subtle p-4 font-mono text-body-xs whitespace-pre-wrap break-all text-fg-muted ring-1 ring-inset ring-line">{command}</pre>
                <ul className="list-disc space-y-2 pl-5 text-body-sm text-fg-muted">
                  <li>Adds your tokens, type, shadows and fonts to your global CSS.</li>
                  <li>Adds the VisionUI components, which also accept stock shadcn props.</li>
                  <li>Asks before replacing a component you already have, so commit your work first.</li>
                  <li>Needs a shadcn/ui project using Radix. To start one, run <code className="font-mono">npx shadcn@latest init --base radix</code> first.</li>
                </ul>
                <div className="space-y-2">
                  <p className="text-body-sm text-fg-muted">Then add your fonts to the document head:</p>
                  <div className="relative">
                    <pre className="overflow-x-auto rounded-xl bg-subtle p-4 pr-24 font-mono text-body-xs whitespace-pre-wrap break-all text-fg-muted ring-1 ring-inset ring-line">{fontLinks}</pre>
                    <CopyButton size="xxsmall" text={fontLinks} label="Copy" className="absolute top-2 right-2" />
                  </div>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="prompt">
              <pre className="h-[50vh] overflow-auto rounded-xl bg-subtle p-4 font-mono text-body-xs whitespace-pre-wrap text-fg-muted ring-1 ring-inset ring-line">
                {prompt}
              </pre>
            </TabsContent>
          </Tabs>
        </div>
        <DialogFooter className="flex-wrap justify-between">
          <span className="text-body-xs text-fg-muted">
            {tab === "prompt" && `${text.split("\n").length.toLocaleString()} lines · ${(text.length / 1000).toFixed(1)}k characters`}
          </span>
          <div className="flex flex-wrap gap-(--ds-space-2)">
            <Button variant="neutral" mode="outline" size="small" onClick={() => share.copy(shareUrl())}>
              <LinkIcon /> {share.copied ? "Link copied" : "Share link"}
            </Button>
            <CopyButton size="small" text={text} label={copyLabel} />
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
