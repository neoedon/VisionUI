"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";
import type { Samples } from "../component-samples";
import { TeamGrid } from "./data";
import { Button } from "@/components/ui/button";
import { Fieldset, Description } from "@/components/ui/form";
import { Link, LinkButton, Breadcrumbs, Pagination, Disclosure, DisclosureGroup } from "@/components/ui/navigation";
import { ScrollShadow, Timeline, Typography, Surface, EmptyState, ActionBar } from "@/components/ui/surface";
import { Loader, Skeleton, SkeletonGroup, Spinner } from "@/components/ui/loading";
import { TagGroup, Chip, Rating, Stepper } from "@/components/ui/tags";
import { NumberValue, KPI, KPIGroup, TrendChip, Meter, ProgressCircle } from "@/components/ui/metrics";
import { Slider } from "@/components/ui/slider";
import { NumberStepper } from "@/components/ui/number-field";

const crumbs = [
  { label: "Components", href: "#components/all-components" },
  { label: "Navigation" },
  { label: "Breadcrumbs" },
];
const faq = [
  { label: "How do I change colors?", content: "Choose a primary color in Style.", value: "style" },
  { label: "Can I keep a copy?", content: "Export your theme as JSON.", value: "export" },
  { label: "Managed settings", content: "Contact your administrator.", value: "locked", disabled: true },
];
const tags = ["Design", "Product", "Research"].map((label) => ({ label, value: label }));
const metrics = [
  { label: "Orders", value: 247, change: 0.09 },
  { label: "Returns", value: 3, change: -0.12, lowerIsBetter: true },
  { label: "New accounts", value: 41, change: 0.03 },
];
const events = [
  { id: "draft", title: "Draft saved", time: "9:00", description: "Edited by Maya" },
  { id: "sent", title: "Review requested", time: "9:15" },
  { id: "done", title: "Approved", time: "9:32", status: "success" as const },
];
const steps = ["Address", "Review", "Confirm"];

function TagsDemo({ actions = false }: { actions?: boolean }) {
  const [items, set] = React.useState(tags);
  const [values, select] = React.useState(["Design"]);
  const drop = (key: string) => set(items.filter((item) => item.value !== key));
  return (
    <Fieldset>
      <TagGroup
        label="Teams"
        items={items}
        value={values}
        onValueChange={select}
        onRemove={actions ? undefined : drop}
      />
      {actions && (
        <ActionBar count={values.length} label="Batch actions" onClear={() => select([])}>
          <Button
            size="small"
            onClick={() => {
              set(items.filter((item) => !values.includes(item.value)));
              select([]);
            }}
          >
            Remove
          </Button>
        </ActionBar>
      )}
      {items.length !== tags.length && (
        <Button size="small" variant="neutral" mode="outline" onClick={() => set(tags)}>
          Restore tags
        </Button>
      )}
    </Fieldset>
  );
}

function CounterDemo() {
  const [amount, change] = React.useState([12480]);
  return (
    <Surface flow="section">
      <Surface flow="summary">
        <Typography as="span" variant="display">
          <NumberValue animated value={amount[0]} format={{ style: "currency", currency: "USD" }} />
        </Typography>
      </Surface>
      <Slider aria-label="Amount in dollars" value={amount} onValueChange={change} max={25000} />
    </Surface>
  );
}

function OrdersDemo() {
  const orders = [247, 253, 239, 268];
  const [index, update] = React.useState(0);
  return (
    <KPI
      label="Orders"
      value={orders[index]}
      change={orders[index] / 227 - 1}
      note="Compared with last month"
      action={
        <Button
          size="small" mode="ghost" variant="neutral" iconOnly
          aria-label="Refresh orders" tooltip="Refresh orders"
          onClick={() => update((i) => (i + 1) % orders.length)}
        >
          <RefreshCw />
        </Button>
      }
    />
  );
}

function ProgressDemo({ circle = false }: { circle?: boolean }) {
  const [value, set] = React.useState([64]);
  return (
    <Fieldset>
      {circle ? (
        <ProgressCircle label="Download" value={value[0]} />
      ) : (
        <Meter label="Volume" value={value[0]} low={20} high={80} />
      )}
      <Slider aria-label="Change value" value={value} onValueChange={set} />
    </Fieldset>
  );
}
function Reveal({ empty = false }: { empty?: boolean }) {
  const [ready, show] = React.useState(false);
  return empty && !ready ? (
    <EmptyState
      title="No projects"
      description="Create a project to start."
      action={
        <Button size="small" onClick={() => show(true)}>
          New project
        </Button>
      }
    />
  ) : (
    <Fieldset>
      <Skeleton loaded={ready}>
        <Typography variant="heading">Project notes</Typography>
      </Skeleton>
      <Button size="small" variant="neutral" mode="outline" onClick={() => show(!ready)}>
        {ready ? "Reset" : "Show content"}
      </Button>
    </Fieldset>
  );
}

export const displaySamples = {
  Link: {
    usage: <Link href="#components/button">Button documentation</Link>,
    examples: [
      {
        label: "Disabled",
        content: (
          <Link disabled href="#components/button">
            Unavailable
          </Link>
        ),
      },
      {
        label: "New tab",
        content: (
          <Link href="#components/kbd" external>
            Keyboard labels
          </Link>
        ),
      },
    ],
  },
  "Link button": {
    usage: <LinkButton href="#components/button">View buttons</LinkButton>,
    examples: [
      {
        label: "Primary",
        content: (
          <LinkButton variant="primary" mode="solid" href="#components/all-components">
            Browse components
          </LinkButton>
        ),
      },
      { label: "Disabled", content: <LinkButton disabled>Closed</LinkButton> },
    ],
  },
  Breadcrumbs: {
    usage: <Breadcrumbs items={crumbs} />,
    examples: [{ label: "Custom separator", content: <Breadcrumbs items={crumbs} separator="/" /> }],
  },
  Pagination: {
    usage: <Pagination total={3} />,
    examples: [
      { label: "Long range", content: <Pagination total={80} defaultValue={27} /> },
      { label: "Compact", content: <Pagination compact total={24} /> },
      { label: "Disabled", content: <Pagination total={3} disabled /> },
    ],
  },
  Disclosure: {
    wide: true,
    usage: <Disclosure label="Export options">Choose JSON to keep settings and assets.</Disclosure>,
    examples: [
      {
        label: "Initially open",
        content: (
          <Disclosure label="Format" defaultOpen>
            JSON, CSS or Tailwind
          </Disclosure>
        ),
      },
      {
        label: "Disabled",
        content: (
          <Disclosure label="Advanced" disabled>
            Unavailable
          </Disclosure>
        ),
      },
    ],
  },
  "Disclosure group": {
    wide: true,
    usage: <DisclosureGroup items={faq} />,
    examples: [
      { label: "Open several", content: <DisclosureGroup items={faq} multiple defaultValue={["style", "export"]} /> },
    ],
  },
  Stepper: {
    wide: true,
    usage: <Stepper steps={steps} label="Checkout" defaultValue={1} />,
    examples: [
      {
        label: "Tracking",
        content: (
          <Stepper
            steps={steps}
            label="Delivery"
            descriptions={["Enter the delivery address", "Verify the items", "Place your order"]}
            vertical
            displayOnly
            defaultValue={2}
          />
        ),
      },
      { label: "One step at a time", content: <Stepper label="Order" steps={steps} vertical linear /> },
    ],
  },
  Surface: {
    wide: true,
    usage: (
      <Surface>
        <Typography variant="heading">Project files</Typography>
        <Typography>Shared with 4 people</Typography>
      </Surface>
    ),
    examples: [
      {
        label: "Nested tones",
        content: (
          <Surface tone="subtle">
            <Surface tone="raised">Edited today</Surface>
          </Surface>
        ),
      },
    ],
  },
  Typography: {
    usage: <Typography variant="heading">Project notes</Typography>,
    examples: [
      {
        label: "Semantic styles",
        content: (
          <Fieldset>
            <Typography variant="title">Title</Typography>
            <Typography>Body copy</Typography>
            <Typography variant="caption">Last edited today</Typography>
            <Typography variant="code">npm run dev</Typography>
          </Fieldset>
        ),
      },
    ],
  },
  "Scroll shadow": {
    wide: true,
    usage: (
      <ScrollShadow label="Recent activity">
        {Array.from({ length: 12 }, (_, i) => (
          <Typography key={i}>Revision {i + 1}</Typography>
        ))}
      </ScrollShadow>
    ),
    examples: [
      {
        label: "Horizontal",
        content: (
          <ScrollShadow label="Months" horizontal>
            {[
              "January",
              "February",
              "March",
              "April",
              "May",
              "June",
              "July",
              "August",
              "September",
              "October",
              "November",
              "December",
            ].map((m) => (
              <Chip label={m} key={m} />
            ))}
          </ScrollShadow>
        ),
      },
    ],
  },
  "Empty state": {
    wide: true,
    usage: <Reveal empty />,
    examples: [
      { label: "Compact", content: <EmptyState size="small" variant="minimal" title="No recent searches" /> },
      {
        label: "Workspace",
        content: (
          <EmptyState variant="outline" title="No team members" description="Invite someone to share this workspace." />
        ),
      },
      { label: "No results", content: <EmptyState title="No matching tags" description="Try a shorter search." /> },
    ],
  },
  Chip: {
    usage: <Chip label="In progress" status="info" />,
    examples: [
      { label: "Selection and removal", content: <TagsDemo /> },
      { label: "Positive", content: <Chip label="Approved" status="success" /> },
    ],
  },
  "Tag group": {
    wide: true,
    usage: <TagsDemo />,
    examples: [
      { label: "Read-only", content: <TagGroup label="Assigned" items={tags} readOnly /> },
      { label: "Empty", content: <TagGroup label="Categories" items={[]} /> },
    ],
  },
  "Action bar": {
    wide: true,
    usage: <TagsDemo actions />,
    examples: [
      { label: "Bulk actions across pages", content: <TeamGrid preselect /> },
      {
        label: "Count only",
        content: (
          <ActionBar label="Selection" count={3}>
            <Description>Read-only</Description>
          </ActionBar>
        ),
      },
    ],
  },
  Rating: {
    usage: <Rating label="Rate this" defaultValue={3} />,
    examples: [
      { label: "Average score", content: <Rating label="Average rating" value={4.5} readOnly /> },
      { label: "Read only", content: <Rating label="Score" count={4} value={2} readOnly /> },
      { label: "Disabled", content: <Rating label="Locked" disabled /> },
    ],
  },
  Timeline: {
    wide: true,
    usage: <Timeline label="Activity" items={events} />,
    examples: [
      { label: "Milestones", content: <Timeline label="Milestones" items={events} layout="split" /> },
      { label: "Compact log", content: <Timeline label="Event log" items={events} layout="compact" /> },
      { label: "Newest first", content: <Timeline reverse label="History" items={events} /> },
    ],
  },
  Skeleton: {
    wide: true,
    usage: <Reveal />,
    examples: [
      { label: "Still preview", content: <Skeleton animated={false} shape="block" /> },
      { label: "Avatar", content: <Skeleton shape="circle" /> },
    ],
  },
  "Skeleton group": {
    wide: true,
    usage: <SkeletonGroup avatar />,
    examples: [{ label: "Two rows, no motion", content: <SkeletonGroup count={2} animated={false} /> }],
  },
  Spinner: {
    usage: <Spinner label="Saving" showLabel />,
    examples: [
      { label: "Small", content: <Spinner size="small" /> },
      { label: "Large", content: <Spinner size="large" /> },
    ],
  },
  Loader: {
    wide: true,
    usage: <Loader label="Syncing files" value={42} />,
    examples: [
      { label: "Indeterminate", content: <Loader label="Preparing" variant="circle" /> },
      { label: "Placeholder", content: <Loader label="Fetching members" variant="skeleton" /> },
    ],
  },
  Meter: {
    wide: true,
    usage: <ProgressDemo />,
    examples: [
      { label: "Nonzero minimum", content: <Meter label="Temperature" min={-20} max={50} value={12} /> },
      { label: "High reading", content: <Meter value={95} high={80} label="Capacity" /> },
    ],
  },
  "Progress circle": {
    usage: <ProgressCircle label="Upload" value={75} />,
    examples: [
      { label: "Interactive", content: <ProgressDemo circle /> },
      { label: "Indeterminate", content: <ProgressCircle label="Loading" value={0} indeterminate /> },
    ],
  },
  "Number value": {
    wide: true,
    usage: <CounterDemo />,
    examples: [
      { label: "Crossing a thousand", content: <NumberStepper label="Count" defaultValue={999} /> },
      { label: "With units", content: <NumberValue prefix="≈ " value={72} suffix=" kg" /> },
      {
        label: "French decimal",
        content: <NumberStepper label="Reading" defaultValue={1342.8} locale="fr-FR" step={0.1} format={{ minimumFractionDigits: 1 }} />,
      },
      { label: "Compact", content: <NumberValue value={9400000} format={{ notation: "compact" }} /> },
    ],
  },
  "Trend chip": {
    usage: <TrendChip change={0.067} />,
    examples: [
      { label: "Decrease", content: <TrendChip change={-0.024} /> },
      { label: "Lower is better", content: <TrendChip change={-0.024} lowerIsBetter /> },
      { label: "Unchanged", content: <TrendChip change={0} /> },
    ],
  },
  KPI: {
    wide: true,
    usage: <OrdersDemo />,
    examples: [
      {
        label: "With detail",
        content: (
          <KPI label="Capacity" value={80}>
            <Meter value={80} label="Occupied" hideValue />
          </KPI>
        ),
      },
    ],
  },
  "KPI group": {
    wide: "full",
    usage: <KPIGroup label="Sales" items={metrics} />,
    examples: [
      { label: "Two metrics", content: <KPIGroup label="Orders" items={metrics.slice(0, 2)} /> },
      { label: "Vertical stack", content: <KPIGroup label="Summary" items={metrics} orientation="vertical" /> },
    ],
  },
} satisfies Record<string, Samples>;
