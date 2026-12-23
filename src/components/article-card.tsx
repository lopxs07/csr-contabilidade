import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock3 } from "lucide-react";

import { images } from "@/lib/images";
import { formatDate, safeImage, type ArticleWithCategory } from "@/lib/content";

export function ArticleCard({ article }: { article: ArticleWithCategory }) {
  const image = safeImage(article.image_url) || images.building;

  return (
    <Link
      to="/conteudos/$slug"
      params={{ slug: article.slug }}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:border-primary/30 hover:shadow-lg"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-graphite">
        <img
          src={image}
          alt=""
          className="size-full object-cover grayscale transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <span className="absolute left-4 top-4 rounded-full bg-card px-3 py-1 text-xs font-semibold text-primary shadow-sm">
          {article.categories?.name ?? "Contabilidade"}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {article.published_at ? <span>{formatDate(article.published_at)}</span> : null}
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5" aria-hidden="true" /> {article.reading_minutes} min de leitura
          </span>
        </div>
        <h3 className="mt-3 text-lg font-bold leading-snug tracking-tight">{article.title}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">{article.excerpt}</p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
          Ler conteúdo
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
