import { LazyLoopVideo } from '@/components/promo/LazyLoopVideo';
import {
  NEW_YEAR_PROMO_ENABLED,
  getGallerySpec,
} from '@/config/newYearPromo';

interface NewYearGalleryCardProps {
  locale: string;
  medium: 'tools_card' | 'context_card';
  className?: string;
}

/**
 * 2027 跨年全玩法画廊卡片：
 * 左侧 4 张免费互动玩法卡片直达（烟花墙、12 颗葡萄、2027 Bingo、零点倒计时）；
 * 右侧 3 款 9:16 AI 跨年短视频静音循环预览直达 AI 视频工坊。
 */
export function NewYearGalleryCard({
  locale,
  medium,
  className = '',
}: NewYearGalleryCardProps) {
  if (!NEW_YEAR_PROMO_ENABLED) {
    return null;
  }

  const { copy, stageHref, videoHref, tiles, reels } = getGallerySpec(locale, medium);

  return (
    <section
      aria-label={copy.badge}
      className={`min-w-0 print:hidden ${className}`}
    >
      <div className="mx-auto max-w-5xl min-w-0 overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-4 text-slate-100 shadow-lg sm:p-6">
        {/* Header row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 text-start">
            <span
              dir="auto"
              className="inline-block rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-200"
            >
              {copy.badge}
            </span>
            <h2
              dir="auto"
              className="mt-2 text-lg font-extrabold leading-snug text-white sm:text-2xl break-words"
            >
              {copy.heading}
            </h2>
          </div>

          <a
            href={stageHref}
            target="_blank"
            rel="noopener noreferrer"
            dir="auto"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 shadow-sm transition-colors hover:bg-amber-300 sm:text-sm"
          >
            <span>{copy.exploreAllCta}</span>
            <span aria-hidden="true" className="shrink-0 rtl:rotate-180">
              →
            </span>
          </a>
        </div>

        {/* Main 2-column visual showcase */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: 4 Free Interactive Gameplay Cards */}
          <div className="min-w-0 lg:col-span-7">
            <p
              dir="auto"
              className="mb-2.5 text-start text-xs font-semibold uppercase tracking-wide text-emerald-200"
            >
              {copy.freeSectionLabel}
            </p>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {tiles.map((tile) => (
                <a
                  key={tile.id}
                  href={tile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block aspect-[16/10] overflow-hidden rounded-xl border border-white/15 bg-slate-950"
                >
                  <img
                    src={tile.image}
                    alt={tile.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                  <span
                    dir="auto"
                    className="absolute inset-x-2 bottom-2 text-start text-xs font-bold leading-tight text-white sm:text-sm break-words"
                  >
                    {tile.title}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Right: 3 AI Video Looping Preview Reels */}
          <div className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-white/15 bg-white/5 p-3.5 lg:col-span-5">
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p
                  dir="auto"
                  className="text-start text-xs font-bold text-amber-200 sm:text-sm break-words"
                >
                  {copy.videoSectionTitle}
                </p>
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400 animate-pulse" />
              </div>
              <p
                dir="auto"
                className="mt-0.5 text-start text-xs text-slate-300 break-words"
              >
                {copy.videoSectionSubtitle}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {reels.map((reel) => (
                  <a
                    key={reel.id}
                    href={videoHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative block aspect-[9/15] overflow-hidden rounded-lg border border-amber-300/35 bg-slate-950"
                  >
                    <LazyLoopVideo
                      src={reel.mp4}
                      poster={reel.poster}
                      alt={reel.label}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                    <span
                      dir="auto"
                      className="absolute inset-x-1 bottom-1 truncate rounded bg-slate-950/75 px-1 py-0.5 text-center text-[10px] font-semibold text-white"
                    >
                      {reel.label}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <a
              href={videoHref}
              target="_blank"
              rel="noopener noreferrer"
              dir="auto"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white/20 sm:text-sm"
            >
              <span>{copy.videoCta}</span>
              <span aria-hidden="true" className="shrink-0 rtl:rotate-180">
                →
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
