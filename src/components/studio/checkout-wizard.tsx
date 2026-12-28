"use client";

import * as React from "react";
import { Headphones, NotebookPen, PackageCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioButtonGroup } from "@/components/ui/choice-group";
import { TextField } from "@/components/ui/field-controls";
import { Form } from "@/components/ui/form";
import { FieldMessage } from "@/components/ui/label";
import { LinkButton } from "@/components/ui/navigation";
import { NumberStepper } from "@/components/ui/number-field";
import { Separator } from "@/components/ui/separator";
import { Surface, Typography } from "@/components/ui/surface";
import { Stepper } from "@/components/ui/tags";

const goods = [
  { name: "Monitor headphones", detail: "MH–02 · Graphite · Wired over-ear", cents: 12800 },
  { name: "Field notebook", detail: "FN–01 · Moss · Dot grid, set of two", cents: 1800 },
];
const steps = ["Bag", "Delivery", "Payment", "Review"];
const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
const emptyAddress = { name: "", email: "", street: "", city: "", state: "", zip: "" };
const receiptKey = "visionui.field-supply.receipt.v1";
const payments = [
  { label: "Demo card · 4242", value: "card", description: "Simulate an approved card payment." },
  {
    label: "Purchase order",
    value: "invoice",
    description: "Include your organization’s purchase order reference.",
  },
];
type Receipt = { id: string; date: string; lines: string[]; total: number };
function receiptText(r: Receipt) {
  return ["FIELD SUPPLY", r.id, r.date, ...r.lines, "Total USD " + money(r.total)].join("\n");
}
function Cost({ label, value }: { label: string; value: string }) {
  return (
    <Surface flow="split">
      <Typography>{label}</Typography>
      <Typography variant="value">{value}</Typography>
    </Surface>
  );
}

export function CheckoutWizard() {
  const [step, move] = React.useState(0);
  const [qty, setQty] = React.useState([1, 1]);
  const [address, edit] = React.useState(emptyAddress);
  const [shipping, ship] = React.useState("ground");
  const [payment, pay] = React.useState("card");
  const [reference, setRef] = React.useState("");
  const [promo, typePromo] = React.useState("");
  const [discount, apply] = React.useState(false);
  const [notice, report] = React.useState("");
  const [receipt, finish] = React.useState<Receipt>();
  const submitted = React.useRef(false);
  const subtotal = goods.reduce((n, g, i) => n + g.cents * qty[i], 0);
  const savings = discount ? Math.round(subtotal / 10) : 0;
  const remote = ["AK", "HI"].includes(address.state.toUpperCase().trim());
  const method = remote ? "ground" : shipping;
  const postage = !subtotal
    ? 0
    : method === "express"
      ? 1800
      : remote
        ? 1200
        : subtotal - savings >= 10000
          ? 0
          : 600;
  const total = subtotal - savings + postage;
  const items = qty.reduce((a, b) => a + b, 0);
  const recipient = [
    address.name,
    address.street,
    address.city + ", " + address.state.toUpperCase() + " " + address.zip,
    address.email,
  ];
  function place() {
    if (submitted.current) return;
    submitted.current = true;
    const r: Receipt = {
      id: "FS-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      date: new Date().toISOString().slice(0, 10),
      total,
      lines: [
        ...goods.flatMap((g, i) => (qty[i] ? [qty[i] + " × " + g.name + "   " + money(g.cents * qty[i])] : [])),
        "Subtotal " + money(subtotal),
        "Discount " + money(savings),
        "Delivery (" + method + ") " + money(postage),
        ...recipient,
        payment === "card" ? "Demo card ending in 4242" : "Purchase order " + reference,
      ],
    };
    finish(r);
    try {
      localStorage.setItem(receiptKey, JSON.stringify(r));
      report("Receipt saved on this device.");
    } catch {
      report("Device storage is unavailable. Download your receipt to keep a copy.");
    }
  }
  function reopen() {
    try {
      const r = JSON.parse(localStorage.getItem(receiptKey) ?? "null");
      if (
        r &&
        typeof r.id === "string" &&
        typeof r.date === "string" &&
        Array.isArray(r.lines) &&
        r.lines.every((line: unknown) => typeof line === "string") &&
        Number.isSafeInteger(r.total)
      ) {
        finish(r);
        report("Opened the last local receipt.");
      } else report("No receipt saved on this device yet.");
    } catch {
      report("The local receipt could not be opened.");
    }
  }
  if (receipt)
    return (
      <Surface flow="section">
        <Surface flow="field">
          <Typography variant="label">Field Supply / Order receipt</Typography>
          <Typography variant="display" as="h3">
            Order recorded
          </Typography>
          <Typography>
            {receipt.id} · {receipt.date}
          </Typography>
        </Surface>
        <Card>
          <CardHeader>
            <CardTitle>Receipt</CardTitle>
            <CardDescription>Local checkout · no charge or shipment</CardDescription>
          </CardHeader>
          <CardContent>
            <Surface flow="stack">
              {receipt.lines.map((line, i) => (
                <Typography key={i}>{line}</Typography>
              ))}
              <Separator />
              <Cost label="Order total" value={money(receipt.total)} />
            </Surface>
          </CardContent>
        </Card>
        <Surface flow="row">
          <LinkButton
            download={receipt.id + ".txt"}
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(receiptText(receipt))}
          >
            Download receipt
          </LinkButton>
          <Button
            variant="neutral"
            mode="outline"
            onClick={() => {
              finish(undefined);
              submitted.current = false;
              move(0);
              setQty([1, 1]);
              edit(emptyAddress);
              ship("ground");
              pay("card");
              setRef("");
              typePromo("");
              apply(false);
              report("");
            }}
          >
            Start a new order
          </Button>
        </Surface>
        <FieldMessage role="status">{notice}</FieldMessage>
      </Surface>
    );
  const shippingOptions = [
    {
      value: "ground",
      label: "Standard delivery",
      description: remote
        ? "5–9 business days · $12.00"
        : "3–5 business days · free on orders of $100 after discounts",
    },
    ...(remote
      ? []
      : [{ value: "express", label: "Express delivery", description: "1–2 business days · $18.00" }]),
  ];
  return (
    <Surface flow="group">
      <Surface flow="split">
        <Surface flow="field">
          <Typography variant="label">Field Supply</Typography>
          <Typography variant="display" as="h3">
            Checkout
          </Typography>
        </Surface>
        <Button size="small" variant="neutral" mode="outline" onClick={reopen}>
          Open last receipt
        </Button>
      </Surface>
      <Stepper label="Checkout steps" steps={steps} value={step} displayOnly />
      <Surface flow="columns">
        <Card>
          <CardHeader>
            <CardTitle>
              {["Shopping bag", "Delivery details", "Payment method", "Review your order"][step]}
            </CardTitle>
            <CardDescription>
              {
                [
                  "Field equipment and printed goods.",
                  "Enter a US shipping address to see delivery options.",
                  "Use a sample payment method. No payment details are collected.",
                  "Check delivery and payment before recording your order locally.",
                ][step]
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form
              key={step}
              onValidSubmit={() => {
                report("");
                if (step === 3) place();
                else move(step + 1);
              }}
            >
              {step === 0 &&
                goods.map((g, i) => (
                  <Surface key={g.name} flow="section">
                    <Surface tone="subtle">
                      <Surface flow="split">
                        {i === 0 ? <Headphones aria-hidden /> : <NotebookPen aria-hidden />}
                        <Typography variant="value">{money(g.cents)}</Typography>
                      </Surface>
                      <Typography variant="heading">{g.name}</Typography>
                      <Typography variant="muted">{g.detail}</Typography>
                    </Surface>
                    <NumberStepper
                      label={g.name + " quantity"}
                      value={qty[i]}
                      min={0}
                      max={9}
                      onValueChange={(v) => setQty((q) => q.map((n, k) => (i === k ? v : n)))}
                    />
                  </Surface>
                ))}
              {step === 1 && (
                <>
                  <TextField
                    label="Full name"
                    autoComplete="name"
                    required
                    value={address.name}
                    validate={(v) => (v.trim() ? undefined : "Enter a name.")}
                    onChange={(e) => edit({ ...address, name: e.target.value })}
                  />
                  <TextField
                    label="Receipt email"
                    autoComplete="email"
                    type="email"
                    required
                    value={address.email}
                    onChange={(e) => edit({ ...address, email: e.target.value })}
                  />
                  <TextField
                    label="Street address"
                    autoComplete="street-address"
                    required
                    value={address.street}
                    validate={(v) => (v.trim() ? undefined : "Enter a street address.")}
                    onChange={(e) => edit({ ...address, street: e.target.value })}
                  />
                  <TextField
                    label="City"
                    autoComplete="address-level2"
                    required
                    value={address.city}
                    validate={(v) => (v.trim() ? undefined : "Enter a city.")}
                    onChange={(e) => edit({ ...address, city: e.target.value })}
                  />
                  <Surface flow="pair">
                    <TextField
                      label="State"
                      autoComplete="address-level1"
                      maxLength={2}
                      required
                      value={address.state}
                      validate={(v) =>
                        " AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY ".includes(
                          " " + v.toUpperCase() + " ",
                        )
                          ? undefined
                          : "Use a US state abbreviation."
                      }
                      onChange={(e) => edit({ ...address, state: e.target.value.toUpperCase() })}
                    />
                    <TextField
                      label="ZIP code"
                      autoComplete="postal-code"
                      required
                      pattern="[0-9]{5}(-[0-9]{4})?"
                      value={address.zip}
                      onChange={(e) => edit({ ...address, zip: e.target.value })}
                    />
                  </Surface>
                  <RadioButtonGroup
                    label="Shipping method"
                    options={shippingOptions}
                    value={method}
                    onValueChange={ship}
                  />
                </>
              )}
              {step === 2 && (
                <>
                  <RadioButtonGroup label="Payment" options={payments} value={payment} onValueChange={pay} />
                  {payment === "invoice" && (
                    <TextField
                      label="Purchase order reference"
                      required
                      value={reference}
                      validate={(v) => (v.trim() ? undefined : "Enter the purchase order reference.")}
                      onChange={(e) => setRef(e.target.value)}
                    />
                  )}
                </>
              )}
              {step === 3 && (
                <Surface flow="section">
                  <Surface flow="field">
                    <Typography variant="heading">Ship to</Typography>
                    {recipient.map((line, i) => (
                      <Typography key={i}>{line}</Typography>
                    ))}
                    <Typography>{method === "express" ? "Express" : "Standard"} delivery</Typography>
                    <Button size="small" type="button" variant="neutral" mode="outline" onClick={() => move(1)}>
                      Edit delivery
                    </Button>
                  </Surface>
                  <Surface flow="field">
                    <Typography variant="heading">Payment</Typography>
                    <Typography>
                      {payment === "invoice" ? "Purchase order · " + reference : "Demo card · 4242"}
                    </Typography>
                    <Button size="small" type="button" variant="neutral" mode="outline" onClick={() => move(2)}>
                      Edit payment
                    </Button>
                  </Surface>
                </Surface>
              )}
              <Surface flow="row">
                {step > 0 && (
                  <Button type="button" variant="neutral" mode="outline" onClick={() => move(step - 1)}>
                    Back
                  </Button>
                )}
                <Button type="submit" disabled={!items}>
                  {["Continue to delivery", "Continue to payment", "Review order", "Place demo order"][step]}
                </Button>
              </Surface>
            </Form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Order summary</CardTitle>
            <CardDescription>
              {items} {items === 1 ? "item" : "items"} · USD
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Surface flow="stack">
              {goods.map(
                (g, i) =>
                  qty[i] > 0 && (
                    <Cost key={g.name} label={g.name + " × " + qty[i]} value={money(g.cents * qty[i])} />
                  ),
              )}
              {!items && <Typography>Your bag is empty. Increase a quantity to continue.</Typography>}
              <Separator />
              <Cost label="Subtotal" value={money(subtotal)} />
              {discount && <Cost label="FIELD10 · 10% off" value={"−" + money(savings)} />}
              <Cost label="Delivery" value={postage ? money(postage) : "Free"} />
              <Separator />
              <Surface flow="split">
                <Typography variant="heading">Total</Typography>
                <Typography variant="metric">{money(total)}</Typography>
              </Surface>
              {discount ? (
                <Button
                  size="small"
                  variant="neutral"
                  mode="outline"
                  onClick={() => {
                    apply(false);
                    typePromo("");
                    report("Discount removed");
                  }}
                >
                  Remove discount
                </Button>
              ) : (
                <Form
                  onValidSubmit={() => {
                    const valid = promo.trim().toUpperCase() === "FIELD10";
                    apply(valid);
                    report(valid ? "FIELD10 applied" : "That code is unavailable. Try FIELD10.");
                  }}
                >
                  <TextField
                    label="Discount code"
                    description="Use FIELD10 for 10% off merchandise."
                    value={promo}
                    onChange={(e) => typePromo(e.target.value)}
                  />
                  <Button size="small" type="submit" variant="neutral" mode="outline">
                    Apply code
                  </Button>
                </Form>
              )}
              <Surface flow="inline">
                <Truck aria-hidden />
                <Typography variant="caption">Contiguous US standard delivery is free from $100.</Typography>
              </Surface>
              <Surface flow="inline">
                <PackageCheck aria-hidden />
                <Typography variant="caption">Local demo order. No charge or shipment.</Typography>
              </Surface>
            </Surface>
          </CardContent>
        </Card>
      </Surface>
      <FieldMessage role="status">{notice}</FieldMessage>
    </Surface>
  );
}
