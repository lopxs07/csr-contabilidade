import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BriefcaseBusiness, Calculator, ChartNoAxesCombined, FileCheck2, Scale, UsersRound, type LucideIcon } from "lucide-react";

import type { Service } from "@/lib/content";

const icons: Record<Service["icon"], LucideIcon> = {
  scale: Scale,
  users: UsersRound,
  "file-check": FileCheck2,
  calculator: Calculator,
  briefcase: BriefcaseBusiness,
  chart: ChartNoAxesCombined,
};

export function ServiceIcon({ name, className = "size-6" }: { name: string; className?: string }) {
  const Icon = icons[name as Service["icon"]] ?? BriefcaseBusiness;
  return <Icon className={className} strokeWidth={1.6} aria-hidden="true" />;
}

export function ServiceCard({ service, index = 0 }: { service: Service; index?: number }) {
  return (
    <Link to="/servicos/$slug" params={{ slug: service.slug }} className="card-soft group relative flex h-full flex-col overflow-hidden p-7">
      <div className="flex items-start justify-between gap-4">
        <span className="inline-flex size-13 shrink-0 items-center justify-center rounded-2xl bg-secondary p-3 text-primary">
          <ServiceIcon name={service.icon} className="size-6" />
        </span>
        <span className="font-display text-sm font-bold tracking-[0.12em] text-primary/45">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <h3 className="display-title mt-7 text-xl leading-snug text-foreground">{service.name}</h3>
      <p className="mt-4 line-clamp-3 flex-1 text-sm leading-7 text-muted-foreground">{service.description}</p>
      <span className="mt-7 flex items-center justify-between border-t border-border pt-5 text-sm font-semibold text-primary">
        Saiba mais
        <span className="inline-flex size-9 items-center justify-center rounded-full border border-primary/20 transition-transform group-hover:translate-x-1 group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
