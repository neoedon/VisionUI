"use client";

import * as React from "react";
import {
  ArrowRightIcon,
  ChartColumnIcon,
  FolderIcon,
  HouseIcon,
  InboxIcon,
  MicIcon,
  PlaneIcon,
  SettingsIcon,
  StarIcon,
  UsersIcon,
} from "lucide-react";
import { AppleIcon, GooglePlayIcon } from "@/components/ui/brand-icons";
import { Avatar, AvatarGroup } from "@/components/ui/avatar";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardDivider, CardHeader } from "@/components/ui/card";
import { SearchField } from "@/components/ui/field-controls";
import { Sidebar } from "@/components/ui/layout";
import { Kbd, Progress } from "@/components/ui/misc";
import { SpeechInput } from "@/components/ui/audio";
import { MapView } from "@/components/ui/map";
import { CopyButton } from "@/components/ui/copy-button";
import { Surface, Timeline, Typography } from "@/components/ui/surface";
import { district, routeStops } from "./sample-route";
import { SampleAudio } from "./sample-audio";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { Tile, TileGroup } from "@/components/ui/tile-group";
import { BarChart, LineChart, StackedMeter, Widget } from "@/components/ui/charts";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";

/** A second set of patterns: two charts across the full width, then a masonry of smaller cards. */
export function PatternGallery() {
  return (
    <Surface flow="group">
      <Surface flow="panels">
        <RevenueCard />
        <AnalyticsCard />
      </Surface>
      <Surface flow="gallery">
        <BlogCard />
        <PlanPickerCard />
        <StorageCard />
        <MusicCard />
        <FlightCard />
        <AppDownloadCard />
        <DeliveryCard />
        <SidebarCard />
        <MarketCard />
        <RecorderCard />
      </Surface>
    </Surface>
  );
}

/* ---------- Revenue: one series of bars, one axis ---------- */

type RevenueRange = "7d" | "30d" | "12m";

const revenue: Record<
  RevenueRange,
  { total: string; delta: string; up: boolean; max: number; bars: { label: string; value: number }[] }
> = {
  "7d": {
    total: "$12,840",
    delta: "+4.2%",
    up: true,
    max: 3,
    bars: [
      { label: "Mon", value: 1.6 },
      { label: "Tue", value: 1.9 },
      { label: "Wed", value: 2.2 },
      { label: "Thu", value: 1.7 },
      { label: "Fri", value: 2.4 },
      { label: "Sat", value: 1.3 },
      { label: "Sun", value: 0.8 },
    ],
  },
  "30d": {
    total: "$48,290",
    delta: "+12.4%",
    up: true,
    max: 15,
    bars: [
      { label: "Wk 1", value: 9.8 },
      { label: "Wk 2", value: 11.2 },
      { label: "Wk 3", value: 13.1 },
      { label: "Wk 4", value: 14.2 },
    ],
  },
  "12m": {
    total: "$512,600",
    delta: "−1.8%",
    up: false,
    max: 60,
    bars: [
      { label: "Jan", value: 32 },
      { label: "Feb", value: 36 },
      { label: "Mar", value: 41 },
      { label: "Apr", value: 38 },
      { label: "May", value: 44 },
      { label: "Jun", value: 47 },
      { label: "Jul", value: 43 },
      { label: "Aug", value: 49 },
      { label: "Sep", value: 54 },
      { label: "Oct", value: 51 },
      { label: "Nov", value: 39 },
      { label: "Dec", value: 39 },
    ],
  },
};

const formatThousands = (v: number) => `$${Number.isInteger(v) ? v : v.toFixed(1)}k`;

export function RevenueCard() {
  const [range, setRange] = React.useState<RevenueRange>("12m");
  const data = revenue[range];
  return (
    <Widget
      title="Revenue"
      description={
        <Surface flow="row">
          <Typography as="span" variant="value">{data.total}</Typography>
          <Badge status={data.up ? "success" : "danger"} size="small">{data.delta}</Badge>
        </Surface>
      }
      action={
        <Tabs value={range} onValueChange={(v) => setRange(v as RevenueRange)}>
          <SegmentedList>
            <SegmentedTrigger value="7d">7D</SegmentedTrigger>
            <SegmentedTrigger value="30d">30D</SegmentedTrigger>
            <SegmentedTrigger value="12m">12M</SegmentedTrigger>
          </SegmentedList>
        </Tabs>
      }
    >
      <BarChart label="Revenue by period" data={data.bars} format={formatThousands} max={data.max} />
    </Widget>
  );
}

const visitors = {
  labels: [
    "Mar 1",
    "Mar 2",
    "Mar 3",
    "Mar 4",
    "Mar 5",
    "Mar 6",
    "Mar 7",
    "Mar 8",
    "Mar 9",
    "Mar 10",
    "Mar 11",
    "Mar 12",
    "Mar 13",
    "Mar 14",
  ],
  current: [3.2, 3.8, 3.5, 4.4, 4.9, 4.2, 5.1, 5.6, 5.2, 6.1, 5.8, 6.6, 7.1, 6.8],
  previous: [2.8, 3.1, 3.4, 3.2, 3.7, 3.9, 3.6, 4.1, 4.4, 4.2, 4.6, 4.5, 4.9, 5.1],
  max: 8,
};

export function AnalyticsCard() {
  const data = visitors.labels.map((label, i) => ({
    label,
    value: visitors.current[i],
    compare: visitors.previous[i],
  }));
  return (
    <Widget title="Visitors" description="68.4k visitors · 32% bounce rate · 4m 12s avg. session">
      <LineChart
        label="Daily visitors"
        data={data}
        series={["this period", "previous"]}
        format={(v) => formatThousands(v).slice(1)}
        max={visitors.max}
      />
    </Widget>
  );
}

/* ---------- Blog post ---------- */

export function BlogCard() {
  return (
    <Card media>
      <ImagePlaceholder gradient="first-light" frame="banner" />
      <CardContent>
        <Surface flow="stack">
          <Badge status="highlight">Design</Badge>
          <Typography variant="heading" as="h3">
            Why every corner should come from one number
          </Typography>
          <Typography variant="muted" as="p">
            A single base radius keeps a whole interface in step, from the smallest badge up to the largest dialog.
          </Typography>
          <Surface flow="inline">
            <Avatar size="32" color="purple">
              MK
            </Avatar>
            <Surface flow="detail">
              <Typography variant="label" as="span">
                Milo Kovac
              </Typography>
              <Typography variant="caption" as="span">
                Mar 12 · 6 min read
              </Typography>
            </Surface>
          </Surface>
        </Surface>
      </CardContent>
    </Card>
  );
}

/* ---------- App download ---------- */

export function AppDownloadCard() {
  return (
    <Card>
      <CardContent>
        <Surface flow="section">
          <Surface flow="inline">
            <ImagePlaceholder gradient="midnight" frame="icon">
              <MicIcon />
            </ImagePlaceholder>
            <Surface flow="detail">
              <Typography variant="subtitle" as="h3">
                Murmur
              </Typography>
              <CardDescription>
                <Typography as="span" variant="label">
                  <StarIcon />
                </Typography>{" "}
                4.8 · Productivity
              </CardDescription>
            </Surface>
          </Surface>
          <Typography variant="muted" as="p">
            Capture a thought before it slips away. Speak, and it lands in your notes as tidy text.
          </Typography>
          <Surface flow="pair">
            <Button variant="neutral" size="small">
              <AppleIcon /> App Store
            </Button>
            <Button variant="neutral" mode="outline" size="small">
              <GooglePlayIcon /> Google Play
            </Button>
          </Surface>
          <Surface flow="triple">
            {[
              { value: "4.8", label: "Rating" },
              { value: "2M+", label: "Downloads" },
              { value: "48 MB", label: "Size" },
            ].map((s) => (
              <Surface key={s.label} flow="summary">
                <Typography variant="label" as="span">
                  {s.value}
                </Typography>
                <Typography variant="caption" as="span">
                  {s.label}
                </Typography>
              </Surface>
            ))}
          </Surface>
        </Surface>
      </CardContent>
    </Card>
  );
}

/* ---------- Music player ---------- */

export function MusicCard() {
  return (
    <Card>
      <CardContent>
        <SampleAudio cover />
      </CardContent>
    </Card>
  );
}

/* ---------- Plan picker ---------- */

const plans = [
  { id: "yearly", name: "Yearly", note: "14-day free trial", price: "$8/mo", billed: "$96 per year" },
  { id: "monthly", name: "Monthly", note: "7-day free trial", price: "$12/mo", billed: "Billed monthly" },
];

export function PlanPickerCard() {
  const [plan, setPlan] = React.useState("yearly");
  return (
    <Card>
      <CardContent>
        <Surface flow="section">
          <Typography variant="subtitle" as="h3">
            Choose your plan
          </Typography>
          <TileGroup value={plan} onValueChange={setPlan} aria-label="Billing plan">
            {plans.map((p) => (
              <Tile key={p.id} value={p.id} layout="choice">
                <Surface flow="detail">
                  <Typography variant="label" as="span">
                    {p.name}
                  </Typography>
                  <Typography variant="caption" as="span">
                    {p.note}
                  </Typography>
                </Surface>
                <Surface flow="trailing">
                  <Typography variant="label" as="span">
                    {p.price}
                  </Typography>
                  <Typography variant="caption" as="span">
                    {p.billed}
                  </Typography>
                </Surface>
              </Tile>
            ))}
          </TileGroup>
          <Button>
            Start free trial <ArrowRightIcon />
          </Button>
          <Typography variant="note" as="p">
            Cancel any time. No charge until your trial ends.
          </Typography>
        </Surface>
      </CardContent>
    </Card>
  );
}

/* ---------- Storage ---------- */

const storage = [
  { label: "Documents", value: 28 },
  { label: "Photos", value: 19 },
  { label: "Other", value: 9 },
];

export function StorageCard() {
  return (
    <Card>
      <CardHeader icon={<FolderIcon />} title="Storage" description="56 GB of 100 GB used" />
      <CardDivider />
      <CardContent>
        <StackedMeter label="Storage used" data={storage} max={100} format={(n) => n + " GB"} />
      </CardContent>
      <CardDivider />
      <CardContent>
        <Surface flow="stack">
          <Typography variant="label" as="span">
            Who has access
          </Typography>
          <Surface flow="split">
            <AvatarGroup>
              <Avatar size="32" color="blue">
                AL
              </Avatar>
              <Avatar size="32" color="purple">
                MK
              </Avatar>
              <Avatar size="32" color="orange">
                JS
              </Avatar>
              <Avatar size="32" color="green">
                RW
              </Avatar>
            </AvatarGroup>
            <Button variant="neutral" mode="outline" size="xsmall">
              Edit access
            </Button>
          </Surface>
        </Surface>
      </CardContent>
    </Card>
  );
}

/* ---------- Voice recorder ---------- */

export function RecorderCard() {
  return (
    <Widget title="Voice note" description="Record and play back a local clip.">
      <SpeechInput />
    </Widget>
  );
}

/* ---------- Market overview ---------- */

const markets = [
  {
    label: "Market cap",
    value: "$3.08T",
    delta: "+1.2%",
    up: true,
    points: [12, 14, 13, 16, 15, 18, 17, 20, 22, 21, 24],
  },
  { label: "Volume", value: "$153B", delta: "−4.8%", up: false, points: [24, 22, 25, 20, 21, 17, 19, 15, 16, 13, 12] },
  {
    label: "Dominance",
    value: "60.1%",
    delta: "+0.3%",
    up: true,
    points: [16, 15, 17, 16, 18, 17, 19, 18, 19, 20, 20],
  },
];

const SENTIMENT_TICKS = 32;
const SENTIMENT_SCORE = 72;

export function MarketCard() {
  return (
    <Card>
      <CardContent>
        <Surface flow="section">
          <Typography variant="subtitle" as="h3">
            Market overview
          </Typography>
          <Surface flow="section" role="list">
            {markets.map((m) => (
              <Surface flow="inline" role="listitem" key={m.label}>
                <Surface flow="detail">
                  <Typography variant="caption" as="span">
                    {m.label}
                  </Typography>
                  <Surface flow="inline">
                    <Typography variant="value" as="span">
                      {m.value}
                    </Typography>
                    <Badge status={m.up ? "success" : "danger"} size="small">
                      {m.delta}
                    </Badge>
                  </Surface>
                </Surface>
                <LineChart
                  compact
                  data={m.points.map((value, i) => ({ value, label: "Day " + (i + 1) }))}
                  label={`${m.label} trend, ${m.up ? "rising" : "falling"}`}
                />
              </Surface>
            ))}
          </Surface>
          <CardDivider />
          <Surface flow="field">
            <Surface flow="split">
              <Typography variant="label" as="span">
                Sentiment
              </Typography>
              <Typography variant="muted" as="span">
                Greed, {SENTIMENT_SCORE}
              </Typography>
            </Surface>
            <Progress value={SENTIMENT_SCORE} ticks={SENTIMENT_TICKS} aria-label="Sentiment score, greed" />
            <Surface flow="split">
              <Typography variant="note" as="span">
                Fear
              </Typography>
              <Typography variant="note" as="span">
                Greed
              </Typography>
            </Surface>
          </Surface>
        </Surface>
      </CardContent>
    </Card>
  );
}

/* ---------- Flight ticket ---------- */

export function FlightCard() {
  return (
    <Card>
      <CardContent>
        <Surface flow="section">
          <Surface flow="split">
            <Typography variant="code" as="span">
              UL 204
            </Typography>
            <StatusBadge status="success">On time</StatusBadge>
          </Surface>
          <Surface flow="split">
            <Surface flow="detail">
              <Typography variant="display" as="span">
                YYZ
              </Typography>
              <Typography variant="caption" as="span">
                Toronto
              </Typography>
            </Surface>
            <Surface flow="trailing">
              <Typography variant="display" as="span">
                LAX
              </Typography>
              <Typography variant="caption" as="span">
                Los Angeles
              </Typography>
            </Surface>
          </Surface>
          <Progress value={62} aria-label="Flight to Los Angeles" marker={<PlaneIcon />} />
          <Surface flow="split">
            <Typography variant="caption" as="span">
              Departed 11:12
            </Typography>
            <Typography variant="caption" as="span">
              Arrives 16:34
            </Typography>
          </Surface>
          <CardDivider />
          <Surface flow="triple">
            {[
              { label: "Gate", value: "B12" },
              { label: "Seat", value: "14A" },
              { label: "Altitude", value: "36,850 ft" },
            ].map((d) => (
              <Surface key={d.label} flow="detail">
                <Typography variant="caption" as="span">
                  {d.label}
                </Typography>
                <Typography variant="label" as="span">
                  {d.value}
                </Typography>
              </Surface>
            ))}
          </Surface>
        </Surface>
      </CardContent>
    </Card>
  );
}

/* ---------- Delivery tracking ---------- */

const PACKAGE_NUMBER = "4902 8680 1608";
const deliverySteps = [
  { label: "Ordered", detail: "Mar 10, 09:24" },
  { label: "Shipped", detail: "Mar 11, 14:02" },
  { label: "Out for delivery", detail: "Today, 07:48" },
  { label: "Delivered", detail: "Expected by 18:00" },
];
const CURRENT_STEP = 2;

export function DeliveryCard() {
  return (
    <Widget
      title={deliverySteps[CURRENT_STEP].label}
      description={PACKAGE_NUMBER}
      action={
        <CopyButton
          text={PACKAGE_NUMBER}
          label="Copy"
          aria-label="Copy package number"
          size="small"
          variant="neutral"
          mode="outline"
        />
      }
    >
      <MapView label="Delivery route" markers={routeStops} layers={district} defaultValue="bridge" />
      <Timeline
        label="Tracking history"
        items={deliverySteps.map((step, i) => ({
          id: step.label,
          title: step.label,
          time: step.detail,
          status: i < CURRENT_STEP ? "success" : i === CURRENT_STEP ? "primary" : "neutral",
          current: i === CURRENT_STEP,
        }))}
      />
    </Widget>
  );
}

/* ---------- App sidebar ---------- */

const sidebarItems = [
  { label: "Home", icon: HouseIcon },
  { label: "Inbox", icon: InboxIcon, count: 12 },
  { label: "Analytics", icon: ChartColumnIcon },
  { label: "Team", icon: UsersIcon, count: 4 },
  { label: "Settings", icon: SettingsIcon },
];

export function SidebarCard() {
  const [query, filter] = React.useState("");
  const items = sidebarItems
    .filter((d) => d.label.toLowerCase().includes(query.toLowerCase()))
    .map(({ label, icon: Icon, count }) => ({
      label,
      value: label,
      icon: <Icon />,
      description: count === undefined ? undefined : String(count),
    }));
  return (
    <Card>
      <CardContent>
        <SearchField
          aria-label="Search"
          size="small"
          placeholder="Search"
          value={query}
          onValueChange={filter}
          shortcut={<Kbd>⌘K</Kbd>}
        />
        <Sidebar label="Example app" items={items} defaultValue="Inbox" />
      </CardContent>
    </Card>
  );
}
