"use client";

import * as React from "react";
import { ArrowUpRightIcon, BellIcon, CreditCardIcon, EllipsisVerticalIcon, UsersIcon } from "lucide-react";
import { SocialAuthButton } from "@/components/ui/touch";
import { Table } from "@/components/ui/table";
import { Dropdown } from "@/components/ui/action-menu";
import { Description } from "@/components/ui/form";
import { Surface, Typography } from "@/components/ui/surface";
import { Contacts } from "./data-workspace";
import { Avatar } from "@/components/ui/avatar";
import { Badge, StatusBadge, type Status } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardDivider, CardFooter, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { FieldMessage, Label } from "@/components/ui/label";
import { Divider } from "@/components/ui/misc";
import { Switch } from "@/components/ui/switch";
import { AccessRequest } from "./access-request";
import { Scheduling } from "./scheduling";
import { PatternGallery } from "./pattern-gallery";
import type { View } from "./navigation";
import { DocSection } from "./section";
import { BrandAvatar } from "./brand-image";
import { useTheme } from "./theme-provider";

const members: {
  name: string;
  email: string;
  role: string;
  status: Status;
  label: string;
  color: "blue" | "purple" | "orange" | "green";
}[] = [
  { name: "Ava Laurent", email: "ava@example.com", role: "Owner", status: "success", label: "Active", color: "blue" },
  { name: "Milo Kovac", email: "milo@example.com", role: "Admin", status: "success", label: "Active", color: "purple" },
  { name: "Jun Sato", email: "jun@example.com", role: "Editor", status: "caution", label: "Invited", color: "orange" },
  {
    name: "Rae Wilson",
    email: "rae@example.com",
    role: "Viewer",
    status: "neutral",
    label: "Inactive",
    color: "green",
  },
];

function TeamTable() {
  const [team, set] = React.useState(members);
  return (
    <Table
      label="Team members"
      rows={team}
      rowKey={(m) => m.email}
      columns={[
        {
          key: "name",
          header: "Member",
          sortValue: (m) => m.name,
          cell: (m) => (
            <Description>
              <Avatar size="32" color={m.color}>
                {m.name
                  .split(" ")
                  .map((x) => x[0])
                  .join("")}
              </Avatar>
              {m.name} · {m.email}
            </Description>
          ),
        },
        { key: "role", header: "Role", cell: (m) => m.role },
        { key: "status", header: "Status", cell: (m) => <StatusBadge status={m.status}>{m.label}</StatusBadge> },
        {
          key: "actions",
          header: "Actions",
          cell: (m) => (
            <Dropdown
              label={"Change role for " + m.name}
              items={["Admin", "Editor", "Viewer"].map((role) => ({
                value: role,
                label: role,
                disabled: role === m.role,
              }))}
              disabled={m.role === "Owner"}
              onAction={(role) => set(team.map((user) => (user.email === m.email ? { ...user, role } : user)))}
            >
              <Button variant="neutral" mode="ghost" size="xxsmall" iconOnly>
                <EllipsisVerticalIcon />
              </Button>
            </Dropdown>
          ),
        },
      ]}
    />
  );
}

export function Patterns({ view }: { view: View }) {
  const { brandName } = useTheme();
  const notifications = React.useId();
  const [provider, select] = React.useState("");
  return (
    <DocSection id="patterns" title={view.item} view={view}>
      <Surface flow="group">
        <Surface flow="workspace">
          <Card>
            <CardContent>
              <Surface flow="group">
                <Surface flow="summary">
                  <BrandAvatar />
                  <Typography variant="title" as="h3">
                    Welcome back
                  </Typography>
                  <CardDescription>Sign in to continue to {brandName}.</CardDescription>
                </Surface>
                <Surface flow="section">
                  <SocialAuthButton provider="Google" onSignIn={select} />
                  {provider && <Description role="status">{provider} selected · Sign-in preview only</Description>}
                  <Divider label="or" />
                  <Surface flow="field">
                    <Label htmlFor="p-email">Email</Label>
                    <Input id="p-email" placeholder="you@company.com" />
                  </Surface>
                  <Surface flow="field">
                    <Label htmlFor="p-pass">Password</Label>
                    <Input id="p-pass" type="password" placeholder="••••••••" />
                  </Surface>
                  <Surface flow="split">
                    <Surface flow="inline">
                      <Checkbox id="p-keep" defaultChecked />
                      <Label htmlFor="p-keep">Keep me signed in</Label>
                    </Surface>
                    <Button variant="link" size="small">
                      Forgot?
                    </Button>
                  </Surface>
                  <Button>Sign in</Button>
                </Surface>
              </Surface>
            </CardContent>
          </Card>

          <Surface flow="group">
            <Surface flow="metrics">
              {[
                { label: "Revenue", value: "$48,290", delta: "+12.4%", up: true },
                { label: "Active users", value: "2,814", delta: "+3.1%", up: true },
                { label: "Churn", value: "1.8%", delta: "−0.4%", up: false },
              ].map((s) => (
                <Card key={s.label}>
                  <CardContent>
                    <Surface flow="stack">
                      <Surface flow="split">
                        <Typography variant="overline" as="span">
                          {s.label}
                        </Typography>
                        <Typography variant="note" as="span">
                          <ArrowUpRightIcon />
                        </Typography>
                      </Surface>
                      <Surface flow="field">
                        <Typography variant="metric" as="span">
                          {s.value}
                        </Typography>
                        <Badge status={s.up ? "success" : "danger"} size="small">
                          {s.delta}
                        </Badge>
                      </Surface>
                    </Surface>
                  </CardContent>
                </Card>
              ))}
            </Surface>

            <Card>
              <CardHeader
                icon={<UsersIcon />}
                title="Team members"
                description="Manage who has access to this workspace."
                action={<Button size="xsmall">Invite</Button>}
              />
              <CardDivider />
              <TeamTable />
            </Card>

            <Card>
              <CardHeader icon={<BellIcon />} title="Notifications" description="Choose what you hear about." />
              <CardDivider />
              <CardContent>
                <Surface flow="section">
                  {[
                    { t: "Product updates", d: "News about features and improvements.", on: true },
                    { t: "Billing", d: "Invoices and payment reminders.", on: true },
                    { t: "Mentions", d: "When someone @mentions you.", on: false },
                  ].map((n) => (
                    <Surface key={n.t} flow="setting">
                      <Surface flow="detail">
                        <Label htmlFor={notifications + n.t.replaceAll(" ", "-")}>{n.t}</Label>
                        <FieldMessage>{n.d}</FieldMessage>
                      </Surface>
                      <Switch id={notifications + n.t.replaceAll(" ", "-")} defaultChecked={n.on} aria-label={n.t} />
                    </Surface>
                  ))}
                </Surface>
              </CardContent>
              <CardDivider />
              <CardFooter>
                <Surface flow="split">
                  <Typography variant="note" as="span">
                    <CreditCardIcon /> Pro plan · renews May 2
                  </Typography>
                  <Surface flow="row">
                    <Button variant="neutral" mode="outline" size="small">
                      Cancel
                    </Button>
                    <Button size="small">Save changes</Button>
                  </Surface>
                </Surface>
              </CardFooter>
            </Card>
          </Surface>
        </Surface>
        {view.item === "All patterns" && (
          <>
            <PatternGallery />
            <Scheduling />
            <AccessRequest />
            <Contacts />
          </>
        )}
      </Surface>
    </DocSection>
  );
}
