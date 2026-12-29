import { readershipReport } from "./readership";
import { Badge } from "@/components/ui/badge";
import { BarChart, LineChart } from "@/components/ui/charts";
import { Progress } from "@/components/ui/misc";
import { Surface, Typography } from "@/components/ui/surface";

const publications: Record<string, { title: string; section: string; lines: string[] }> = {
  "Page editor": {
    title: "Estuary / production notes",
    section: "Bulletin 04",
    lines: ["The spring atlas follows six tidal routes.", "Heading · Paragraph · Pull quote"],
  },
  "File explorer": {
    title: "Editorial / imprint.md",
    section: "Revision 3",
    lines: ["Spring imprint", "Printer: Alder Press · Edition of 2,000"],
  },
  "Documentation catalog": {
    title: "Production handbook",
    section: "3 runbooks",
    lines: ["Release a print proof", "Prepare a wholesale shipment"],
  },
  "Documentation technical": {
    title: "Release a print proof",
    section: "Production",
    lines: ["01   Identify the revision", "02   Check the output ticket"],
  },
  "Dialog wizard": {
    title: "Proof review calendar",
    section: "Editorial",
    lines: ["Spring edition / review room", "Tuesday 10:00 · Wednesday 14:00"],
  },
  "Settings panels": {
    title: "Publication policy",
    section: "Workspace",
    lines: ["Proof delivery     Private link", "Review owner     Copy desk"],
  },
};
const boards: Record<string, { title: string; labels: [string, string][] }> = {
  "Incident console": {
    title: "Active incidents",
    labels: [
      ["Proof uploads waiting", "P1"],
      ["Image render timeouts", "P2"],
    ],
  },
  "Grouped table": {
    title: "Dispatch manifest",
    labels: [
      ["West depot", "2 orders"],
      ["Europe", "2 orders"],
    ],
  },
  "Searchable table": {
    title: "Dispatch ledger",
    labels: [
      ["Low Tide Books", "$432.00"],
      ["Index Reading Room", "$244.00"],
    ],
  },
  "Order detail": {
    title: "FS-1804 · Low Tide Books",
    labels: [
      ["Merchandise", "$420.00"],
      ["Ground freight", "$12.00"],
    ],
  },
  "Comparison table": {
    title: "Short-run print bids",
    labels: [
      ["Alder", "$3.80 / copy"],
      ["Orchard", "$3.62 / copy"],
    ],
  },
};
export function caseSample(name: string) {
  const article = publications[name];
  if (article)
    return (
      <Surface tone="subtle">
        <Typography variant="overline">{article.section}</Typography>
        <Typography variant="heading">{article.title}</Typography>
        {article.lines.map((l) => (
          <Typography variant="caption" key={l}>
            {l}
          </Typography>
        ))}
      </Surface>
    );
  const board = boards[name];
  if (board)
    return (
      <Surface tone="subtle">
        <Typography variant="label">{board.title}</Typography>
        {board.labels.map(([label, value]) => (
          <Surface key={label} flow="split">
            <Typography variant="caption">{label}</Typography>
            <Badge status="neutral" variant="tint">
              {value}
            </Badge>
          </Surface>
        ))}
      </Surface>
    );
  if (name === "Project status dashboard" || name === "Work item detail") {
    const item = name === "Work item detail";
    return (
      <Surface tone="subtle">
        <Typography variant="label">
          {item ? "OPS-24 · Approve the spring proof" : "Spring edition · production schedule"}
        </Typography>
        <Progress value={item ? 100 / 3 : 200 / 9} aria-label="Acceptance checks" />
        <Typography variant="caption">
          {item ? "1 of 3 acceptance checks" : "2 of 9 release checks complete"}
        </Typography>
      </Surface>
    );
  }
  if (name === "Service monitoring dashboard")
    return (
      <Surface tone="subtle">
        <Typography variant="label">Ingest · p95 latency</Typography>
        <LineChart
          label="Ingest latency in milliseconds"
          compact
          data={[481, 327, 281, 220, 202, 194].map((value, i) => ({
            value,
            label: "09:" + String(i * 10).padStart(2, "0"),
          }))}
        />
      </Surface>
    );
  if (["Analytics dashboard", "Data dashboard", "Executive summary dashboard"].includes(name)) {
    const { sources } = readershipReport("June · 4 weeks");
    return (
      <Surface tone="subtle">
        <Typography variant="label">
          {name === "Analytics dashboard"
            ? "Acquisition channels"
            : name === "Data dashboard"
              ? "Matched periods"
              : "Circulation against plan"}
        </Typography>
        <BarChart
          compact
          label="Channel reads"
          data={sources.map((source, i) => ({
            ...source,
            compare: name === "Executive summary dashboard" ? [3880, 2440, 1360][i] : source.compare,
          }))}
        />
      </Surface>
    );
  }
  return null;
}
