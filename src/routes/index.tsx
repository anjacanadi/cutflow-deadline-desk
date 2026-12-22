import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarClock, Clapperboard, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageMeta(
      "CutBoard – Project tracker for freelance video editors",
      "Keep every cut on schedule. Track your clients, video projects and upcoming deadlines in one clean board.",
    ),
  component: Index,
});

const features = [
  {
    icon: Users,
    title: "Manage clients",
    text: "Keep contact details and notes for every client in one place, with all their projects alongside.",
  },
  {
    icon: Clapperboard,
    title: "Track projects",
    text: "See what's in progress and what's delivered, with video type, price and status at a glance.",
  },
  {
    icon: CalendarClock,
    title: "Never miss a deadline",
    text: "Your dashboard shows what's due in the next 7 days and flags anything overdue in red.",
  },
];

const tracks = [
  { label: "V2", clips: ["w-[18%] ml-[6%] bg-primary/80", "w-[30%] ml-[4%] bg-primary/50"] },
  { label: "V1", clips: ["w-[34%] bg-primary", "w-[22%] ml-[2%] bg-primary/60", "w-[26%] ml-[3%] bg-primary/80"] },
  { label: "A1", clips: ["w-[52%] ml-[3%] bg-success/60", "w-[30%] ml-[5%] bg-success/40"] },
  { label: "A2", clips: ["w-[24%] ml-[14%] bg-warning/60", "w-[40%] ml-[8%] bg-warning/40"] },
];

function Index() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <section className="py-16 text-center sm:py-24">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" />
          For freelance video editors
        </p>
        <h1 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-6xl">
          Keep every cut <span className="text-primary">on schedule</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg">
          CutBoard is a simple tracker for your clients, the videos you edit for them, and the
          deadlines coming up next.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link to="/register">Get started</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
            <Link to="/login">Login</Link>
          </Button>
        </div>

        <div
          aria-hidden="true"
          className="relative mx-auto mt-14 max-w-3xl overflow-hidden rounded-xl border bg-card p-4 text-left shadow-card sm:p-5"
        >
          <div className="mb-3 flex justify-between pl-9 font-mono text-[10px] text-muted-foreground">
            <span>00:00</span>
            <span>00:15</span>
            <span>00:30</span>
            <span>00:45</span>
            <span>01:00</span>
          </div>
          <div className="grid gap-2">
            {tracks.map((track) => (
              <div key={track.label} className="flex items-center gap-3">
                <span className="w-6 font-mono text-[10px] text-muted-foreground">{track.label}</span>
                <div className="flex h-7 flex-1 rounded-md bg-background">
                  {track.clips.map((clip) => (
                    <div key={clip} className={`h-full rounded-md ${clip}`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="absolute bottom-4 left-[46%] top-4 w-px bg-foreground sm:bottom-5 sm:top-5">
            <div className="absolute -left-1 -top-1 size-2 rotate-45 bg-foreground" />
          </div>
        </div>
      </section>

      <section className="grid gap-5 pb-20 md:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="rounded-xl border bg-card p-6 shadow-card">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <f.icon className="size-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">{f.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
