"use client";

import * as React from "react";
import { Toggle, ToggleGroup, Toolbar as Tools } from "radix-ui";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { useComponentClass } from "./component-defaults";

type GroupProps = React.ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" };

function ButtonGroup({ className, orientation = "horizontal", ...props }: GroupProps) {
  const defaults = useComponentClass("Button group");
  return (
    <div
      role="group"
      data-slot="button-group"
      className={cn(
        "flex min-w-0 flex-wrap gap-(--ds-space-2)",
        orientation === "vertical" && "flex-col",
        className,
        defaults,
      )}
      {...props}
    />
  );
}

const inGroup = React.createContext(false);

type ToggleProps = Omit<React.ComponentProps<typeof Toggle.Root>, "asChild" | "value"> & {
  value?: string;
  size?: React.ComponentProps<typeof Button>["size"];
  iconOnly?: boolean;
  tooltip?: string;
};

function ToggleButton({
  size = "small",
  iconOnly,
  tooltip,
  value,
  children,
  className,
  pressed,
  defaultPressed,
  onPressedChange,
  ...props
}: ToggleProps) {
  const defaults = useComponentClass("Toggle button");
  const grouped = React.useContext(inGroup);
  const action = (
    <Button
      type="button"
      variant="neutral"
      mode="ghost"
      iconOnly={iconOnly}
      tooltip={tooltip}
      size={size}
      data-slot="toggle-button"
      className={cn("data-[state=on]:bg-selected data-[state=on]:text-fg", className, defaults)}
    >
      {children}
    </Button>
  );
  return grouped && value !== undefined ? (
    <ToggleGroup.Item value={value} asChild {...props}>
      {action}
    </ToggleGroup.Item>
  ) : (
    <Toggle.Root pressed={pressed} defaultPressed={defaultPressed} onPressedChange={onPressedChange} asChild {...props}>
      {action}
    </Toggle.Root>
  );
}

function ToggleButtonGroup({ className, children, ...props }: React.ComponentProps<typeof ToggleGroup.Root>) {
  const defaults = useComponentClass("Toggle button group");
  return (
    <ToggleGroup.Root
      data-slot="toggle-button-group"
      className={cn(
        "flex min-w-0 flex-wrap gap-(--ds-space-1) data-[orientation=vertical]:flex-col",
        className,
        defaults,
      )}
      {...props}
    >
      <inGroup.Provider value>{children}</inGroup.Provider>
    </ToggleGroup.Root>
  );
}

function Toolbar({ children, className, ...props }: React.ComponentProps<typeof Tools.Root>) {
  const defaults = useComponentClass("Toolbar");
  return (
    <Tools.Root
      data-slot="toolbar"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-(--ds-space-1) rounded-lg bg-subtle p-(--ds-space-1) data-[orientation=vertical]:flex-col",
        className,
        defaults,
      )}
      {...props}
    >
      {React.Children.map(children, (child) =>
        React.isValidElement<{ disabled?: boolean }>(child) ? (
          <Tools.Button disabled={child.props.disabled} asChild>
            {child}
          </Tools.Button>
        ) : (
          child
        ),
      )}
    </Tools.Root>
  );
}

export { ButtonGroup, ToggleButton, ToggleButtonGroup, Toolbar };
