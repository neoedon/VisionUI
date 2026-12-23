import type { ComponentDoc } from "../component-docs";

type Props = ComponentDoc["api"];
const state: Props = [
  ["disabled", "boolean", "false"],
  ["readOnly", "boolean", "false"],
  ["min / max", "Inclusive limits", "—"],
];
const value: Props = [
  ["value / defaultValue", "string", "—"],
  ["onValueChange", "(value: string) => void", "—"],
];
const range: Props = [
  ["value / defaultValue", "{ start: string, end: string }", "—"],
  ["onValueChange", "(range: DateSpan) => void", "—"],
];
const calendar: Props = [
  ["view", "day | week | month", "month"],
  ["months", "1 | 2 | 3", "1"],
  ["locale", "BCP 47 locale", "en-US"],
  ["firstDay", "0 (Sunday) to 6 (Saturday)", "Locale"],
  ["showYearPicker", "boolean, single month", "false"],
  ["fixedWeeks", "boolean", "Multi-month only"],
  ["focusedDate / defaultFocusedDate", "YYYY-MM-DD", "Selected day or today"],
  ["onFocusChange", "(day: string) => void", "—"],
  ["unavailable", "(day: string) => boolean", "—"],
  ["markers", "Record<day, string | readonly string[]> or (day) => readonly string[]", "—"],
  ["animated", "boolean, single month", "true for calendars, false for pickers"],
  ["intrinsic", "boolean, size to content in a popover", "false for calendars, true for pickers"],
  ["previousIcon / nextIcon", "ReactNode", "Chevrons"],
  ...state,
];
const fields: Props = [
  ["label / description", "string", "—"],
  ["error", "string", "—"],
  ["required", "boolean", "false"],
  ["name", "string", "—"],
  ...value,
  ...state,
];
const dayAndTime: Props = [
  ["value / defaultValue", "{ date: string, time: string }", "—"],
  ["onValueChange", "(value: { date: string, time: string }) => void", "—"],
  ["minuteStep", "1 | 5 | 10 | 15 | 30", "15"],
];
const appearance: ComponentDoc["foundations"] = ["Color", "Typography", "Spacing", "Radius"];
const useDays =
  "Arrow keys move one day or week. Home and End move within a week. Page Up and Page Down move by month. Hold Shift to move by year. Space or Enter selects.";
const useFields =
  "Type a complete value or place the cursor in a segment and press Up or Down. An invalid draft stays visible without replacing the last valid value. Escape restores it.";

export const temporalDocs = {
  Calendar: {
    source: "calendar",
    parts: ["Calendar"],
    description: "Use the arrows to change months, or choose a year. Dots mark events on a date.",
    anatomy:
      "The month title and grid slide together. Each grid has weekday headings and a single keyboard entry point. A date shows up to three dots and announces every event title.",
    code: '<Calendar defaultValue="2028-02-24" showYearPicker fixedWeeks markers={{ "2028-02-24": ["Design critique", "Prototype review"] }} />',
    customize:
      useDays +
      " Pass an ISO date string for single selection or an array with multiple. Set animated to false for instant changes. Reduced motion is respected.",
    foundations: [...appearance, "Motion"],
    related: ["Range calendar", "Date picker", "Agenda"],
    api: [
      ["multiple", "boolean", "false"],
      ["value / defaultValue", "string | string[]", "—"],
      ["onValueChange", "(day: string) or (days: string[]) => void", "—"],
      ...calendar,
    ],
  },
  "Range calendar": {
    source: "calendar",
    parts: ["RangeCalendar"],
    description: "Select a continuous span of days. Selecting the end first also works.",
    anatomy:
      "The first selection anchors a range. The second sorts its endpoints and checks every included date. A new selection starts another range.",
    code: '<RangeCalendar months={2} defaultValue={{start: "2028-02-24", end: "2028-03-02"}} />',
    customize: useDays + " An empty end means selection is in progress. A blocked interior day prevents completion.",
    foundations: [...appearance, "Motion"],
    related: ["Calendar", "Date range picker"],
    api: [...range, ...calendar],
  },
  "Date field": {
    source: "date-field",
    parts: ["DateField"],
    description: "Enter a calendar day as YYYY-MM-DD, with validation and keyboard editing.",
    anatomy:
      "Label, Input and Field message are linked to one named form value. Dates are checked for real month lengths and leap days.",
    code: '<DateField label="Start date" defaultValue="2028-02-29" required />',
    customize: useFields,
    foundations: ["Typography", "Spacing", "Stroke"],
    related: ["Date picker", "Time field", "Input"],
    api: [...fields, ["unavailable", "(day: string) => boolean", "—"]],
  },
  "Time field": {
    source: "date-field",
    parts: ["TimeField"],
    description: "Enter a local time using a 24-hour clock.",
    anatomy: "A labelled text input checks hours and minutes. The step changes keyboard increments for minutes.",
    code: '<TimeField label="Doors open" defaultValue="18:30" step={15} />',
    customize: useFields,
    foundations: ["Typography", "Spacing", "Stroke"],
    related: ["Time picker", "Date field"],
    api: [...fields, ["step", "Minutes", "1"]],
  },
  "Date picker": {
    source: "date-picker",
    parts: ["DatePicker"],
    description: "Type a date or choose one from a calendar without leaving the form.",
    anatomy:
      "A Date field and Popover share a date. The calendar receives keyboard focus on open and returns it to the trigger after selection.",
    code: '<DatePicker label="Delivery date" defaultValue="2028-02-24" />',
    customize: "Apply the same limits to both entry methods. Escape dismisses the calendar without changing the date.",
    foundations: ["Elevation", "Radius", "Spacing"],
    related: ["Calendar", "Date field", "Date range picker", "Date and time range picker", "Popover"],
    api: [...fields, ...calendar.slice(0, -state.length)],
  },
  "Date range picker": {
    source: "date-picker",
    parts: ["DateRangePicker"],
    description: "Collect two dates in a single control with a cancellable selection.",
    anatomy:
      "The trigger shows the saved range. Range calendar keeps the start date in a draft until the user chooses a valid end.",
    code: '<DateRangePicker label="Stay" months={2} />',
    customize: "Escape or click outside to cancel a partial selection. Use Clear to remove both dates.",
    foundations: ["Radius", "Elevation", "Spacing"],
    related: ["Range calendar", "Date and time range picker", "Time range picker", "Popover"],
    api: [...range, ["label / error / description", "string", "—"], ["required", "boolean", "false"], ...calendar],
  },
  "Time picker": {
    source: "date-picker",
    parts: ["TimePicker"],
    description: "Pick hours and minutes or type an exact local time.",
    anatomy: "Time field opens two Select controls. Hours without a valid minute are unavailable.",
    code: '<TimePicker label="Start time" minuteStep={15} min="09:00" max="17:00" />',
    customize: "The menu offers common increments. The field also accepts exact minutes between the limits.",
    foundations: ["Spacing", "Stroke", "Elevation"],
    related: ["Time field", "Time range picker", "Select", "Date and time picker"],
    api: [...fields, ["minuteStep", "1 | 5 | 10 | 15 | 30", "15"]],
  },
  "Time range picker": {
    source: "date-picker",
    parts: ["TimeRangePicker"],
    description: "Choose a start and end time for the same day.",
    anatomy: "Two Time pickers share one interval. Both accept keyboard input or an hour and minute menu. The end must follow the start.",
    code: '<TimeRangePicker label="Office hours" defaultValue={{ start: "09:00", end: "10:30" }} />',
    customize: "Use minuteStep for the menu increments. Typed values can use any valid minute. Use Date and time range picker for overnight sessions.",
    foundations: appearance,
    related: ["Time picker", "Date and time range picker", "Agenda"],
    api: [
      ["value / defaultValue", "{ start: HH:mm, end: HH:mm }", "—"],
      ["onValueChange", "(value: TimeSpan) => void", "—"],
      ["minuteStep", "1 | 5 | 10 | 15 | 30", "15"],
      ["name", "Prefix for .start and .end form fields", "—"],
      ["label / locale", "string", "—"], ["required", "boolean", "false"], ...state,
    ],
  },
  "Date and time range picker": {
    source: "date-picker",
    parts: ["DateTimeRangePicker"],
    description: "Set both ends of a session, including one that finishes on another day.",
    anatomy: "A Date range picker and two time fields share start and end values. Each endpoint has a date and a local time.",
    code: '<DateTimeRangePicker name="session" defaultValue={{\n  start: { date: "2028-02-24", time: "22:00" },\n  end: { date: "2028-02-25", time: "01:30" }\n}} />',
    customize: "Select the same day twice for a single day. Escape cancels a pending date selection. Clear removes the entire interval. Persist local times with the intended time zone.",
    foundations: ["Spacing", "Radius", "Elevation"],
    related: ["Date range picker", "Time range picker", "Date and time picker", "Agenda"],
    api: [
      ["value / defaultValue", "{ start, end } with { date, time } endpoints", "—"],
      ["onValueChange", "(value: DateTimeSpan) => void", "—"],
      ["minuteStep", "1 | 5 | 10 | 15 | 30", "15"], ["name", "Prefix for .start and .end local timestamps", "—"],
      ["label", "string", "Date and time range"], ["required", "boolean", "false"], ...calendar,
    ],
  },
  "Date and time picker": {
    source: "date-picker",
    parts: ["DateTimePicker"],
    description: "Collect a date and time together for a local appointment.",
    anatomy: "Date picker and Time picker update separate parts of one controlled value.",
    code: '<DateTimePicker defaultValue={{date: "2028-02-24", time: "09:00"}} />',
    customize: "Values describe local wall time. Apply a time zone only when the event is saved.",
    foundations: appearance,
    related: ["Date picker", "Time picker", "Date and time range picker", "Agenda"],
    api: [...dayAndTime, ...calendar],
  },
  Agenda: {
    source: "agenda",
    parts: ["Agenda"],
    description: "Choose February 24 to see both sessions. Press Escape or close the details to return to that date.",
    anatomy:
      "In month view, dayDetails lets you browse without changing the selection. Click or press Enter to open the day's events in time order. Up to three dots mark sessions, including overnight events.",
    code: '<Agenda defaultView="month" dayDetails defaultValue="2028-02-24" items={[{id: "a", title: "Review", date: "2028-02-24", time: "10:00"}]} />',
    customize: "Use a stable event ID. Switch to day or week view to create an interval by dragging. Move or resize an event with its handle or arrow keys. Pass the updated entries back into items.",
    foundations: [...appearance, "Motion"],
    related: ["Calendar", "Date and time picker", "Date and time range picker", "Badge"],
    api: [
      ["view / defaultView", "list | day | week | month", "list"],
      ["views", "AgendaView[]", "—"],
      ["dayDetails", "boolean, month view", "false"],
      ["startHour / endHour", "number", "0 / 24"],
      ["slotDuration", "minutes", "60"],
      ["items[].allDay", "boolean", "false"],
      ["selectedEventId", "string", "—"],
      ["onEventSelect", "(entry) => void", "—"],
      ["onEventCreate", "({ start, end }) => void", "—"],
      ["onEventMove / onEventResize", "(entry) => void", "—"],
      ["items", "AgendaEntry[]", "[]"],
      ["items[].end", "Exclusive end { date, time } for a timed session", "—"],
      ...value,
      ["locale", "BCP 47 locale", "en-US"],
      ["emptyMessage", "string", "—"],
      ["onRemove", "(id: string) => void", "—"],
      ["disabled", "boolean", "false"],
    ],
  },
  Popover: {
    source: "popover",
    parts: ["Popover", "PopoverTrigger", "PopoverContent", "PopoverClose"],
    description: "Open interactive content next to the control that summoned it.",
    anatomy:
      "PopoverTrigger anchors floating content. Use a single focusable child with asChild. The content renders in a portal and moves away from viewport edges.",
    code: '<Popover>\n  <PopoverTrigger>Details</PopoverTrigger>\n  <PopoverContent aria-label="Details">\n    Draft saved <PopoverClose>Done</PopoverClose>\n  </PopoverContent>\n</Popover>',
    customize:
      "Use Side offset for the gap to the trigger and Viewport margin for clearance at screen edges. Give each panel an accessible name. Escape returns focus to the trigger.",
    foundations: ["Elevation", "Radius", "Spacing"],
    related: ["Tooltip", "Dialog", "Date picker"],
    api: [
      ["open / defaultOpen", "boolean", "false"],
      ["onOpenChange", "(open: boolean) => void", "—"],
      ["PopoverContent.side", "top | right | bottom | left", "bottom"],
      ["PopoverContent.align", "start | center | end", "start"],
    ],
  },
} satisfies Record<string, ComponentDoc>;
