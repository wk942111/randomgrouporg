import { LazyLoopVideo } from '@/components/promo/LazyLoopVideo';
import {
  NEW_YEAR_PROMO_ENABLED,
  getContextCardSpec,
} from '@/config/newYearPromo';

interface NewYearContextCardProps {
  toolId: string;
  locale: string;
  childDirected?: boolean;
}

/**
 * 全站工具页情境双推卡片（左：对口免费跨年玩法实景大图；右：9:16 AI 跨年视频静音循环预览）。
 * 挂载在 ToolPage 的 Use cases 与 FAQ 之间，远离 4 个固定广告位，严格跳过儿童向工具。
 */
export function NewYearContextCard({
  toolId,
  locale,
  childDirected,
}: NewYearContextCardProps) {
  if (!NEW_YEAR_PROMO_ENABLED || childDirected) {
    return null;
  }

  const { primaryHref, secondaryHref, sceneImage, video, copy } = getContextCardSpec(
    toolId,
    locale
  );

  return (
    <section
      aria-label="OurNewYear 2027"
      className="bg-white py-8 sm:py-10 print:hidden"
    >
      <div className="container">
        <div className="mx-auto max-w-5xl min-w-0 overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-4 text-slate-100 shadow-lg sm:p-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-stretch">
            {/* Left: Primary Free Interactive Gameplay */}
            <div className="flex min-w-0 flex-col justify-between gap-4 md:col-span-7 lg:col-span-8">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    dir="ltr"
                    className="rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-200"
                  >
                    OurNewYear.com · 2027
                  </span>
                  <span
                    dir="auto"
                    className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200"
                  >
                    {copy.freePill}
                  </span>
                </div>

                <h2
                  dir="auto"
                  className="mt-3 text-start text-xl font-extrabold leading-snug text-white sm:text-2xl break-words"
                >
                  {copy.title}
                </h2>
                <p
                  dir="auto"
                  className="mt-1.5 text-start text-sm leading-relaxed text-slate-300 break-words"
                >
                  {copy.description}
                </p>
              </div>

              <a
                href={primaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/15 bg-slate-950"
              >
                <img
                  src={sceneImage}
                  alt={copy.sceneCaption}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <span
                  dir="auto"
                  className="absolute bottom-2.5 start-2.5 max-w-[calc(100%-1.25rem)] truncate rounded-md bg-slate-950/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm"
                >
                  {copy.sceneCaption}
                </span>
              </a>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={primaryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="auto"
                  className="inline-flex max-w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm transition-colors hover:bg-amber-300"
                >
                  <span className="break-words">{copy.primaryCta}</span>
                  <span aria-hidden="true" className="shrink-0 rtl:rotate-180">
                    →
                  </span>
                </a>
                <a
                  href={secondaryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="auto"
                  className="inline-flex max-w-full items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <span className="break-words">{copy.secondaryCta}</span>
                </a>
              </div>
            </div>

            {/* Right: Secondary AI New Year Video Looping Preview */}
            <div className="min-w-0 md:col-span-5 lg:col-span-4">
              <a
                href={secondaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex h-full min-h-[260px] w-full flex-col justify-end overflow-hidden rounded-xl border border-amber-400/40 bg-slate-950 sm:min-h-[300px]"
              >
                <LazyLoopVideo
                  src={video.mp4}
                  poster={video.poster}
                  alt={copy.videoTitle}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/25" />
                <span className="absolute start-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-slate-950/75 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                  <span dir="auto">{copy.videoBadge}</span>
                </span>
                <div className="relative z-10 p-3.5 text-start">
                  <p dir="auto" className="text-sm font-bold text-white break-words">
                    {copy.videoTitle}
                  </p>
                  <p
                    dir="auto"
                    className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-amber-200 break-words"
                  >
                    <span>{copy.videoSubtitle}</span>
                    <span aria-hidden="true" className="shrink-0 rtl:rotate-180">
                      →
                    </span>
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
