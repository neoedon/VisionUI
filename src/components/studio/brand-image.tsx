"use client";

import * as React from "react";
import Image from "next/image";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useTheme } from "./theme-provider";

export function BrandAvatar() {
  const { mark, brandName } = useTheme();
  return <Avatar src={mark} alt={brandName} className="rounded-lg [&>img]:object-contain">{Array.from(brandName)[0]}</Avatar>;
}

// Round the actual image, including wide and tall marks, inside its square slot.
export function BrandImage({ src, alt, compact = false }: { src: string; alt: string; compact?: boolean }) {
  const [portrait, setPortrait] = React.useState(false);
  return (
    <Image src={src} alt={alt} fill unoptimized
      onLoad={({ currentTarget }) => setPortrait(currentTarget.naturalHeight > currentTarget.naturalWidth)}
      className={cn("m-auto max-h-full max-w-full object-contain", portrait ? "w-auto!" : "h-auto!",
        compact ? "rounded-sm" : "rounded-2xl")} />
  );
}
