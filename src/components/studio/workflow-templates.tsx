"use client";

import * as React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ToggleButton, ToggleButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Kanban } from "@/components/ui/collections";
import { CopyButton } from "@/components/ui/copy-button";
import { SearchField, TextField } from "@/components/ui/field-controls";
import { Form } from "@/components/ui/form";
import { Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppLayout, Navbar, Sidebar } from "@/components/ui/layout";
import { Progress } from "@/components/ui/misc";
import { NumberStepper } from "@/components/ui/number-field";
import { EmptyState, Surface, Typography } from "@/components/ui/surface";

const lessons = [
  ["Recording consent", "Write a short recording notice. Explain where the file goes and how each participant can stop the recording."],
  ["Speaker labels", "Take a transcript with two unknown speakers. Rename one speaker and check that only their turns change."],
  ["Translation review", "Compare a translated quote with the source audio. Flag uncertain names and preserve the original timestamp."],
  ["Sharing controls", "Create a summary for a teammate. Check who can open it and whether they can hear the original audio."],
] as const;

export function CourseDetail() {
  const [done, complete] = React.useState<string[]>([]);
  const [pace, setPace] = React.useState(2);
  const remaining = lessons.filter(([name]) => !done.includes(name));
  const weeks = Math.ceil(remaining.length / pace);
  const estimate = weeks ? weeks + (weeks === 1 ? " week" : " weeks") + " remaining" : "Course complete";
  return (
    <Surface flow="columns">
      <Card>
        <CardHeader>
          <CardTitle>Designing for speech</CardTitle>
          <CardDescription>Four practical exercises for a recording app. Allow 30 minutes per lesson.</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" defaultValue={[lessons[0][0]]}>
            {lessons.map(([name, exercise]) => (
              <AccordionItem value={name} key={name}>
                <AccordionTrigger>{name}{done.includes(name) ? " · Done" : ""}</AccordionTrigger>
                <AccordionContent>
                  <Typography>{exercise}</Typography>
                  <Label><Checkbox checked={done.includes(name)} aria-label={"Complete " + name}
                    onCheckedChange={checked => complete(current => checked === true
                      ? [...current, name] : current.filter(item => item !== name))} />Mark complete</Label>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Study plan</CardTitle>
          <CardDescription>{done.length} of {lessons.length} lessons complete</CardDescription>
        </CardHeader>
        <CardContent>
          <Surface flow="stack">
            <Progress aria-label="Course progress" value={100 * done.length / lessons.length} />
            <Typography variant="label">Lessons per week</Typography>
            <NumberStepper label="Lessons per week" value={pace} min={1} max={lessons.length} onValueChange={setPace} />
            <Typography role="status">{estimate}</Typography>
            <CopyButton label="Copy study plan" size="small" text={() => [
              "Designing for speech", estimate, ...remaining.map(([name], i) => "Week " + (Math.floor(i / pace) + 1) + " · " + name),
            ].join("\n")} />
          </Surface>
        </CardContent>
      </Card>
    </Surface>
  );
}

const prompts = [
  ["Meetings", "Decision log", "List each decision with the speaker, the reason and a timestamp. Put unresolved questions in a separate list."],
  ["Research", "Interview themes", "Group observations by user need. For each theme, include one supporting quote and any evidence that contradicts it."],
  ["Writing", "Follow-up email", "Draft a short email for the attendees. Lead with the decision and close with owners, deadlines and open questions."],
  ["Meetings", "Action items", "Extract commitments by owner. Include the exact deadline where available and mark missing dates as unconfirmed."],
  ["Research", "Usability findings", "For each task, identify the first point of friction. Separate what the participant did from your explanation."],
  ["Writing", "Release notes", "Explain the change from the customer's perspective. Include a short example and identify any action they must take."],
] as const;

export function PromptLibrary() {
  const [query, search] = React.useState("");
  const [category, choose] = React.useState("All");
  const [saved, save] = React.useState<string[]>([]);
  const [onlySaved, filter] = React.useState(false);
  const results = prompts.filter(([group, title, body]) =>
    (category === "All" || group === category) && (!onlySaved || saved.includes(title)) &&
    [group, title, body].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Surface flow="section">
      <SearchField aria-label="Search prompts" placeholder="Search prompts" value={query} onValueChange={search} />
      <Surface flow="split">
        <ToggleButtonGroup type="single" aria-label="Prompt category" value={category} onValueChange={value => { if (value) choose(value); }}>
          {["All", ...new Set(prompts.map(([group]) => group))].map(group =>
            <ToggleButton key={group} value={group}>{group}</ToggleButton>)}
        </ToggleButtonGroup>
        <ToggleButton pressed={onlySaved} onPressedChange={filter}>Saved · {saved.length}</ToggleButton>
      </Surface>
      <Typography variant="caption" role="status">{results.length} {results.length === 1 ? "prompt" : "prompts"} · Saved for this preview</Typography>
      {!results.length ? <EmptyState title="No matching prompts" description="Try another search or include unsaved prompts."
        action={<Button variant="neutral" mode="outline" size="small" onClick={() => {
          search(""); choose("All"); filter(false);
        }}>Clear filters</Button>} /> :
        <Surface flow="columns">
          {results.map(([group, title, body]) => (
            <Card key={title}>
              <CardHeader>
                <Surface flow="row"><Badge variant="tint" status="neutral">{group}</Badge></Surface>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent><Typography>{body}</Typography></CardContent>
              <CardFooter>
                <ButtonGroup>
                  <CopyButton size="small" label="Copy" aria-label={"Copy " + title} text={body} />
                  <ToggleButton pressed={saved.includes(title)} aria-label={"Save " + title}
                    onPressedChange={checked => save(list => checked ? [...list, title] : list.filter(entry => entry !== title))}>
                    {saved.includes(title) ? "Saved" : "Save"}
                  </ToggleButton>
                </ButtonGroup>
              </CardFooter>
            </Card>
          ))}
        </Surface>}
    </Surface>
  );
}

const documents = [
  { group: "Product", value: "brief", label: "Launch brief", owner: "Maya Chen", body: "The next release adds speaker search. Review the behavior for unnamed speakers before the beta opens." },
  { group: "Product", value: "scope", label: "Beta scope", owner: "Alex Rivera", body: "Start with English and Chinese recordings. Keep the selected speaker when switching transcript languages." },
  { group: "Product", value: "release", label: "Release checklist", owner: "Sam Kim", body: "Check offline playback, review notification copy and verify the update path on an existing installation." },
  { group: "Design", value: "voice", label: "Voice and tone", owner: "Jo Li", body: "Use the speaker’s own words when quoting a meeting. Label generated summaries clearly and offer a route back to the recording." },
  { group: "Design", value: "states", label: "Empty states", owner: "Sam Kim", body: "Distinguish an empty library from a search with no results. Give each state a single next step." },
  { group: "Design", value: "review", label: "Review notes", owner: "Maya Chen", body: "Keep keyboard focus visible after a speaker is renamed. Check the full transcript in both reading directions." },
];

export function ShellNav() {
  const [group, change] = React.useState("Product");
  const [selection, select] = React.useState<Record<string, string>>({});
  const [notes, write] = React.useState<Record<string, string>>({});
  const [query, search] = React.useState("");
  const input = React.useId();
  const matches = documents.filter(item => item.group === group &&
    (item.label + " " + item.owner).toLowerCase().includes(query.trim().toLowerCase()));
  const doc = matches.find(item => item.value === selection[group]) ?? matches[0];
  return (
    <AppLayout header={
      <Navbar label="Workspaces" items={["Product", "Design"].map(label => ({ label, value: label }))}
        value={group} onValueChange={next => { change(next); search(""); }} />
    } sidebar={
      <Surface flow="stack">
        <SearchField aria-label="Find a document" placeholder="Find a document" value={query} onValueChange={search} />
        {doc && <Sidebar label="Documents" items={matches} value={doc.value}
          onValueChange={key => select(previous => ({ ...previous, [group]: key }))} />}
      </Surface>
    }>
      {doc ? <Card>
        <CardHeader>
          <CardTitle>{doc.label}</CardTitle>
          <CardDescription>{group} · {doc.owner}</CardDescription>
        </CardHeader>
        <CardContent>
          <Surface flow="stack">
            <Typography>{doc.body}</Typography>
            <Label htmlFor={input}>Review notes</Label>
            <Textarea id={input} key={doc.value} placeholder="Add notes for this document" value={notes[doc.value] ?? ""}
              onChange={event => write({ ...notes, [doc.value]: event.target.value })} />
            <CopyButton key={"copy-" + doc.value} size="small" label="Copy review" disabled={!notes[doc.value]?.trim()}
              text={() => [doc.label, notes[doc.value]].join("\n")} />
          </Surface>
        </CardContent>
      </Card> : <EmptyState title="No matching documents" description="Try another title or author."
        action={<Button variant="neutral" mode="outline" size="small" onClick={() => search("")}>Show all documents</Button>} />}
    </AppLayout>
  );
}

const stages = ["Planned", "In review", "Done"];
const initialTasks = [
  { id: "labels", title: "Review speaker labels", stage: stages[0] },
  { id: "playback", title: "Test offline playback", stage: stages[1] },
  { id: "copy", title: "Approve release notes", stage: stages[2] },
];

export function KanbanBoard() {
  const [title, edit] = React.useState("");
  const [history, setHistory] = React.useState([initialTasks]);
  const next = React.useRef(0);
  const tasks = history[history.length - 1];
  const done = tasks.filter(item => item.stage === stages[2]).length;
  function commit(updated: typeof initialTasks) {
    setHistory(list => [...list, updated]);
  }
  return (
    <Surface flow="section">
      <Form onValidSubmit={() => {
        if (!title.trim()) return;
        commit([...tasks, { id: "task-" + ++next.current, title: title.trim(), stage: stages[0] }]);
        edit("");
      }}>
        <TextField label="New task" placeholder="What needs to happen?" value={title}
          onChange={event => edit(event.target.value)} />
        <Surface flow="split">
          <ButtonGroup>
            <Button type="submit" size="small" disabled={!title.trim()}>Add task</Button>
            <Button type="button" size="small" variant="neutral" mode="outline" disabled={history.length === 1}
              onClick={() => setHistory(list => list.slice(0, -1))}>Undo</Button>
          </ButtonGroup>
          <Typography role="status" variant="muted">{done} of {tasks.length} done</Typography>
        </Surface>
      </Form>
      <Progress value={done / tasks.length * 100} aria-label="Board progress" />
      <Kanban stages={stages} tasks={tasks} onTasksChange={commit} label="Release board" />
    </Surface>
  );
}
