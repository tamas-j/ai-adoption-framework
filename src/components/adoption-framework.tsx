"use client";

import { useState } from "react";
import {
  ArrowUp,
  Calculator,
  CircleDot,
  Compass,
  Gauge,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type FlowStep = {
  id: string;
  title: string;
  description: string;
  detail: string;
};

type UseCase = {
  name: string;
  impact: number;
  feasibility: number;
};

const discoverySteps: FlowStep[] = [
  {
    id: "stakeholders",
    title: "Stakeholder discovery",
    description: "Capture friction across functions before selecting tooling.",
    detail:
      "Start with the work as it happens today. Speak with process owners, observe handoffs, and collect examples of repetitive analysis, slow routing, re-keying, summarisation, or quality checks.",
  },
  {
    id: "workflow",
    title: "Workflow mapping",
    description: "Rank tasks by volume, pain, and structure.",
    detail:
      "Map each candidate by frequency, cycle time, business value, data availability, and output structure. High-volume work with clear expected outputs is usually a better first candidate than ambiguous expert judgement.",
  },
  {
    id: "prioritise",
    title: "Prioritisation",
    description: "Score value and feasibility with a shared method.",
    detail:
      "Use the same scoring rubric for every candidate so priorities are comparable. The first pilot should be valuable enough to matter and bounded enough to prove.",
  },
  {
    id: "pilot",
    title: "Pilot design",
    description: "Define the baseline, data set, owner, and success threshold.",
    detail:
      "Keep the first pilot narrow. Establish current performance, build a representative evaluation set, and agree the go/no-go threshold before implementation starts.",
  },
  {
    id: "scale",
    title: "Scale path",
    description: "Move from proof to operating model.",
    detail:
      "When the pilot beats the baseline, document controls, monitoring, cost, ownership, and rollout sequencing before expanding into adjacent workflows.",
  },
];

const adoptionSteps: FlowStep[] = [
  {
    id: "ecosystem",
    title: "Ecosystem fit",
    description: "Stack, contracts, compliance, ownership, and rates.",
    detail:
      "A technically strong solution can fail if it ignores existing commitments. Cloud contracts, security approvals, team skills, data residency, and preferred platforms shape the viable option set.",
  },
  {
    id: "problem",
    title: "Problem definition",
    description: "One business problem, one owner, one decision metric.",
    detail:
      "State the workflow problem plainly and name the accountable owner. If the decision metric is unclear, the project is still in discovery.",
  },
  {
    id: "baseline",
    title: "Baseline cost",
    description: "Current time, quality, latency, and money.",
    detail:
      "Quantify the existing process before estimating uplift. Without a baseline there is no reliable way to prove whether an AI intervention worked.",
  },
  {
    id: "lift",
    title: "Expected lift",
    description: "Measure the improvement before scaling it.",
    detail:
      "Define target quality, time saved, unit cost, and evaluation data. Success criteria should be measurable during the pilot.",
  },
  {
    id: "source",
    title: "Build or buy",
    description: "Decide where differentiation and control matter.",
    detail:
      "Buy for speed, maintenance, and commodity capability. Build where workflow control, auditability, data handling, or proprietary advantage is decisive.",
  },
  {
    id: "guardrails",
    title: "Guardrails",
    description: "Accuracy, privacy, explainability, and human review.",
    detail:
      "Identify failure modes and controls before release. For knowledge work this usually includes grounding, attribution, evaluation, audit logs, and human-in-the-loop review.",
  },
];

const initialUseCases: UseCase[] = [
  { name: "Document signal extraction", impact: 9, feasibility: 8 },
  { name: "Content classification and routing", impact: 7, feasibility: 9 },
  { name: "Research archive assistant", impact: 8, feasibility: 6 },
  { name: "Market event draft support", impact: 7, feasibility: 6 },
  { name: "Editorial productivity support", impact: 6, feasibility: 7 },
  { name: "Commercial prioritisation model", impact: 7, feasibility: 5 },
];

const buildBuyFactors = [
  { label: "Speed to value", favours: "buy", weight: 4 },
  { label: "Upfront and run cost", favours: "buy", weight: 3 },
  { label: "Maintenance burden", favours: "buy", weight: 3 },
  { label: "Control and customisation", favours: "build", weight: 3 },
  { label: "Proprietary differentiation", favours: "build", weight: 4 },
  { label: "Accuracy and guardrail control", favours: "build", weight: 4 },
  { label: "Avoiding vendor lock-in", favours: "build", weight: 2 },
  { label: "Data privacy and residency", favours: "build", weight: 3 },
] as const;

const ecosystemRows = [
  [
    "Existing cloud commitment",
    "Committed spend, egress, security review, and platform familiarity can materially change the best option.",
    "Start with approved in-ecosystem services, then quantify the cost of moving outside them.",
  ],
  [
    "Negotiated rates",
    "List-price comparisons can be misleading when enterprise discounts or bundled tools already exist.",
    "Compare effective cost, including contracted discounts and operational overhead.",
  ],
  [
    "Team ownership",
    "A system that does not fit team conventions is difficult to maintain after launch.",
    "Co-design with the people who will operate the workflow.",
  ],
  [
    "Data residency",
    "Regulated, confidential, or embargoed data may restrict vendor, region, and retention choices.",
    "Treat residency and processing constraints as hard filters.",
  ],
  [
    "Incumbent contracts",
    "Renewal windows and paid-for capabilities influence timing and scope.",
    "Review existing platforms before creating a new procurement path.",
  ],
  [
    "In-house skills",
    "A bespoke build without matching internal capability becomes operational risk.",
    "Match complexity to the skills and capacity available to own it.",
  ],
];

const tabs = [
  { value: "discover", label: "Discover", icon: Search },
  { value: "decide", label: "Decide", icon: Compass },
  { value: "score", label: "Score", icon: Gauge },
  { value: "build", label: "Source", icon: SlidersHorizontal },
  { value: "ecosystem", label: "Constraints", icon: ShieldCheck },
  { value: "roi", label: "ROI", icon: Calculator },
];

const currency = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

function sliderProps(value: number, onChange: (value: number) => void) {
  return {
    value: [value],
    onValueChange: (next: number | readonly number[]) =>
      onChange(Array.isArray(next) ? (next[0] ?? value) : next),
  };
}

function Dot({ colour = "blue" }: { colour?: "blue" | "ember" }) {
  return (
    <span
      className={cn(
        "inline-block size-2 rounded-full",
        colour === "ember" ? "bg-ember" : "bg-signal-blue"
      )}
    />
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <Alert className="rounded-[16px] border-chalk bg-powder px-4 py-3 text-obsidian shadow-[rgba(0,0,0,0.075)_0px_0px_0px_0.5px_inset]">
      <CircleDot />
      <AlertDescription className="text-sm leading-6 text-gravel">
        {children}
      </AlertDescription>
    </Alert>
  );
}

function MetricSlider({
  label,
  value,
  onChange,
  min = 1,
  max = 10,
  step = 1,
  suffix = "",
  display,
  hint,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  display?: string;
  hint?: string;
}) {
  return (
    <label className="grid gap-2 text-sm text-obsidian md:grid-cols-[190px_1fr_84px] md:items-center">
      <span className="flex flex-col gap-1 font-medium">
        {label}
        {hint ? <span className="text-xs font-normal text-gravel">{hint}</span> : null}
      </span>
      <Slider
        min={min}
        max={max}
        step={step}
        aria-label={label}
        {...sliderProps(value, onChange)}
        className="[&_[data-slot=slider-track]]:h-1.5 [&_[data-slot=slider-range]]:bg-obsidian [&_[data-slot=slider-thumb]]:size-4 [&_[data-slot=slider-thumb]]:border-obsidian"
      />
      <span className="rounded-full border border-chalk bg-white px-3 py-1.5 text-center text-sm font-medium tabular-nums text-obsidian">
        {display ?? `${value}${suffix}`}
      </span>
    </label>
  );
}

function FlowPanel({ steps }: { steps: FlowStep[] }) {
  const [activeId, setActiveId] = useState(steps[0].id);
  const active = steps.find((step) => step.id === activeId) ?? steps[0];

  return (
    <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="grid gap-2">
        {steps.map((step, index) => (
          <button
            key={step.id}
            type="button"
            onClick={() => setActiveId(step.id)}
            className={cn(
              "grid grid-cols-[32px_1fr] gap-3 rounded-[16px] border border-chalk bg-white p-4 text-left text-obsidian shadow-[rgba(0,0,0,0.075)_0px_0px_0px_0.5px_inset] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian",
              activeId === step.id && "bg-powder"
            )}
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-obsidian text-xs font-medium text-eggshell">
              {index + 1}
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-sm font-medium">{step.title}</span>
              <span className="text-sm leading-5 text-gravel">
                {step.description}
              </span>
            </span>
          </button>
        ))}
      </div>
      <Card className="rounded-[16px] border-chalk bg-white py-0 text-obsidian shadow-[rgba(0,0,0,0.4)_0px_0px_1.143px_0px,rgba(0,0,0,0.04)_0px_2px_4px_0px] ring-0">
        <CardHeader className="gap-3 px-5 py-5">
          <Badge className="w-fit rounded-full border border-chalk bg-eggshell px-3 py-1 text-xs font-normal text-gravel">
            Active step
          </Badge>
          <CardTitle className="font-waldenburg text-4xl font-light leading-[1.13] tracking-[-0.02em] text-obsidian">
            {active.title}
          </CardTitle>
          <CardDescription className="text-base leading-6 text-gravel">
            {active.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-5 pb-5 text-sm leading-6 text-obsidian">
          <p>{active.detail}</p>
          <Note>
            The output of this stage should be specific enough to support the
            next decision, not just describe a general opportunity.
          </Note>
        </CardContent>
      </Card>
    </div>
  );
}

function ScorePanel() {
  const [useCases, setUseCases] = useState(initialUseCases);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = useCases[selectedIndex];

  function update(key: "impact" | "feasibility", value: number) {
    setUseCases((current) =>
      current.map((item, index) =>
        index === selectedIndex ? { ...item, [key]: value } : item
      )
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="flex flex-col gap-5">
        <label className="flex flex-col gap-2 text-sm font-medium text-obsidian">
          Use case
          <Select
            value={selected.name}
            onValueChange={(value) => {
              const nextIndex = useCases.findIndex((item) => item.name === value);
              if (nextIndex >= 0) setSelectedIndex(nextIndex);
            }}
          >
            <SelectTrigger className="h-10 w-full rounded border-chalk bg-white px-3 text-sm text-obsidian shadow-[rgba(0,0,0,0.075)_0px_0px_0px_0.5px_inset]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-[16px] border-chalk bg-white shadow-[rgba(0,0,0,0.4)_0px_0px_1.143px_0px,rgba(0,0,0,0.04)_0px_2px_4px_0px]">
              <SelectGroup>
                {useCases.map((item) => (
                  <SelectItem key={item.name} value={item.name}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </label>
        <MetricSlider
          label="Business impact"
          value={selected.impact}
          onChange={(value) => update("impact", value)}
        />
        <MetricSlider
          label="Feasibility"
          value={selected.feasibility}
          onChange={(value) => update("feasibility", value)}
        />
        <Note>
          The upper-right quadrant identifies candidates with enough value and
          enough delivery confidence to justify pilot investment.
        </Note>
      </div>
      <div className="rounded-[16px] border border-chalk bg-white p-4 shadow-[rgba(0,0,0,0.4)_0px_0px_1.143px_0px,rgba(0,0,0,0.04)_0px_2px_4px_0px]">
        <div className="relative aspect-square min-h-[320px] overflow-hidden rounded-[12px] bg-[linear-gradient(90deg,#ffffff_50%,#f5f3f1_50%),linear-gradient(#ffffff_50%,#f5f3f1_50%)]">
          <Quadrant className="left-4 top-4">High impact / harder</Quadrant>
          <Quadrant className="right-4 top-4 text-obsidian">
            Pilot candidates
          </Quadrant>
          <Quadrant className="bottom-4 left-4">Lower priority</Quadrant>
          <Quadrant className="bottom-4 right-4">Quick wins</Quadrant>
          {useCases.map((item, index) => {
            const selectedDot = index === selectedIndex;
            const pilot = item.impact >= 7 && item.feasibility >= 7;
            const labelTransform =
              item.feasibility >= 8
                ? "translate(calc(-100% - 14px), 50%)"
                : "translate(14px, 50%)";
            const tooltipStyle =
              item.feasibility >= 8
                ? {
                    right: "calc(100% + 8px)",
                    bottom: "50%",
                    transform: "translateY(50%)",
                  }
                : {
                    left: "calc(100% + 8px)",
                    bottom: "50%",
                    transform: "translateY(50%)",
                  };

            return (
              <div key={item.name}>
                <button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  aria-label={`Select ${item.name}`}
                  className={cn(
                    "group/dot absolute rounded-full border border-white bg-slate focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian",
                    pilot && "bg-signal-blue",
                    selectedDot ? "size-5" : "size-3"
                  )}
                  style={{
                    left: `${item.feasibility * 10}%`,
                    bottom: `${item.impact * 10}%`,
                    transform: "translate(-50%, 50%)",
                  }}
                >
                  <span
                    className="pointer-events-none invisible absolute z-20 w-max max-w-48 rounded-full bg-obsidian px-3 py-1.5 text-left text-xs font-medium leading-tight text-eggshell opacity-0 shadow-[rgba(0,0,0,0.06)_0px_1px_2px_0px] transition-opacity group-hover/dot:visible group-hover/dot:opacity-100 group-focus-visible/dot:visible group-focus-visible/dot:opacity-100"
                    style={tooltipStyle}
                  >
                    {item.name}: impact {item.impact}, feasibility{" "}
                    {item.feasibility}
                  </span>
                </button>
                {selectedDot ? (
                  <span
                    className="pointer-events-none absolute max-w-36 rounded-full border border-chalk bg-white px-2 py-1 text-left text-[11px] font-medium leading-tight text-obsidian shadow-[rgba(0,0,0,0.04)_0px_1px_2px_0px]"
                    style={{
                      left: `${item.feasibility * 10}%`,
                      bottom: `${item.impact * 10}%`,
                      transform: labelTransform,
                    }}
                  >
                    {item.name}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex justify-between text-xs text-gravel">
          <span>Feasibility</span>
          <span>Business impact</span>
        </div>
      </div>
    </div>
  );
}

function Quadrant({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "absolute text-xs font-medium uppercase tracking-[0.08em] text-slate",
        className
      )}
    >
      {children}
    </span>
  );
}

function BuildBuyPanel() {
  const [weights, setWeights] = useState<number[]>(
    buildBuyFactors.map((factor) => factor.weight)
  );
  const buy = weights.reduce(
    (sum, value, index) =>
      buildBuyFactors[index].favours === "buy" ? sum + value : sum,
    0
  );
  const build = weights.reduce(
    (sum, value, index) =>
      buildBuyFactors[index].favours === "build" ? sum + value : sum,
    0
  );
  const total = buy + build || 1;
  const buyPct = Math.round((buy / total) * 100);
  const buildPct = 100 - buyPct;
  const verdict =
    Math.abs(buyPct - buildPct) <= 10
      ? "Hybrid sourcing is indicated."
      : buyPct > buildPct
        ? "Buying is favoured."
        : "Building is favoured.";

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.75fr]">
      <div className="grid gap-4">
        {buildBuyFactors.map((factor, index) => (
          <MetricSlider
            key={factor.label}
            label={factor.label}
            hint={`favours ${factor.favours}`}
            value={weights[index]}
            max={5}
            onChange={(value) =>
              setWeights((current) =>
                current.map((item, itemIndex) =>
                  itemIndex === index ? value : item
                )
              )
            }
          />
        ))}
      </div>
      <Card className="rounded-[16px] border-chalk bg-white py-0 text-obsidian shadow-[rgba(0,0,0,0.4)_0px_0px_1.143px_0px,rgba(0,0,0,0.04)_0px_2px_4px_0px] ring-0">
        <CardHeader className="px-5 py-5">
          <CardTitle className="font-waldenburg text-4xl font-light leading-[1.13] tracking-[-0.02em]">
            Sourcing balance
          </CardTitle>
          <CardDescription className="text-sm text-gravel">
            Weighted directional result.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5 px-5 pb-5">
          <ResultBar label="Buy" value={buyPct} />
          <ResultBar label="Build" value={buildPct} accent />
          <div className="rounded-[16px] bg-powder p-4 text-base font-medium">
            {verdict}
            <p className="mt-2 text-sm font-normal leading-6 text-gravel">
              In practice, the strongest option is often to buy commodity
              capability and build the workflow-specific control layer.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ResultBar({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-sm font-medium text-obsidian">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-powder">
        <div
          className={cn("h-full rounded-full bg-obsidian", accent && "bg-ember")}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function EcosystemPanel() {
  return (
    <div className="overflow-x-auto rounded-[16px] border border-chalk bg-white shadow-[rgba(0,0,0,0.4)_0px_0px_1.143px_0px,rgba(0,0,0,0.04)_0px_2px_4px_0px]">
      <Table>
        <TableHeader>
          <TableRow className="border-chalk hover:bg-transparent">
            <TableHead className="min-w-52 text-obsidian">Constraint</TableHead>
            <TableHead className="min-w-80 text-obsidian">Why it matters</TableHead>
            <TableHead className="min-w-80 text-obsidian">Response</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ecosystemRows.map(([constraint, why, response], index) => (
            <TableRow key={constraint} className="border-chalk">
              <TableCell className="font-medium text-obsidian">
                <span className="mr-2 align-middle">
                  <Dot colour={index % 2 === 0 ? "blue" : "ember"} />
                </span>
                {constraint}
              </TableCell>
              <TableCell className="text-sm leading-6 text-gravel">
                {why}
              </TableCell>
              <TableCell className="text-sm leading-6 text-obsidian">
                {response}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function RoiPanel() {
  const [people, setPeople] = useState(4);
  const [hours, setHours] = useState(10);
  const [rate, setRate] = useState(55);
  const [saved, setSaved] = useState(50);
  const [buildCost, setBuildCost] = useState(15000);
  const [runCost, setRunCost] = useState(1200);

  const annualCost = people * hours * 52 * rate;
  const annualSaving = annualCost * (saved / 100);
  const yearOneNet = annualSaving - buildCost - runCost * 12;
  const monthlyNet = annualSaving / 12 - runCost;
  const payback =
    monthlyNet > 0
      ? buildCost / monthlyNet < 1
        ? "<1 month"
        : `${(buildCost / monthlyNet).toFixed(1)} months`
      : "Not reached";
  const investment = buildCost + runCost * 12;
  const roi = investment > 0 ? Math.round((yearOneNet / investment) * 100) : 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.85fr]">
      <div className="grid gap-4">
        <MetricSlider label="People on task" value={people} min={1} max={20} onChange={setPeople} />
        <MetricSlider label="Hours per week each" value={hours} min={1} max={40} onChange={setHours} />
        <MetricSlider label="Loaded GBP per hour" value={rate} min={20} max={120} step={5} onChange={setRate} />
        <MetricSlider label="% time saved" value={saved} min={5} max={90} step={5} suffix="%" onChange={setSaved} />
        <MetricSlider label="Build cost" value={buildCost} min={0} max={60000} step={1000} display={currency.format(buildCost)} onChange={setBuildCost} />
        <MetricSlider label="Monthly run cost" value={runCost} min={0} max={8000} step={100} display={currency.format(runCost)} onChange={setRunCost} />
      </div>
      <Card className="rounded-[16px] border-chalk bg-white py-0 shadow-[rgba(0,0,0,0.4)_0px_0px_1.143px_0px,rgba(0,0,0,0.04)_0px_2px_4px_0px] ring-0">
        <CardHeader className="px-5 py-5">
          <CardTitle className="font-waldenburg text-4xl font-light leading-[1.13] tracking-[-0.02em]">
            Pilot economics
          </CardTitle>
          <CardDescription className="text-sm text-gravel">
            Released time is valued as capacity, not guaranteed cash savings.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 px-5 pb-5">
          <Outcome label="Annual baseline effort value" value={currency.format(annualCost)} />
          <Outcome label="Annual capacity released" value={currency.format(annualSaving)} positive />
          <Outcome label="Year-one net value" value={currency.format(yearOneNet)} positive={yearOneNet >= 0} />
          <Outcome label="Payback period" value={payback} />
          <Outcome label="Year-one ROI" value={`${roi >= 0 ? "+" : ""}${roi}%`} positive={roi >= 0} />
          <p className="pt-3 text-xs leading-5 text-gravel">
            Baseline = people x hours x 52 x loaded hourly rate. Net value
            subtracts one-off build cost and twelve months of run cost.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function Outcome({
  label,
  value,
  positive,
}: {
  label: string;
  value: string;
  positive?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-chalk py-3 last:border-b-0">
      <span className="text-sm text-gravel">{label}</span>
      <span
        className={cn(
          "text-sm font-medium tabular-nums text-obsidian",
          positive === true && "text-positive",
          positive === false && "text-negative"
        )}
      >
        {value}
      </span>
    </div>
  );
}

function SectionIntro({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-8 max-w-3xl">
      <p className="mb-2 text-sm text-gravel">{label}</p>
      <h2 className="font-waldenburg text-5xl font-light leading-[1.08] tracking-[-0.02em] text-obsidian">
        {title}
      </h2>
      <p className="mt-4 text-base leading-7 text-gravel">{description}</p>
    </div>
  );
}

export function AdoptionFramework() {
  return (
    <main className="min-h-screen bg-eggshell text-obsidian">
      <header className="sticky top-0 z-10 border-b border-chalk bg-eggshell/95 px-4 backdrop-blur sm:px-6">
        <nav className="mx-auto flex h-12 max-w-[1200px] items-center justify-between gap-4">
          <a href="#assessment" className="flex items-center gap-2 text-sm font-bold tracking-[0.05em]">
            <span className="size-5 rounded-full bg-[conic-gradient(from_180deg,#3d75d8,#75bee5,#52d0e9,#2159ba,#ade8f3,#2ba2d6,#1e53b0,#3d75d8)]" />
            AI ADOPTION FRAMEWORK
          </a>
          <div className="hidden items-center gap-5 text-sm text-obsidian md:flex">
            <a href="#method">Method</a>
            <a href="#assessment">Assessment</a>
          </div>
          <a
            href="#assessment"
            className="inline-flex h-8 shrink-0 items-center justify-center rounded-full border border-chalk bg-obsidian px-4 text-sm font-medium text-eggshell shadow-[rgba(0,0,0,0.06)_0px_0px_0px_1px,rgba(0,0,0,0.04)_0px_1px_2px_0px] hover:bg-obsidian/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-obsidian"
          >
            Start assessment
          </a>
        </nav>
      </header>

      <section id="method" className="scroll-mt-14 px-4 py-20 sm:px-6 lg:py-28">
        <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="mb-4 text-sm text-gravel">Decision framework</p>
            <h1 className="max-w-3xl font-waldenburg text-5xl font-light leading-[1.08] tracking-[-0.02em] text-obsidian sm:text-6xl">
              A structured way to decide where AI should be adopted.
            </h1>
          </div>
          <div className="flex flex-col gap-6">
            <p className="text-base leading-7 text-gravel">
              The framework evaluates candidate workflows from discovery through
              business case, prioritisation, sourcing, constraints, and pilot
              economics. It is designed to keep decisions grounded in measurable
              work rather than tool preference.
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge className="rounded-full border border-chalk bg-white px-3 py-1.5 text-sm font-normal text-obsidian">
                Discovery
              </Badge>
              <Badge className="rounded-full border border-chalk bg-white px-3 py-1.5 text-sm font-normal text-obsidian">
                Prioritisation
              </Badge>
              <Badge className="rounded-full border border-chalk bg-white px-3 py-1.5 text-sm font-normal text-obsidian">
                Sourcing
              </Badge>
              <Badge className="rounded-full border border-chalk bg-white px-3 py-1.5 text-sm font-normal text-obsidian">
                ROI
              </Badge>
            </div>
          </div>
        </div>
      </section>

      <section id="assessment" className="scroll-mt-16 px-4 pb-24 sm:px-6">
        <div className="mx-auto max-w-[1200px]">
          <Card className="rounded-[16px] border-chalk bg-white py-0 shadow-[rgba(0,0,0,0.4)_0px_0px_1.143px_0px,rgba(0,0,0,0.04)_0px_2px_4px_0px] ring-0">
            <CardContent className="p-4 sm:p-6">
              <Tabs defaultValue="discover" className="gap-6">
                <TabsList className="flex h-auto min-h-fit w-full flex-wrap items-start justify-start gap-2 rounded-none bg-transparent p-0 text-obsidian">
                  {tabs.map((tab) => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="h-9 flex-none rounded-[18px] border border-chalk bg-transparent px-3 text-sm font-bold tracking-[0.05em] text-obsidian shadow-none data-active:bg-obsidian data-active:text-eggshell"
                    >
                      <tab.icon data-icon="inline-start" />
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value="discover" className="m-0">
                  <SectionIntro
                    label="01 / Opportunity discovery"
                    title="Find candidate workflows"
                    description="Start from business friction and process evidence, then identify where automation or augmentation could create measurable improvement."
                  />
                  <FlowPanel steps={discoverySteps} />
                </TabsContent>
                <TabsContent value="decide" className="m-0">
                  <SectionIntro
                    label="02 / Adoption decision"
                    title="Turn opportunity into a case"
                    description="Check ecosystem fit, define the baseline, choose the sourcing path, and establish the guardrails required for adoption."
                  />
                  <FlowPanel steps={adoptionSteps} />
                </TabsContent>
                <TabsContent value="score" className="m-0">
                  <SectionIntro
                    label="03 / Candidate scoring"
                    title="Compare impact and feasibility"
                    description="Use a simple two-axis model to prioritise candidates and make tradeoffs visible."
                  />
                  <ScorePanel />
                </TabsContent>
                <TabsContent value="build" className="m-0">
                  <SectionIntro
                    label="04 / Sourcing"
                    title="Decide what to buy and what to build"
                    description="Weight the factors that push a workflow toward platform adoption, custom build, or a hybrid operating model."
                  />
                  <BuildBuyPanel />
                </TabsContent>
                <TabsContent value="ecosystem" className="m-0">
                  <SectionIntro
                    label="05 / Constraints"
                    title="Account for operating reality"
                    description="Evaluate the non-functional constraints that often determine whether an AI solution can be adopted."
                  />
                  <EcosystemPanel />
                </TabsContent>
                <TabsContent value="roi" className="m-0">
                  <SectionIntro
                    label="06 / Pilot economics"
                    title="Estimate value before scale"
                    description="Model a pilot in terms of released time, implementation cost, run cost, payback, and year-one return."
                  />
                  <RoiPanel />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </section>

      <footer className="border-t border-chalk px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 text-sm text-gravel sm:flex-row sm:items-center sm:justify-between">
          <span>AI Adoption Decision Framework</span>
          <a href="#assessment" className="inline-flex items-center gap-2 text-obsidian">
            Return to assessment <ArrowUp data-icon="inline-end" />
          </a>
        </div>
      </footer>
    </main>
  );
}
