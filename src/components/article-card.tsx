import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock3 } from "lucide-react";

import { formatDate, safeImage, type ArticleWithCategory } from "@/lib/content";

export function ArticleCard({ article }: { article: ArticleWithCategory }) {
  const image = safeImage(article.image_url);

  return (
    <Link to="/conteudos/$slug" params={{ slug: article.slug }} className="card-soft group flex h-full flex-col overflow-hidden">
      <div className={`relative aspect-[16/9] overflow-hidden ${image ? "bg-graphite" : "article-placeholder"}`}>
        {image ? <img src={image} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" loading="lazy" /> : (
          <div className="absolute inset-0 flex items-end p-6" aria-hidden="true">
            <span className="font-display text-6xl font-bold tracking-[-0.08em] text-primary-foreground/10">CSR</span>
            <span className="absolute right-6 top-6 size-16 rounded-full border-[14px] border-primary-foreground/10" />
          </div>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-brand-plate px-3 py-1.5 text-[0.68rem] font-bold text-graphite shadow-sm">
          {article.categories?.name ?? "Contabilidade"}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] text-muted-foreground">
          {article.published_at ? <span>{formatDate(article.published_at)}</span> : null}
          <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" aria-hidden="true" /> {article.reading_minutes} min de leitura</span>
        </div>
        <h3 className="display-title mt-4 text-xl leading-snug">{article.title}</h3>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">{article.excerpt}</p>
        <span className="mt-6 flex items-center justify-between border-t border-border pt-5 text-sm font-semibold text-primary">
          Ler conteúdo
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
