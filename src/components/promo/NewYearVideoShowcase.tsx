import { LazyLoopVideo } from '@/components/promo/LazyLoopVideo';
import {
  NEW_YEAR_PROMO_ENABLED,
  getShowcaseSpec,
  isPromoHiddenLocale,
} from '@/config/newYearPromo';

interface NewYearVideoShowcaseProps {
  locale: string;
  medium: 'context_card' | 'tools_card';
  toolId?: string;
  className?: string;
}

/**
 * 4 列竖版沉浸式画报展示区（对齐高转化视觉范式）：
 * 前 3 张为 TikTok 爆款 AI 跨年短视频（滚入视口静音自动循环播放）；
 * 第 4 张为对口免费跨年互动玩法卡片。
 */
export function NewYearVideoShowcase({
  locale,
  medium,
  toolId,
  className = '',
}: NewYearVideoShowcaseProps) {
  if (!NEW_YEAR_PROMO_ENABLED || isPromoHiddenLocale(locale)) {
    return null;
  }

  const { header, videoHref, freeStageHref, videoCards, freeCard } = getShowcaseSpec({
    locale,
    medium,
    toolId,
  });

  return (
    <section
      aria-label="OurNewYear 2027"
      className={`min-w-0 print:hidden ${className}`}
    >
      <div className="mx-auto max-w-6xl min-w-0 overflow-hidden rounded-2xl border border-amber-300/20 bg-[radial-gradient(ellipse_at_top_left,_rgba(190,65,80,0.22),_transparent_48%),linear-gradient(180deg,_#111322_0%,_#0c0f1a_100%)] p-4 text-slate-100 shadow-xl sm:p-6 lg:p-7">
        {/* Top Header + Dual Pill CTAs */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 text-start">
            <span
              dir="auto"
              className="inline-block rounded-full border border-rose-400/40 bg-rose-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-200 sm:text-[11px]"
            >
              {header.studioBadge}
            </span>
            <h2
              dir="auto"
              className="mt-2.5 text-xl font-extrabold leading-tight tracking-tight text-white sm:text-2xl lg:text-[28px] break-words"
            >
              {header.heading}
            </h2>
            <p
              dir="auto"
              className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm break-words"
            >
              {header.subheading}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={videoHref}
              target="_blank"
              rel="noopener noreferrer"
              dir="auto"
              className="inline-flex max-w-full items-center justify-center rounded-full bg-amber-300 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-sm transition-colors hover:bg-amber-200 sm:px-5 sm:py-2.5 sm:text-sm whitespace-nowrap"
            >
              {header.videoCta}
            </a>
            <a
              href={freeStageHref}
              target="_blank"
              rel="noopener noreferrer"
              dir="auto"
              className="inline-flex max-w-full items-center justify-center rounded-full border border-amber-300/40 bg-white/5 px-4 py-2 text-xs font-semibold text-amber-100 transition-colors hover:bg-white/10 sm:px-5 sm:py-2.5 sm:text-sm whitespace-nowrap"
            >
              {header.freeCta}
            </a>
          </div>
        </div>

        {/* 4 Portrait Visual Cards: 3 Viral TK AI Videos + 1 Matched Free Tool */}
        <div className="mt-5 grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {videoCards.map((card) => (
            <a
              key={card.id}
              href={card.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex aspect-[5/4] w-full min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-slate-950 p-3 transition-all duration-300 hover:border-amber-300/60 hover:shadow-lg min-[360px]:aspect-[3/4.3] sm:aspect-[3/4] sm:p-4"
            >
              <LazyLoopVideo
                src={card.mp4}
                poster={card.poster}
                alt={card.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/35 to-slate-950/20" />

              <span className="relative z-10 inline-flex self-start items-center gap-1.5 rounded-full border border-amber-300/35 bg-slate-950/75 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-200 backdrop-blur-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-300 animate-pulse" />
                <span dir="auto">{header.videoCardBadge}</span>
              </span>

              <div className="relative z-10 mt-auto min-w-0 max-w-full pt-4 text-start">
                <h3
                  dir="auto"
                  className="text-sm font-extrabold leading-snug text-white sm:text-base break-words"
                >
                  {card.title}
                </h3>
                <p
                  dir="auto"
                  className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-200/90 sm:text-xs break-words"
                >
                  {card.description}
                </p>
                <span
                  dir="auto"
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 transition-colors group-hover:text-amber-200 sm:mt-2 sm:text-xs"
                >
                  <span>{card.cta}</span>
                  <span aria-hidden="true" className="shrink-0 rtl:rotate-180">
                    →
                  </span>
                </span>
              </div>
            </a>
          ))}

          {/* 4th Card: Context-Matched Free Interactive Tool */}
          <a
            href={freeCard.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex aspect-[5/4] w-full min-w-0 flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-slate-950 p-3 transition-all duration-300 hover:border-emerald-400/60 hover:shadow-lg min-[360px]:aspect-[3/4.3] sm:aspect-[3/4] sm:p-4"
          >
            <img
              src={freeCard.image}
              alt={freeCard.title}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-slate-950/20" />

            <span className="relative z-10 inline-flex self-start items-center rounded-full border border-emerald-400/45 bg-emerald-950/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300 backdrop-blur-sm">
              <span dir="auto">{header.freeCardBadge}</span>
            </span>

            <div className="relative z-10 mt-auto min-w-0 max-w-full pt-4 text-start">
              <h3
                dir="auto"
                className="text-sm font-extrabold leading-snug text-white sm:text-base break-words"
              >
                {freeCard.title}
              </h3>
              <p
                dir="auto"
                className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-200/90 sm:text-xs break-words"
              >
                {freeCard.description}
              </p>
              <span
                dir="auto"
                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 transition-colors group-hover:text-emerald-200 sm:mt-2 sm:text-xs"
              >
                <span>{freeCard.cta}</span>
                <span aria-hidden="true" className="shrink-0 rtl:rotate-180">
                  →
                </span>
              </span>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
