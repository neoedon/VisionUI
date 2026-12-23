"use client";

import * as React from "react";
import { Bell, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardDivider, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Typography } from "@/components/ui/surface";
import { Switch } from "@/components/ui/switch";

// The two page plans are checked with pnpm check:ai. Only the reviewed component tree renders.
export function ProfileSample() {
  const directoryId = React.useId();
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Public profile</CardTitle>
          <CardDescription>Choose how teammates see you in the workspace.</CardDescription>
        </CardHeader>
        <CardContent><Label>Display name</Label><Input /></CardContent>
        <CardContent><Label>About you</Label><Textarea /></CardContent>
        <CardDivider />
        <CardFooter>
          <Button variant="primary">Save changes</Button>
          <Button variant="neutral" mode="ghost">Cancel</Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Discoverability</CardTitle>
          <CardDescription>Let other teams find your profile.</CardDescription>
        </CardHeader>
        <CardFooter><Switch id={directoryId} /><Label htmlFor={directoryId}>Show in directory</Label></CardFooter>
      </Card>
    </>
  );
}

const activity = [
  "Maya mentioned you in Design review.",
  "Sam replied to your comment.",
  "Alex joined your workspace.",
  "Your weekly digest is ready.",
];

export function NotificationsSample() {
  const id = React.useId();
  const [received, add] = React.useState(2);
  const [read, markRead] = React.useState(0);
  const unread = received - read;
  return (
    <>
      <Card>
        <CardHeader
          title="Activity"
          description="Add a sample notification, then open the bell to read it."
          action={
            <Popover>
              <Badge count={unread} ring status="primary" variant="solid">
                <PopoverTrigger asChild>
                  <Button type="button" iconOnly variant="neutral" mode="outline" aria-label={`Notifications, ${unread} unread`}>
                    <Bell />
                  </Button>
                </PopoverTrigger>
              </Badge>
              <PopoverContent align="end" aria-label="Notifications">
                <Typography variant="label">
                  {unread > activity.length ? `Latest ${activity.length} of ${unread} unread` : unread ? `${unread} unread` : "All caught up"}
                </Typography>
                {Array.from({ length: Math.min(unread, activity.length) }, (_, index) => {
                  const item = received - index - 1;
                  return <Typography key={item}>{activity[item % activity.length]}</Typography>;
                })}
                <PopoverClose asChild>
                  <Button type="button" size="small" variant="neutral" mode="outline" onClick={() => markRead(received)}>
                    {unread ? "Mark all as read" : "Close"}
                  </Button>
                </PopoverClose>
              </PopoverContent>
            </Popover>
          }
        />
        <CardFooter>
          <Button type="button" variant="neutral" mode="outline" size="small" onClick={() => add((n) => n + 1)}>
            <Plus /> Add notification
          </Button>
        </CardFooter>
        <CardDivider />
        <CardFooter><Switch id={id + "-mentions"} /><Label htmlFor={id + "-mentions"}>Mentions and replies</Label></CardFooter>
        <CardDivider />
        <CardFooter><Switch id={id + "-members"} /><Label htmlFor={id + "-members"}>New team members</Label></CardFooter>
        <CardDivider />
        <CardFooter><Switch id={id + "-digest"} /><Label htmlFor={id + "-digest"}>Weekly digest</Label><Badge status="primary" variant="tint">New</Badge></CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Delivery</CardTitle>
          <CardDescription>Send updates to these channels.</CardDescription>
        </CardHeader>
        <CardFooter><Checkbox id={id + "-email"} /><Label htmlFor={id + "-email"}>Email</Label></CardFooter>
        <CardFooter><Checkbox id={id + "-push"} /><Label htmlFor={id + "-push"}>Push notifications</Label></CardFooter>
      </Card>
    </>
  );
}
