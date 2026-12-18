"use client";

import * as React from "react";
import { ArrowUpRight, Bell, Mail, Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export function LivePreview() {
  const [enabled, setEnabled] = React.useState(true);
  const [address, setAddress] = React.useState("studio@example.com");
  return (
    <div className="space-y-3">
      <Card data-preview="" className="space-y-4 p-5 font-sans text-fg">
        <div className="flex items-center gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-subtle text-fg"><Bell className="size-5" /></div>
          <h3 className="min-w-0 flex-1 text-ui-md wrap-break-word">Weekly digest</h3>
          <Switch checked={enabled} onCheckedChange={setEnabled} aria-label="Weekly digest" />
        </div>
        <Input leading={<Mail />} value={address} onChange={(e) => setAddress(e.target.value)} aria-label="Preview email" disabled={!enabled} />
        <Dialog>
          <DialogTrigger asChild>
            <Button className="w-full"><ArrowUpRight /> Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader icon={enabled ? <Check /> : <Plus />} title="Weekly digest"
              description={enabled ? `Preview for ${address || "your email"}. No email will be sent.` : "Notifications are turned off in this preview."} />
            <DialogFooter><DialogClose asChild><Button>Done</Button></DialogClose></DialogFooter>
          </DialogContent>
        </Dialog>
      </Card>
    </div>
  );
}
