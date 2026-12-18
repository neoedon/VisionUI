import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardDivider, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

// The two page plans are checked with pnpm check:ai. Only the reviewed component tree renders.
export function ProfileSample() {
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
        <CardFooter><Switch /><Label>Show in directory</Label></CardFooter>
      </Card>
    </>
  );
}

export function NotificationsSample() {
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Activity</CardTitle>
          <CardDescription>Choose when you want to hear from your team.</CardDescription>
        </CardHeader>
        <CardFooter><Switch /><Label>Mentions and replies</Label></CardFooter>
        <CardDivider />
        <CardFooter><Switch /><Label>New team members</Label></CardFooter>
        <CardDivider />
        <CardFooter><Switch /><Label>Weekly digest</Label><Badge status="primary" variant="tint">New</Badge></CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Delivery</CardTitle>
          <CardDescription>Send updates to these channels.</CardDescription>
        </CardHeader>
        <CardFooter><Checkbox /><Label>Email</Label></CardFooter>
        <CardFooter><Checkbox /><Label>Push notifications</Label></CardFooter>
      </Card>
    </>
  );
}
