"use client";

import type { ReactNode } from "react";
import { ToggleButton, ToggleButtonGroup } from "@/components/ui/button-group";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/navigation";
import { Surface } from "@/components/ui/surface";

export function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <Surface flow="stack">{children}</Surface>
      </CardContent>
    </Card>
  );
}

export function Filter({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: readonly string[];
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <Surface flow="row">
      <ToggleButtonGroup
        type="single"
        aria-label={label}
        value={value}
        onValueChange={(next) => next && onChange(next)}
      >
        {values.map((item) => (
          <ToggleButton key={item} value={item}>
            {item}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Surface>
  );
}

export function Download({ file, content, children }: { file: string; content: string; children: string }) {
  const mime = file.endsWith(".csv") ? "text/csv" : "text/plain";
  return (
    <LinkButton href={"data:" + mime + ";charset=utf-8," + encodeURIComponent(content)} download={file}>
      {children}
    </LinkButton>
  );
}

export const options = (values: readonly string[]) => values.map((value) => ({ label: value, value }));
export const formatNumber = (value: number) => value.toLocaleString("en-US");
export const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD" });
