import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  Award,
  CheckCircle2,
  MousePointerClick,
  RotateCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  BRAND_INFO,
  JAR_VARIANTS,
  JarSizeId,
  UNSEAL_CHAPTERS,
} from '../data/brandData';
import { GheeJarScene } from './GheeJarScene';

interface UnsealHeroStageProps {
  selectedSize: JarSizeId;
  onSelectSize: (size: JarSizeId) => void;
  onAddToBag: (size: JarSizeId) => void;
}

export const UnsealHeroStage: React.FC<UnsealHeroStageProps> = ({
  selectedSize,
  onSelectSize,
  onAddToBag,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const next = Math.max(0, Math.min(1, -rect.top / scrollable));
      setProgress(next);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const activeChapterIndex = useMemo(() => {
    const idx = UNSEAL_CHAPTERS.findIndex(
      (ch) => progress >= ch.range[0] && progress <= ch.range[1]
    );
    return idx === -1 ? UNSEAL_CHAPTERS.length - 1 : idx;
  }, [progress]);

  const activeChapter = UNSEAL_CHAPTERS[activeChapterIndex];
  const currentVariant = JAR_VARIANTS[selectedSize];

  const jumpToStage = (targetProgress: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: sectionTop + scrollable * targetProgress,
      behavior: 'smooth',
    });
  };

  const lidOpenPercent = Math.round(
    Math.max(0, Math.min(100, ((progress - 0.14) / 0.68) * 100))
  );

  return (
    <section
      id="unseal-stage"
      ref={sectionRef}
      className="relative h-[220vh] w-full bg-[#FAF5E8] md:h-[360vh]"
    >
      <div className="sticky top-0 flex h-[100dvh] min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-16 pb-3 md:pt-22 md:pb-6">
        {/* Ambient golden farm-morning backdrop */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at 65% 42%, rgba(242, 184, 48, ${
              0.16 + progress * 0.18
            }) 0%, rgba(217, 155, 22, 0.08) 38%, rgba(250, 245, 232, 0) 72%)`,
          }}
        />
        <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 max-w-full rounded-full bg-[#F2B830]/10 blur-3xl sm:h-96 sm:w-96" />

        {/* Main Content Grid / Flex Column constrained inside 100dvh */}
        <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col justify-evenly gap-1.5 px-4 sm:gap-3 sm:px-6 md:grid md:grid-cols-12 md:items-center md:gap-5 lg:gap-8 lg:px-10">
          {/* 3D JAR STAGE (Top flex-1 on mobile, Right 6-7 cols on tablet/desktop) */}
          <div className="relative flex min-h-[170px] w-full flex-1 flex-col items-center justify-center sm:min-h-[210px] md:order-2 md:col-span-6 md:h-full md:max-h-[70vh] lg:col-span-7 lg:max-h-[72vh]">
            {/* Golden Halo Ring Behind Jar */}
            <div
              className="pointer-events-none absolute h-[200px] w-[200px] rounded-full border border-[#D99B16]/25 transition-transform duration-300 sm:h-[260px] sm:w-[260px] md:h-[310px] md:w-[310px] lg:h-[420px] lg:w-[420px]"
              style={{
                transform: `scale(${0.92 + progress * 0.14}) rotate(${progress * 35}deg)`,
                background:
                  'radial-gradient(circle, rgba(242,184,48,0.22) 0%, rgba(242,184,48,0.04) 58%, transparent 75%)',
              }}
            />

            {/* Desktop Floating Callout Badge */}
            <div
              className={`pointer-events-none absolute top-2 left-2 z-20 hidden rounded-2xl border border-[#D99B16]/40 bg-[#FFFDF6]/92 px-3.5 py-2 shadow-md backdrop-blur-sm transition-all duration-500 lg:block ${
                progress > 0.45
                  ? 'translate-y-0 opacity-100'
                  : '-translate-y-1 opacity-85'
              }`}
            >
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#B7790A]" />
                <div>
                  <p className="text-[11px] font-bold text-[#1D1510]">
                    {progress > 0.48
                      ? 'Lid Unsealed · Pure Aroma'
                      : 'Tamper-Safe Red Seal'}
                  </p>
                  <p className="text-[10px] text-[#6B5847]">
                    {progress > 0.48
                      ? 'Natural golden danedar crystals'
                      : 'Scroll down to twist & open'}
                  </p>
                </div>
              </div>
            </div>

            {/* 3D WebGL Jar Canvas */}
            <div className="relative z-10 min-h-0 w-full flex-1">
              <GheeJarScene scrollProgress={progress} variantId={selectedSize} />
            </div>

            {/* Interactive Spin Hint Pill */}
            <div className="pointer-events-none relative z-20 mt-1 flex shrink-0 items-center gap-1.5 rounded-full border border-[#DFD2B2] bg-[#FFFDF6]/92 px-2.5 py-0.5 text-[10px] font-medium whitespace-nowrap text-[#5D4938] shadow-xs backdrop-blur-sm md:absolute md:bottom-2 md:mt-0 md:px-3.5 md:py-1 md:text-[11px]">
              <RotateCw className="h-3 w-3 text-[#D99B16] md:h-3.5 md:w-3.5" />
              <span className="lg:hidden">Drag jar to spin 360°</span>
              <span className="hidden lg:inline">
                Drag jar to read full nutrition &amp; FSSAI label
              </span>
            </div>
          </div>

          {/* STORY & CONTROLS COLUMN (Bottom compact block on mobile, Left 6-5 cols on tablet/desktop) */}
          <div className="flex shrink-0 flex-col justify-center space-y-2 md:order-1 md:col-span-6 md:space-y-2.5 lg:col-span-5 lg:space-y-3.5">
            {/* Step Progress Pills */}
            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
              {UNSEAL_CHAPTERS.map((ch, idx) => {
                const isActive = idx === activeChapterIndex;
                const jumpVal = (ch.range[0] + ch.range[1]) / 2;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToStage(idx === 0 ? 0 : jumpVal)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide transition-all sm:px-3 sm:py-1 sm:text-[11px] ${
                      isActive
                        ? 'bg-[#6E1D16] text-[#FAF5E8] shadow-xs'
                        : 'bg-[#EDE3C9]/85 text-[#5D4938] hover:bg-[#E4D5B0]'
                    }`}
                  >
                    {idx + 1}.{' '}
                    {idx === 0
                      ? 'Sealed'
                      : idx === 1
                        ? 'Twist'
                        : idx === 2
                          ? 'Open Lid'
                          : 'To Table'}
                  </button>
                );
              })}
            </div>

            {/* Active Story Content */}
            <div className="space-y-1.5 sm:space-y-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D99B16]/40 bg-[#FFF9E8] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#8C5808] uppercase font-mono-ledger sm:px-3.5 sm:py-1 sm:text-[11px]">
                <Sparkles className="h-3 w-3 text-[#D99B16] sm:h-3.5 sm:w-3.5" />
                {activeChapter.eyebrow}
              </div>

              <h1 className="font-serif-editorial whitespace-pre-line text-[1.65rem] leading-[1.05] font-bold tracking-tight text-[#1D1510] sm:text-3xl lg:text-[2.75rem] xl:text-[3.3rem]">
                {activeChapter.title}
              </h1>

              <p className="line-clamp-2 max-w-lg text-xs leading-snug text-[#4C3B2B] md:line-clamp-none md:text-sm md:leading-relaxed lg:text-[15px]">
                {activeChapter.body}
              </p>

              <div className="hidden items-center gap-2 text-xs font-semibold text-[#28402C] md:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#28402C]" />
                <span>{activeChapter.highlight}</span>
              </div>
            </div>

            {/* Variant Selector & Direct CTA */}
            <div className="rounded-2xl border border-[#DFD2B2] bg-[#FFFDF6]/92 p-2.5 shadow-xs backdrop-blur-sm md:p-3 lg:p-4">
              <div className="hidden items-center justify-between gap-2 lg:flex">
                <span className="text-[10px] font-semibold tracking-wider text-[#6A5643] uppercase font-mono-ledger lg:text-[11px]">
                  Inspect Jar Size &amp; Label
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#28402C]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#28402C] lg:text-[11px]">
                  <ShieldCheck className="h-3 w-3" />
                  FSSAI {BRAND_INFO.fssai}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 sm:mt-2 sm:gap-2">
                {(['500ml', '1000ml'] as JarSizeId[]).map((id) => {
                  const v = JAR_VARIANTS[id];
                  const active = selectedSize === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectSize(id)}
                      className={`flex flex-col items-start rounded-xl border px-2.5 py-1.5 text-left transition-all sm:px-3.5 sm:py-2 ${
                        active
                          ? 'border-[#6E1D16] bg-[#6E1D16] text-[#FAF5E8] shadow-sm'
                          : 'border-[#E2D6B8] bg-[#FAF5E8] text-[#1D1510] hover:border-[#D99B16]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="text-xs font-bold sm:text-sm">
                          {v.volumeLabel}
                        </span>
                        <span
                          className={`text-[11px] font-bold sm:text-xs ${
                            active ? 'text-[#F7CE5B]' : 'text-[#6E1D16]'
                          }`}
                        >
                          {v.mrpLabel}
                        </span>
                      </div>
                      <span
                        className={`mt-0.5 text-[10px] sm:text-[11px] ${
                          active ? 'text-[#F3E5CB]' : 'text-[#6D5B4B]'
                        }`}
                      >
                        Net {v.netWeight}
                        <span className="hidden sm:inline"> · {v.servings}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center gap-1.5 sm:mt-2.5 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => onAddToBag(selectedSize)}
                  className="flex-1 rounded-xl bg-[#D99B16] px-3 py-2 text-xs font-bold text-[#1D1510] shadow-xs transition hover:bg-[#E7AA24] active:scale-[0.99] sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  Add {currentVariant.volumeLabel} — {currentVariant.mrpLabel}
                </button>
                {progress < 0.72 ? (
                  <button
                    type="button"
                    onClick={() => jumpToStage(0.75)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#6E1D16]/25 bg-white px-2.5 py-2 text-[11px] font-bold text-[#6E1D16] transition hover:bg-[#F7EFE0] sm:px-3.5 sm:py-2.5 sm:text-xs"
                  >
                    Open Lid
                    <ArrowDown className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </button>
                ) : (
                  <a
                    href="#farm-journey"
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#28402C]/25 bg-white px-2.5 py-2 text-[11px] font-bold text-[#28402C] transition hover:bg-[#EEF4EE] sm:px-3.5 sm:py-2.5 sm:text-xs"
                  >
                    Farm Story
                    <ArrowDown className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Indicator & Lid Open Meter (normal flow, never overlaps) */}
        <div className="relative z-10 mx-auto mt-1.5 flex w-full max-w-7xl shrink-0 items-center justify-between gap-2 px-4 pt-1 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="font-mono-ledger text-[10px] font-semibold text-[#6E1D16] sm:text-[11px]">
              LID UNSEAL: {lidOpenPercent}%
            </span>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#E6DAC0] sm:w-36">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6E1D16] via-[#D99B16] to-[#F2B830] transition-all duration-150"
                style={{ width: `${lidOpenPercent}%` }}
              />
            </div>
          </div>

          <div className="hidden items-center gap-2 font-mono-ledger text-[11px] font-semibold text-[#28402C] xl:flex">
            <span>ORIGIN: {BRAND_INFO.originShort}</span>
          </div>

          <div className="flex items-center gap-1 text-[10px] font-semibold text-[#5B4736] sm:text-xs">
            <MousePointerClick className="h-3 w-3 text-[#6E1D16] sm:h-3.5 sm:w-3.5" />
            <span>
              {progress < 0.82 ? 'Scroll to open lid' : 'Scroll for Farm Story'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
