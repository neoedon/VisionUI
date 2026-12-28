"use client";

import * as React from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { NumberValue, TrendChip } from "@/components/ui/metrics";
import { Progress } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckboxGroup, RadioButtonGroup } from "@/components/ui/choice-group";
import { PromptInput, PromptSuggestion } from "@/components/ui/composer";
import { CopyButton } from "@/components/ui/copy-button";
import { InputOTP, TextField } from "@/components/ui/field-controls";
import { Form } from "@/components/ui/form";
import { Input, Textarea } from "@/components/ui/input";
import { FieldMessage, Label } from "@/components/ui/label";
import { ChatConversation, type Message } from "@/components/ui/messaging";
import { Surface, Typography } from "@/components/ui/surface";
import { Stepper } from "@/components/ui/tags";

import { CourseDetail, KanbanBoard, PromptLibrary, ShellNav } from "./workflow-templates";

function LoginCard() {
  const [step, move] = React.useState<"email" | "code" | "signed-in">("email");
  const [email, changeEmail] = React.useState("maya@example.com");
  const [code, enter] = React.useState("");
  const [failed, fail] = React.useState(false);
  function reset() {
    move("email");
    enter("");
    fail(false);
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in to your workspace</CardTitle>
        <CardDescription>Local demo. Use the sample email and code. No email will be sent.</CardDescription>
      </CardHeader>
      <CardContent>
        {step === "email" && (
          <Form key="email" onValidSubmit={() => move("code")}>
            <TextField type="email" label="Work email" required value={email} onChange={e => changeEmail(e.target.value)} />
            <Button type="submit">Continue</Button>
          </Form>
        )}
        {step === "code" && (
          <Form key="code" onValidSubmit={() => {
            if (code === "246810") move("signed-in");
            else fail(true);
          }}>
            <InputOTP label="Verification code" required value={code}
              description={"Demo code for " + email + " is 246810."}
              error={failed ? "That code doesn’t match. Try 246810." : undefined}
              onValueChange={next => { enter(next); fail(false); }} />
            <Button type="submit">Sign in</Button>
            <Button type="button" size="small" variant="neutral" mode="outline" onClick={reset}>Change email</Button>
          </Form>
        )}
        {step === "signed-in" && (
          <Surface flow="section">
            <Typography role="status">Signed in as {email} for this preview.</Typography>
            <Button variant="neutral" mode="outline" onClick={reset}>Sign out</Button>
          </Surface>
        )}
      </CardContent>
    </Card>
  );
}

function options(labels: string[]) {
  return labels.map(label => ({ label, value: label }));
}

const topics = options(["Product demo", "Support", "Partnership"]);
const emptyContact = { name: "", email: "", topic: topics[0].value, message: "" };

function ContactForm() {
  const [draft, edit] = React.useState(emptyContact);
  const [review, show] = React.useState(false);
  const [error, warn] = React.useState(false);
  const id = React.useId();
  const message = React.useRef<HTMLTextAreaElement>(null);
  const summary = [draft.topic, draft.name.trim() + " · " + draft.email, draft.message.trim()].join("\n\n");
  return (
    <Card>
      <CardHeader>
        <CardTitle>{review ? "Review your message" : "Contact the team"}</CardTitle>
        <CardDescription>Prepare a message to copy. This preview keeps your draft in memory.</CardDescription>
      </CardHeader>
      <CardContent>
        {review ? (
          <Surface flow="section">
            <Typography variant="heading">{draft.topic}</Typography>
            <Typography>{draft.name} · {draft.email}</Typography>
            {draft.message.trim().split("\n").map((line, index) => <Typography key={index}>{line}</Typography>)}
            <Surface flow="row">
              <CopyButton label="Copy message" text={() => summary} size="small" />
              <Button size="small" variant="neutral" mode="outline" onClick={() => show(false)}>Edit message</Button>
              <Button size="small" variant="neutral" mode="ghost"
                onClick={() => { edit(emptyContact); show(false); }}>Start over</Button>
            </Surface>
          </Surface>
        ) : (
          <Form onValidSubmit={() => {
            if (draft.message.trim()) show(true);
            else { warn(true); message.current?.focus(); }
          }}>
            <TextField label="Your name" value={draft.name} required validate={value => value.trim() ? undefined : "Enter your name."}
              onChange={e => edit({ ...draft, name: e.target.value })} />
            <TextField label="Work email" type="email" value={draft.email} required
              onChange={e => edit({ ...draft, email: e.target.value })} />
            <RadioButtonGroup label="Topic" options={topics} value={draft.topic}
              onValueChange={topic => edit({ ...draft, topic })} />
            <Surface flow="field">
              <Label htmlFor={id}>Message</Label>
              <Textarea id={id} ref={message} value={draft.message} aria-invalid={error} aria-required
                aria-describedby={error ? id + "-error" : undefined}
                onChange={e => { edit({ ...draft, message: e.target.value }); warn(false); }} />
              {error && <FieldMessage id={id + "-error"} role="alert" hasError>Enter a message before reviewing.</FieldMessage>}
            </Surface>
            <Button type="submit">Review message</Button>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}

const teams = options(["Design", "Product", "Research"]);
const tools = options(["Recordings", "Transcripts", "Meeting notes"]);
const setupSteps = ["Workspace", "Tools", "Review"];

function FormWizard() {
  const [step, move] = React.useState(0);
  const [name, rename] = React.useState("");
  const [team, select] = React.useState(teams[0].value);
  const [features, choose] = React.useState<string[]>([]);
  const complete = step === setupSteps.length;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Set up your workspace</CardTitle>
        <CardDescription>Choose your tools and review the setup before creating a local preview.</CardDescription>
      </CardHeader>
      <CardContent>
        <Surface flow="section">
          {!complete && <Stepper label="Setup" steps={setupSteps} value={step} displayOnly />}
          {complete ? (
            <Surface flow="field">
              <Typography role="status">{name.trim()} is ready for {team}. Enabled tools include {features.join(", ")}.</Typography>
              <Button size="small" mode="outline" variant="neutral"
                onClick={() => { move(0); rename(""); select(teams[0].value); choose([]); }}>Start over</Button>
            </Surface>
          ) : (
            <Form key={step} onValidSubmit={() => move(step + 1)}>
              {step === 0 && <>
                <TextField label="Workspace name" value={name} required
                  onChange={e => rename(e.target.value)} validate={v => v.trim() ? undefined : "Give your workspace a name."} />
                <RadioButtonGroup label="Team" options={teams} value={team} onValueChange={select} />
              </>}
              {step === 1 && <CheckboxGroup label="Choose at least one tool" options={tools} value={features}
                onValueChange={choose} min={1} />}
              {step === 2 && <Surface flow="field">
                <Typography variant="heading">{name.trim()}</Typography>
                <Typography>Team · {team}</Typography>
                <Typography>Tools · {features.join(", ")}</Typography>
              </Surface>}
              <Surface flow="row">
                {step > 0 && <Button type="button" size="small" variant="neutral" mode="outline"
                  onClick={() => move(step - 1)}>Back</Button>}
                <Button type="submit" size="small">{step === 2 ? "Create workspace" : "Continue"}</Button>
              </Surface>
            </Form>
          )}
        </Surface>
      </CardContent>
    </Card>
  );
}

const suggestions = ["Summarize the meeting", "List action items", "Draft a follow-up"];
function ChatLanding() {
  const [text, edit] = React.useState("");
  const [messages, update] = React.useState<(Message & { id: string })[]>([]);
  const input = React.useRef<HTMLTextAreaElement>(null);
  return (
    <Surface flow="group">
      {messages.length ? (
        <ChatConversation label="Meeting assistant" messages={messages} jumpToLatest />
      ) : (
        <Surface flow="summary">
          <Typography variant="display" as="h3">How can I help with your meeting?</Typography>
          <Typography variant="muted">Design review · Friday, 10 am</Typography>
        </Surface>
      )}
      <Surface flow="section">
        <PromptInput value={text} onValueChange={edit} inputRef={input} label="Ask about the review"
          attachments={false} placeholder="Ask about the review…" onSend={({ text }) => {
            const answer = /action|task|owner/i.test(text)
              ? "Maya will update the transcript by Tuesday. Sam will check the mobile layout on Wednesday."
              : /follow|email|mail/i.test(text)
                ? "Thanks for joining the review. We agreed to keep the recording controls visible during playback. Please send feedback by Wednesday."
                : "The team chose a persistent playback bar. Maya will revise the transcript and Sam will review the mobile layout.";
            update(previous => [...previous, { id: String(previous.length), author: "You", text, outgoing: true },
              { id: String(previous.length + 1), author: "Assistant", text: answer }]);
          }} />
        <Surface flow="row">
          {suggestions.map(prompt => <PromptSuggestion key={prompt} text={prompt}
            onSelect={value => { edit(value); input.current?.focus(); }} />)}
        </Surface>
        <Surface flow="split">
          <FieldMessage>Sample meeting and replies. Messages stay in this preview.</FieldMessage>
          {!!messages.length && <Button size="small" variant="neutral" mode="outline"
            onClick={() => { update([]); edit(""); input.current?.focus(); }}>New chat</Button>}
        </Surface>
      </Surface>
    </Surface>
  );
}

export function TemplateExample({ name }: { name: string }) {
  switch (name) {
    case "AI chat landing": return <ChatLanding />;
    case "Login card": return <LoginCard />;
    case "Contact form": return <ContactForm />;
    case "Form wizard": return <FormWizard />;
    case "Kanban board": return <KanbanBoard />;
    case "Course detail": return <CourseDetail />;
    case "Prompt library": return <PromptLibrary />;
    case "Shell nav": return <ShellNav />;
    default: throw Error("Unknown template " + name);
  }
}

// A small, non-interactive excerpt keeps the gallery light and responds to theme changes.
export function TemplateSample({ name }: { name: string }) {
  if (name === "Kanban board" || name === "Course detail") {
    const course = name === "Course detail";
    return (
      <Surface tone="subtle">
        <Typography variant="label">{course ? "Designing for speech" : "Release board"}</Typography>
        <Progress aria-label={name + " progress"} value={course ? 50 : 33} />
        <Typography variant="caption">{course ? "2 of 4 lessons · 1 week left" : "1 planned · 1 in review · 1 done"}</Typography>
      </Surface>
    );
  }
  const reports: Record<string, [string, number, number, number]> = {
    Dashboard: ["Active users", 1842, 12, 78],
    Finances: ["Expenses", 3240, -8, 62],
    "Crypto wallet": ["Portfolio", 8640, 6, 48],
    Fitness: ["Steps", 7420, 18, 74],
  };
  const metric = reports[name];
  if (metric) return (
    <Surface tone="subtle">
      <Typography variant="caption">{metric[0]}</Typography>
      <Surface flow="split">
        <Typography as="span" variant="metric"><NumberValue value={metric[1]} /></Typography>
        <TrendChip change={metric[2]} />
      </Surface>
      <Progress value={metric[3]} aria-label={metric[0] + " goal"} />
    </Surface>
  );
  if (name === "Form wizard") return (
    <Surface tone="subtle">
      <Typography variant="label">Set up your workspace</Typography>
      <Progress value={66} aria-label="Setup progress" />
      <Stepper label="Setup steps" steps={setupSteps} value={1} displayOnly />
    </Surface>
  );
  if (name === "Login card" || name === "Contact form" || name === "AI chat landing") return (
    <Surface tone="subtle">
      <Typography variant="label">{name === "AI chat landing" ? "How can I help?" : name === "Login card" ? "Welcome back" : "Get in touch"}</Typography>
      <Input size="small" aria-label="Sample entry" readOnly tabIndex={-1}
        value={name === "AI chat landing" ? "Summarize the meeting" : "maya@example.com"} />
      <Typography variant="caption">{name === "AI chat landing" ? "Design review · Friday" : name === "Login card" ? "Email verification" : "Product demo"}</Typography>
    </Surface>
  );
  const excerpts: Record<string, [string, string, string, string]> = {
    "Prompt library": ["AI", "Decision log", "Meetings", "Capture each decision, speaker and timestamp."],
    "Shell nav": ["MC", "Launch brief", "Product", "Review speaker search before the beta."],
    "Customer support": ["AR", "Alex Rivera", "Open", "My recording hasn’t synced."],
    "Recording workspace": ["MR", "Meeting review", "18 min", "Transcript · English and Chinese"],
    Email: ["MC", "Maya Chen", "Inbox", "Revised launch schedule"],
    Schedule: ["DR", "Design review", "10 am", "Friday · Studio A"],
    Chat: ["AI", "Assistant", "Brief", "Here are the next steps."],
    Profile: ["SK", "Sam Kim", "Public", "Product design"],
    Notifications: ["AR", "Alex Rivera", "Mention", "Can you review this change?"],
    CRM: ["MC", "Maya Chen", "Active", "Studio · Product design"],
  };
  const [initials, title, status, message] = excerpts[name];
  return (
    <Surface tone="subtle">
      <Surface flow="split">
        <Surface flow="inline">
          <Avatar>{initials}</Avatar>
          <Typography variant="label">{title}</Typography>
        </Surface>
        <Badge status="neutral" variant="tint">{status}</Badge>
      </Surface>
      <Typography variant="muted">{message}</Typography>
    </Surface>
  );
}
