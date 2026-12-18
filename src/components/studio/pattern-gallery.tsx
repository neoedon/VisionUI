"use client";

import * as React from "react";
import { ArrowRightIcon, ChartColumnIcon, FolderIcon, HouseIcon, InboxIcon, MicIcon, PlaneIcon, SettingsIcon, StarIcon, UsersIcon } from "lucide-react";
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
import { Timeline } from "@/components/ui/surface";
import { district, routeStops } from "./sample-route";
import { SampleAudio } from "./sample-audio";
import { SegmentedList, SegmentedTrigger, Tabs } from "@/components/ui/tabs";
import { Tile, TileGroup } from "@/components/ui/tile-group";
import { BarChart, LineChart, StackedMeter, Widget } from "@/components/ui/charts";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { cn } from "@/lib/utils";

/** A second set of patterns: two charts across the full width, then a masonry of smaller cards. */
export function PatternGallery() {
  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-1 gap-6 @3xl/stage:grid-cols-2">
        <RevenueCard />
        <AnalyticsCard />
      </div>
      <div className="columns-1 gap-6 @2xl/stage:columns-2 @5xl/stage:columns-3 [&>*]:mb-6 [&>*]:break-inside-avoid">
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
      </div>
    </div>
  );
}

/* ---------- Revenue: one series of bars, one axis ---------- */

type RevenueRange = "7d" | "30d" | "12m";

const revenue: Record<RevenueRange, { total: string; delta: string; up: boolean; max: number; bars: { label: string; value: number }[] }> = {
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
    <Widget title="Revenue" description={data.total}
      action={<Tabs value={range} onValueChange={v=>setRange(v as RevenueRange)}>
          <SegmentedList>
            <SegmentedTrigger value="7d">7D</SegmentedTrigger>
            <SegmentedTrigger value="30d">30D</SegmentedTrigger>
            <SegmentedTrigger value="12m">12M</SegmentedTrigger>
          </SegmentedList>
        </Tabs>}>
      <Badge status={data.up ? "success" : "danger"} size="small">{data.delta}</Badge>
      <BarChart label="Revenue by period" data={data.bars} format={formatThousands} max={data.max} />
    </Widget>
  );
}

const visitors = {
  labels: ["Mar 1", "Mar 2", "Mar 3", "Mar 4", "Mar 5", "Mar 6", "Mar 7", "Mar 8", "Mar 9", "Mar 10", "Mar 11", "Mar 12", "Mar 13", "Mar 14"],
  current: [3.2, 3.8, 3.5, 4.4, 4.9, 4.2, 5.1, 5.6, 5.2, 6.1, 5.8, 6.6, 7.1, 6.8],
  previous: [2.8, 3.1, 3.4, 3.2, 3.7, 3.9, 3.6, 4.1, 4.4, 4.2, 4.6, 4.5, 4.9, 5.1],
  max: 8,
};

export function AnalyticsCard() {
  const data = visitors.labels.map((label,i) => ({ label, value: visitors.current[i], compare: visitors.previous[i] }));
  return (
    <Widget title="Visitors" description="68.4k visitors · 32% bounce rate · 4m 12s avg. session">
      <LineChart label="Daily visitors" data={data} series={["this period", "previous"]} format={v=>formatThousands(v).slice(1)} max={visitors.max} />
    </Widget>
  );
}

/* ---------- Blog post ---------- */

export function BlogCard() {
  return (
    <Card className="overflow-hidden">
      <ImagePlaceholder gradient="first-light" className="aspect-video" />
      <div className="space-y-3 p-5">
        <Badge status="highlight">Design</Badge>
        <h3 className="text-heading-6 text-fg">Why every corner should come from one number</h3>
        <p className="text-body-sm text-fg-muted">A single base radius keeps a whole interface in step, from the smallest badge up to the largest dialog.</p>
        <div className="flex items-center gap-3 pt-1">
          <Avatar size="32" color="purple">MK</Avatar>
          <div className="min-w-0">
            <div className="truncate text-ui-sm text-fg">Milo Kovac</div>
            <div className="truncate text-body-xs text-fg-muted">Mar 12 · 6 min read</div>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ---------- App download ---------- */

export function AppDownloadCard() {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <ImagePlaceholder gradient="midnight" className="flex size-16 shrink-0 items-center justify-center rounded-2xl text-white">
          <MicIcon className="size-8" />
        </ImagePlaceholder>
        <div className="min-w-0 space-y-1">
          <h3 className="truncate text-ui-lg text-fg">Murmur</h3>
          <CardDescription>
            <StarIcon fill="currentColor" className="size-4 text-caution" /> 4.8 · Productivity
          </CardDescription>
        </div>
      </div>
      <p className="mt-4 text-body-sm text-fg-muted">Capture a thought before it slips away. Speak, and it lands in your notes as tidy text.</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="neutral" size="small"><AppleIcon /> App Store</Button>
        <Button variant="neutral" mode="outline" size="small"><GooglePlayIcon /> Google Play</Button>
      </div>
      <div className="mt-4 grid grid-cols-3 divide-x divide-line text-center">
        {[
          { value: "4.8", label: "Rating" },
          { value: "2M+", label: "Downloads" },
          { value: "48 MB", label: "Size" },
        ].map((s) => (
          <div key={s.label} className="px-1">
            <div className="text-ui-sm text-fg">{s.value}</div>
            <div className="text-body-xs text-fg-muted">{s.label}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ---------- Music player ---------- */

export function MusicCard() {
  return <Card><CardContent><SampleAudio cover/></CardContent></Card>;
}

/* ---------- Plan picker ---------- */

const plans = [
  { id: "yearly", name: "Yearly", note: "14-day free trial", price: "$8/mo", billed: "$96 per year" },
  { id: "monthly", name: "Monthly", note: "7-day free trial", price: "$12/mo", billed: "Billed monthly" },
];

export function PlanPickerCard() {
  const [plan, setPlan] = React.useState("yearly");
  return (
    <Card className="space-y-4 p-5">
      <h3 className="text-ui-md text-fg">Choose your plan</h3>
      <TileGroup value={plan} onValueChange={setPlan} aria-label="Billing plan">
        {plans.map((p) => (
          <Tile key={p.id} value={p.id} layout="choice">
            <span className="min-w-0 flex-1">
              <span className="block text-ui-sm text-fg">{p.name}</span>
              <span className="block text-body-xs text-fg-muted">{p.note}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block text-ui-sm text-fg">{p.price}</span>
              <span className="block text-body-xs text-fg-muted">{p.billed}</span>
            </span>
          </Tile>
        ))}
      </TileGroup>
      <Button className="w-full">Start free trial <ArrowRightIcon /></Button>
      <p className="text-center text-body-xs text-fg-subtle">Cancel any time. No charge until your trial ends.</p>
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
        <StackedMeter label="Storage used" data={storage} max={100} format={n=>n+" GB"}/>
      </CardContent>
      <CardDivider />
      <CardContent className="space-y-3">
        <div className="text-ui-sm text-fg">Who has access</div>
        <div className="flex items-center justify-between gap-3">
          <AvatarGroup>
            <Avatar size="32" color="blue">AL</Avatar>
            <Avatar size="32" color="purple">MK</Avatar>
            <Avatar size="32" color="orange">JS</Avatar>
            <Avatar size="32" color="green">RW</Avatar>
          </AvatarGroup>
          <Button variant="neutral" mode="outline" size="xsmall">Edit access</Button>
        </div>
      </CardContent>
    </Card>
  );
}

/* ---------- Voice recorder ---------- */

export function RecorderCard() {
  return <Widget title="Voice note" description="Record and play back a local clip."><SpeechInput/></Widget>;
}

/* ---------- Market overview ---------- */

const markets = [
  { label: "Market cap", value: "$3.08T", delta: "+1.2%", up: true, points: [12, 14, 13, 16, 15, 18, 17, 20, 22, 21, 24] },
  { label: "Volume", value: "$153B", delta: "−4.8%", up: false, points: [24, 22, 25, 20, 21, 17, 19, 15, 16, 13, 12] },
  { label: "Dominance", value: "60.1%", delta: "+0.3%", up: true, points: [16, 15, 17, 16, 18, 17, 19, 18, 19, 20, 20] },
];

const SENTIMENT_TICKS = 32;
const SENTIMENT_SCORE = 72;

export function MarketCard() {
  const highlighted = Math.round((SENTIMENT_SCORE / 100) * (SENTIMENT_TICKS - 1));
  return (
    <Card className="p-5">
      <h3 className="text-ui-md text-fg">Market overview</h3>
      <ul className="mt-3 divide-y divide-line">
        {markets.map((m) => (
          <li key={m.label} className="flex items-center gap-3 py-3">
            <div className="min-w-0 flex-1">
              <div className="truncate text-body-xs text-fg-muted">{m.label}</div>
              <div className="flex items-center gap-2">
                <span className="text-ui-sm text-fg tabular-nums">{m.value}</span>
                <Badge status={m.up ? "success" : "danger"} size="small">{m.delta}</Badge>
              </div>
            </div>
            <LineChart compact data={m.points.map((value,i)=>({value,label:"Day "+(i+1)}))} label={`${m.label} trend, ${m.up ? "rising" : "falling"}`} />
          </li>
        ))}
      </ul>
      <div className="mt-2 space-y-2 border-t border-line pt-4">
        <div className="flex items-center justify-between">
          <span className="text-ui-sm text-fg">Sentiment</span>
          <span className="text-body-sm text-fg-muted">Greed, {SENTIMENT_SCORE}</span>
        </div>
        <div role="img" aria-label={`Sentiment score ${SENTIMENT_SCORE} out of 100, greed.`} className="flex h-6 items-center justify-between">
          {Array.from({ length: SENTIMENT_TICKS }, (_, i) => (
            <span key={i} className={cn("w-0.5 rounded-full", i === highlighted ? "h-6 bg-primary" : "h-3 bg-track-strong")} />
          ))}
        </div>
        <div aria-hidden className="flex justify-between text-body-xs text-fg-subtle">
          <span>Fear</span>
          <span>Greed</span>
        </div>
      </div>
    </Card>
  );
}

/* ---------- Flight ticket ---------- */

export function FlightCard() {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-body-sm text-fg-muted">UL 204</span>
        <StatusBadge status="success">On time</StatusBadge>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <div className="text-heading-4 text-fg">YYZ</div>
          <div className="text-body-xs text-fg-muted">Toronto</div>
        </div>
        <div className="text-right">
          <div className="text-heading-4 text-fg">LAX</div>
          <div className="text-body-xs text-fg-muted">Los Angeles</div>
        </div>
      </div>
      <div className="relative mt-4 flex h-6 items-center">
        <Progress value={62} aria-label="Flight to Los Angeles" />
        <span className="absolute flex size-6 -translate-x-1/2 items-center justify-center rounded-full bg-surface text-primary" style={{ left: "62%" }}>
          <PlaneIcon className="size-4 rotate-45" />
        </span>
      </div>
      <div className="mt-2 flex justify-between text-body-xs text-fg-muted tabular-nums">
        <span>Departed 11:12</span>
        <span>Arrives 16:34</span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
        {[
          { label: "Gate", value: "B12" },
          { label: "Seat", value: "14A" },
          { label: "Altitude", value: "36,850 ft" },
        ].map((d) => (
          <div key={d.label} className="min-w-0">
            <div className="text-body-xs text-fg-muted">{d.label}</div>
            <div className="truncate text-ui-sm text-fg">{d.value}</div>
          </div>
        ))}
      </div>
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
      action={<CopyButton text={PACKAGE_NUMBER} label="Copy" aria-label="Copy package number" size="small" variant="neutral" mode="outline" />}
    >
      <MapView label="Delivery route" markers={routeStops} layers={district} defaultValue="bridge" />
      <Timeline label="Tracking history" items={deliverySteps.map((step, i) => ({
        id: step.label, title: step.label, time: step.detail,
        status: i < CURRENT_STEP ? "success" : i === CURRENT_STEP ? "primary" : "neutral",
        current: i === CURRENT_STEP,
      }))} />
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
  const [query,filter]=React.useState("");
  const items=sidebarItems.filter(d=>d.label.toLowerCase().includes(query.toLowerCase())).map(({label,icon:Icon,count})=>({
    label,value:label,icon:<Icon/>,description:count===undefined?undefined:String(count)
  }));
  return <Card><CardContent>
    <SearchField aria-label="Search" size="small" placeholder="Search" value={query} onValueChange={filter}
      shortcut={<Kbd>⌘K</Kbd>}/>
    <Sidebar label="Example app" items={items} defaultValue="Inbox"/>
  </CardContent></Card>;
}
