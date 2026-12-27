"use client";

import * as React from "react";
import type { Samples } from "../component-samples";
import { Home, Heart, Search } from "lucide-react";
import {
  WheelPicker,
  WheelPickerGroup,
  WheelDateTimePicker,
  WheelTimePicker,
  PhoneNumberField,
  NumberPad,
} from "@/components/ui/wheel";
import {
  Fab,
  FlipCard,
  HoloCard,
  MorphButton,
  MorphTabs,
  SocialAuthButton,
  SwipeableTabs,
  SwipeableRow,
  SlideButton,
  ProgressButton,
} from "@/components/ui/touch";
import { Typography, Surface } from "@/components/ui/surface";
import { Button } from "@/components/ui/button";

const panels = ["Home", "Explore", "Saved"].map((label, i) => {
  const Icon = [Home, Search, Heart][i];
  return {
    value: label,
    label,
    icon: <Icon />,
    content: (
      <Surface tone="subtle">
        <Typography>{["Your feed", "Search for topics", "Your saved items"][i]}</Typography>
      </Surface>
    ),
  };
});
const limited = panels.map((item, i) => ({ ...item, disabled: i === 1 }));
const choices = ["Small", "Medium", "Large", "Extra large", "2XL"].map((label) => ({ label, value: label }));
function MultiWheel({ disabled = false }: { disabled?: boolean }) {
  return (
    <WheelPickerGroup label="Size and fit">
      <WheelPicker label="Size" items={choices} disabled={disabled} />
      <WheelPicker
        label="Fit"
        items={["Slim", "Regular", "Loose"].map((label) => ({ label, value: label }))}
        disabled={disabled}
      />
    </WheelPickerGroup>
  );
}
function Reveal() {
  const [saved, save] = React.useState(false);
  const [read, mark] = React.useState(false);
  const [side, show] = React.useState<"start" | "end" | null>(null);
  return (
    <SwipeableRow
      openSide={side}
      onOpenSideChange={show}
      leadingActions={
        <Button type="button" variant="neutral" mode="outline" size="small" onClick={() => mark((v) => !v)}>
          {read ? "Mark unread" : "Mark read"}
        </Button>
      }
      actions={
        <Button type="button" size="small" onClick={() => save(!saved)}>
          {saved ? "Restore" : "Archive"}
        </Button>
      }
    >
      <Typography>
        {saved ? "Archived" : "Design review"}
        {read ? " · Read" : ""}
      </Typography>
    </SwipeableRow>
  );
}
function Slide() {
  const [ok, set] = React.useState(false);
  return ok ? (
    <Button size="small" onClick={() => set(false)}>
      Confirmed · Reset
    </Button>
  ) : (
    <SlideButton label="Confirm booking" onConfirm={() => set(true)} />
  );
}
function Create({ single = false }: { single?: boolean }) {
  const [title, set] = React.useState("Create");
  return (
    <Surface>
      <Typography>{title}</Typography>
      <Fab
        label="Add item"
        onClick={() => set("Draft added")}
        actions={
          single ? undefined : ["Note", "Folder"].map((label) => ({ label, onSelect: () => set(label + " added") }))
        }
      />
    </Surface>
  );
}
function Provider() {
  const [provider, set] = React.useState("");
  return (
    <Surface>
      <SocialAuthButton provider="Google" onSignIn={set} />
      <Typography variant="caption">{provider ? provider + " selected · Demo only" : "Preview only"}</Typography>
    </Surface>
  );
}
function ExportExample() {
  const [percent, set] = React.useState(0);
  const busy = percent > 0 && percent < 100;
  React.useEffect(() => {
    if (!busy) return;
    const id = setInterval(() => set((p) => Math.min(p + 10, 100)), 150);
    return () => clearInterval(id);
  }, [busy]);
  return (
    <ProgressButton
      label={busy ? "Exporting" : percent === 100 ? "Export again" : "Export sample"}
      busy={busy}
      value={percent}
      onClick={() => set(10)}
    />
  );
}

export const touchSamples = {
  Fab: {
    wide: true,
    usage: <Create />,
    examples: [{ label: "Single action", content: <Create single /> }],
  },
  "Morph button": {
    wide: true,
    usage: <MorphButton closedLabel="Follow" openLabel="Following" />,
    examples: [
      { label: "Already selected", content: <MorphButton closedLabel="Join" openLabel="Joined" defaultOpen /> },
    ],
  },
  "Progress button": {
    wide: true,
    usage: <ExportExample />,
    examples: [{ label: "Indeterminate", content: <ProgressButton label="Saving" busy onClick={() => {}} /> }],
  },
  "Social auth button": {
    wide: true,
    usage: <Provider />,
    examples: [
      { label: "Sign-in failure", content: <SocialAuthButton provider="GitHub" onSignIn={() => Promise.reject()} /> },
    ],
  },
  "Slide button": {
    wide: true,
    usage: <Slide />,
    examples: [{ label: "Disabled", content: <SlideButton label="Unavailable" disabled onConfirm={() => {}} /> }],
  },
  "Flip card": {
    wide: true,
    usage: <FlipCard front="Balance" back="$250" />,
    examples: [{ label: "Start on back", content: <FlipCard front="Seats" back="12 available" defaultOpen /> }],
  },
  "Holo card": {
    wide: true,
    usage: (
      <HoloCard>
        <Typography variant="heading">Studio pass</Typography>
        <Typography>Member 024</Typography>
      </HoloCard>
    ),
    examples: [{ label: "Static", content: <HoloCard disabled>Guest pass</HoloCard> }],
  },
  "Swipeable row": {
    wide: true,
    usage: <Reveal />,
    examples: [
      {
        label: "Open initially",
        content: (
          <SwipeableRow defaultOpen actions="Archived">
            Welcome
          </SwipeableRow>
        ),
      },
    ],
  },
  "Swipeable tabs": {
    wide: true,
    usage: <SwipeableTabs label="Sections" items={panels} />,
    examples: [{ label: "Skip disabled tab", content: <SwipeableTabs label="Sections" items={limited} /> }],
  },
  "Morph tabs": {
    wide: true,
    usage: <MorphTabs label="Sections" items={panels} />,
    examples: [{ label: "Skip disabled tab", content: <MorphTabs label="Sections" items={limited} /> }],
  },
  "Phone number field": {
    wide: true,
    usage: <PhoneNumberField name="phone" />,
    examples: [
      {
        label: "Fixed code",
        content: <PhoneNumberField disabled defaultValue={{ prefix: "+44", number: "20 7946 0123" }} />,
      },
    ],
  },
  "Number pad": {
    wide: true,
    usage: <NumberPad maxLength={6} />,
    examples: [{ label: "Decimal", content: <NumberPad decimal defaultValue="25.5" /> }],
  },
  "Wheel picker": {
    wide: true,
    usage: <WheelPicker label="Size" items={choices} defaultValue="Medium" />,
    examples: [
      { label: "Looping", content: <WheelPicker label="Size" items={choices} loop /> },
      { label: "Skip unavailable sizes", content: <WheelPicker label="Available size" items={choices.map((item) => ({ ...item, disabled: item.value === "Medium" }))} /> },
    ],
  },
  "Wheel picker group": {
    wide: true,
    usage: <MultiWheel />,
    examples: [{ label: "Disabled", content: <MultiWheel disabled /> }],
  },
  "Wheel time picker": {
    wide: true,
    usage: <WheelTimePicker defaultValue="08:30" minuteStep={15} />,
    examples: [{ label: "End of day", content: <WheelTimePicker defaultValue="23:59" /> }],
  },
  "Wheel date time picker": {
    wide: true,
    usage: <WheelDateTimePicker defaultValue={{ date: "2028-01-31", time: "14:30" }} minuteStep={15} />,
    examples: [
      {
        label: "Leap day",
        content: <WheelDateTimePicker defaultValue={{ date: "2028-02-29", time: "09:00" }} disabled />,
      },
    ],
  },
} satisfies Record<string, Samples>;
