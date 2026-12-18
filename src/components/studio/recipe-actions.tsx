"use client";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { CopyButton } from "@/components/ui/copy-button";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogBody } from "@/components/ui/dialog";
import { Typography } from "@/components/ui/surface";
import { generatePrompt } from "@/design-system/prompt";
import { validatePlan } from "@/design-system/ai-policy";
import support from "../../../plans/studio/customer-support.json";
import queue from "../../../plans/studio/conversation-queue.json";
import reply from "../../../plans/studio/reply-desk.json";
import details from "../../../plans/studio/case-details.json";
import type { View } from "./navigation";
import { useTheme } from "./theme-provider";

const examples = new Map<
  string,
  { plan: typeof queue | typeof reply | typeof details | typeof support; behavior: string }
>([
  [
    "Conversation queue",
    {
      plan: queue,
      behavior:
        "Use one single-line segmented Navbar. Keep keyed rows mounted, mark only the selected row, preserve the user's width preference and keep each stage and waiting duration distinct.",
    },
  ],
  [
    "Reply desk",
    {
      plan: reply,
      behavior:
        "Keep each draft, quote and attachment with its conversation. Use one transcript for all locales. Align actions with bubbles. Share one copy notification below the search bar. Retain failed drafts.",
    },
  ],
  [
    "Case details",
    {
      plan: details,
      behavior:
        "Group identity, device, service and issues. Separate issue IDs and retain authorization, date format and timezone. Show validation in the form. Closing one issue must not close other issues.",
    },
  ],
]);
examples.set("Customer support", {
  plan: support,
  behavior: Array.from(examples.values(), (item) => item.behavior).join(" "),
});
for (const { plan } of examples.values()) validatePlan(plan);

export function RecipeActions({ view, kind }: { view: View; kind: "page" | "pattern" }) {
  const { config, components } = useTheme();
  const example = examples.get(view.item);
  function prompt(adapt = false) {
    const base = generatePrompt(config, components, { kind, name: view.item, native: view.native });
    const task = adapt
      ? "Adapt the existing project. Inspect all entry points and repeated instances first. Preserve existing permissions, URLs, state ownership, keyboard shortcuts, submissions, data formats, loading and failure paths. Map each role to one shared component and replace one workflow at a time. Check equivalent behavior with the same fixtures before and after."
      : "Start a new project. Model the workflow, its owners and its empty, busy, failure and completed states. Compose from the installed controls, then reuse those patterns across pages.";
    return [
      base,
      task,
      "Use one structure for all locales. Check theme, type scale, spacing, corners, long content, narrow containers, keyboard focus, overlays and selection after composition. Keep host events and data outside the plan. Use only registered names and permitted props.",
      ...(example
        ? [example.behavior, "Validated reference structure for this view", JSON.stringify(example.plan)]
        : []),
      "Return only the JSON plan. Run pnpm check:ai before use.",
    ].join("\n\n");
  }
  return (
    <ButtonGroup>
      <CopyButton variant="neutral" mode="raised" size="small" label="Copy prompt" text={() => prompt()} />
      <Dialog>
        <DialogTrigger asChild>
          <Button size="small" variant="neutral" mode="outline">
            Reuse
          </Button>
        </DialogTrigger>
        <DialogContent scrollable>
          <DialogHeader
            title={"Reuse · " + view.item}
            description="Choose how to use this design with the active VisionUI theme."
          />
          <DialogBody>
            <Typography>Start with the workflow and compose it from the installed components.</Typography>
            <CopyButton
              text={() => prompt()}
              label="New project prompt"
              variant="neutral"
              mode="outline"
              size="small"
            />
            <Typography>
              Keep the existing behavior and permissions. Review every place that uses the same controls.
            </Typography>
            <CopyButton
              text={() => prompt(true)}
              label="Existing project prompt"
              variant="neutral"
              mode="outline"
              size="small"
            />
            {example && (
              <CopyButton text={() => JSON.stringify(example.plan, null, 2)} label="Copy JSON plan" size="small" />
            )}
          </DialogBody>
        </DialogContent>
      </Dialog>
    </ButtonGroup>
  );
}
