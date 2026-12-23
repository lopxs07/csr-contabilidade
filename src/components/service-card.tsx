import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  Calculator,
  ChartNoAxesCombined,
  FileCheck2,
  Scale,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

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
  const Icon = icons[name] ?? BriefcaseBusiness;
  return <Icon className={className} strokeWidth={1.6} aria-hidden="true" />;
}

export function ServiceCard({ service }: { service: Service; index?: number }) {
  return (
    <Link
      to="/servicos/$slug"
      params={{ slug: service.slug }}
      className="card-soft group flex h-full flex-col p-6"
    >
      <div className="flex items-center gap-4">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary shadow-xs ring-1 ring-border">
          <ServiceIcon name={service.icon} className="size-6" />
        </span>
        <h3 className="min-w-0 text-base font-bold leading-snug text-foreground">{service.name}</h3>
      </div>
      <p className="mt-4 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">{service.description}</p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
        Saiba mais
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
}
