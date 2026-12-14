import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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

interface HeadlineFlight {
  chapterIndex: number;
  title: string;
  start: number;
  end: number;
}

const INITIAL_TITLE = 'Sealed at Our Farm.\nScroll to Open Lid.';

// 5 discrete stops: 0 = initial sealed prompt, 1..4 = the 4 chapters completed one scroll at a time
const STEP_TARGETS = [0.0, 0.22, 0.46, 0.70, 0.94] as const;

const HEADLINE_FLIGHTS: HeadlineFlight[] = [
  {
    chapterIndex: 0,
    title: UNSEAL_CHAPTERS[0].title, // Purest Golden Heritage. Farm to Your Kitchen.
    start: 0.03,
    end: 0.22,
  },
  {
    chapterIndex: 1,
    title: UNSEAL_CHAPTERS[1].title, // Unscrew Tradition. Zero Preservatives Inside.
    start: 0.24,
    end: 0.46,
  },
  {
    chapterIndex: 2,
    title: UNSEAL_CHAPTERS[2].title, // Rich Danedar Grains. Warm Nutty Fragrance.
    start: 0.48,
    end: 0.70,
  },
  {
    chapterIndex: 3,
    title: UNSEAL_CHAPTERS[3].title, // Honest Batch Purity. Ready for Your Home.
    start: 0.72,
    end: 0.93,
  },
];

interface CharBox {
  cx: number;
  cy: number;
}

interface FlightGeometry {
  stageWidth: number;
  stageHeight: number;
  mouthX: number;
  mouthY: number;
  headlineCenterX: number;
  headlineCenterY: number;
  chars: CharBox[];
  isDesktop: boolean;
}

interface ParsedChar {
  char: string;
  charIndex: number;
}

interface ParsedWord {
  word: string;
  chars: ParsedChar[];
}

function parseLinesAndChars(text: string): {
  lines: ParsedWord[][];
  totalChars: number;
} {
  let charIndex = 0;
  const lines = text.split('\n').map((line) =>
    line.split(' ').map((word) => ({
      word,
      chars: Array.from(word).map((ch) => ({
        char: ch,
        charIndex: charIndex++,
      })),
    }))
  );
  return { lines, totalChars: charIndex };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBackSoft(t: number): number {
  const c1 = 1.15;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export const UnsealHeroStage: React.FC<UnsealHeroStageProps> = ({
  selectedSize,
  onSelectSize,
  onAddToBag,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const jarMouthRef = useRef<HTMLDivElement | null>(null);
  const headlineBoxRef = useRef<HTMLDivElement | null>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const stepRef = useRef<number>(0);
  const progressRef = useRef<number>(0);
  const animFrameRef = useRef<number>(0);
  const isAnimatingRef = useRef<boolean>(false);
  const cooldownUntilRef = useRef<number>(0);

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);
  const [velocity, setVelocity] = useState<number>(0);
  const [geometry, setGeometry] = useState<FlightGeometry | null>(null);

  const animateToStep = (nextStep: number, instant = false) => {
    const clampedStep = Math.max(0, Math.min(4, nextStep));
    const targetP = STEP_TARGETS[clampedStep];
    stepRef.current = clampedStep;
    setStepIndex(clampedStep);

    cancelAnimationFrame(animFrameRef.current);

    if (instant) {
      isAnimatingRef.current = false;
      progressRef.current = targetP;
      setProgress(targetP);
      setVelocity(0);
      return;
    }

    const startP = progressRef.current;
    const dist = Math.abs(targetP - startP);
    if (dist < 0.001) {
      isAnimatingRef.current = false;
      progressRef.current = targetP;
      setProgress(targetP);
      setVelocity(0);
      return;
    }

    const duration = Math.max(680, Math.min(1150, dist * 3900));
    const startTime = performance.now();
    isAnimatingRef.current = true;

    const frame = (now: number) => {
      const u = clamp01((now - startTime) / duration);
      const eased = easeInOutCubic(u);
      const nextP = startP + (targetP - startP) * eased;
      const vel = Math.sin(u * Math.PI);

      progressRef.current = nextP;
      setProgress(nextP);
      setVelocity(vel);

      if (u < 1) {
        animFrameRef.current = requestAnimationFrame(frame);
      } else {
        isAnimatingRef.current = false;
        progressRef.current = targetP;
        setProgress(targetP);
        setVelocity(0);
      }
    };

    animFrameRef.current = requestAnimationFrame(frame);
  };

  // Discrete 4-scroll step controller (1 scroll = 1 chapter, releases cleanly after Step 4)
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStepped = false;
    let wasBelowHero = window.scrollY > 24;
    let isReplaying = false;

    const isAtHero = () => window.scrollY <= 12;

    const handleScroll = () => {
      if (window.scrollY > 24) {
        wasBelowHero = true;
        isReplaying = false;
      } else if (window.scrollY <= 12 && wasBelowHero) {
        wasBelowHero = false;
        if (!isReplaying) {
          // Returning from below the hero: catch cleanly on Step 4 (4. To Table)
          // so the visitor takes 4 upward scrolls back through 3 -> 2 -> 1 -> 0
          cooldownUntilRef.current = performance.now() + 700;
          if (stepRef.current < 4) {
            animateToStep(4, true);
          }
        }
        isReplaying = false;
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (!isAtHero()) return;
      if (Math.abs(e.deltaY) < 4) return;

      const now = performance.now();
      const scrollingDown = e.deltaY > 0;

      // Keep page anchored during active transition or momentum cooldown
      if (isAnimatingRef.current || now < cooldownUntilRef.current) {
        e.preventDefault();
        return;
      }

      if (scrollingDown) {
        if (stepRef.current < 4) {
          e.preventDefault();
          cooldownUntilRef.current = now + 1050;
          animateToStep(stepRef.current + 1);
        }
        // When step === 4, do not preventDefault -> naturally scrolls to Farm Story below!
      } else {
        if (stepRef.current > 0) {
          e.preventDefault();
          cooldownUntilRef.current = now + 1050;
          animateToStep(stepRef.current - 1);
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStepped = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isAtHero() || e.touches.length !== 1) return;

      const now = performance.now();
      const dx = e.touches[0].clientX - touchStartX;
      const dy = touchStartY - e.touches[0].clientY; // dy > 0 = swiping down page

      // Allow horizontal 3D jar spin drag without blocking
      if (Math.abs(dx) > Math.abs(dy) * 1.1 && Math.abs(dx) > 10) {
        return;
      }

      if (isAnimatingRef.current || now < cooldownUntilRef.current) {
        e.preventDefault();
        return;
      }

      if (dy > 18) {
        if (stepRef.current < 4) {
          e.preventDefault();
          if (!touchStepped) {
            touchStepped = true;
            cooldownUntilRef.current = now + 1000;
            animateToStep(stepRef.current + 1);
          }
        }
      } else if (dy < -18) {
        if (stepRef.current > 0) {
          e.preventDefault();
          if (!touchStepped) {
            touchStepped = true;
            cooldownUntilRef.current = now + 1000;
            animateToStep(stepRef.current - 1);
          }
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isAtHero()) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const now = performance.now();
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        if (stepRef.current < 4) {
          e.preventDefault();
          if (!isAnimatingRef.current && now >= cooldownUntilRef.current) {
            cooldownUntilRef.current = now + 950;
            animateToStep(stepRef.current + 1);
          }
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (stepRef.current > 0) {
          e.preventDefault();
          if (!isAnimatingRef.current && now >= cooldownUntilRef.current) {
            cooldownUntilRef.current = now + 950;
            animateToStep(stepRef.current - 1);
          }
        }
      }
    };

    const handleReplay = () => {
      isReplaying = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      cooldownUntilRef.current = performance.now() + 600;
      animateToStep(0);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('grf:replay-unseal', handleReplay);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('grf:replay-unseal', handleReplay);
    };
  }, []);

  // Determine current headline state: initial, letter-by-letter flight, or settled
  const headlineState = useMemo(() => {
    for (let i = 0; i < HEADLINE_FLIGHTS.length; i++) {
      const f = HEADLINE_FLIGHTS[i];
      if (progress > f.start && progress < f.end) {
        const t = clamp01((progress - f.start) / (f.end - f.start));
        const prevTitle = i === 0 ? INITIAL_TITLE : HEADLINE_FLIGHTS[i - 1].title;
        return {
          mode: 'flying' as const,
          incomingTitle: f.title,
          outgoingTitle: prevTitle,
          t,
          chapterIndex: f.chapterIndex,
        };
      }
    }

    let landedIndex = -1;
    for (let i = 0; i < HEADLINE_FLIGHTS.length; i++) {
      if (progress >= HEADLINE_FLIGHTS[i].end) {
        landedIndex = i;
      }
    }

    if (landedIndex === -1) {
      return {
        mode: 'settled' as const,
        title: INITIAL_TITLE,
        chapterIndex: 0,
      };
    }

    return {
      mode: 'settled' as const,
      title: HEADLINE_FLIGHTS[landedIndex].title,
      chapterIndex: HEADLINE_FLIGHTS[landedIndex].chapterIndex,
    };
  }, [progress]);

  const activeChapter = UNSEAL_CHAPTERS[headlineState.chapterIndex];
  const currentVariant = JAR_VARIANTS[selectedSize];

  const activeDisplayTitle =
    headlineState.mode === 'flying'
      ? headlineState.incomingTitle
      : headlineState.title;

  const parsedIncoming = useMemo(
    () => parseLinesAndChars(activeDisplayTitle),
    [activeDisplayTitle]
  );

  const parsedOutgoing = useMemo(
    () =>
      headlineState.mode === 'flying'
        ? parseLinesAndChars(headlineState.outgoingTitle)
        : null,
    [headlineState]
  );

  // Measure exact coordinates of the jar mouth and every single target character span
  useLayoutEffect(() => {
    const measure = () => {
      const stage = stickyRef.current;
      const mouthEl = jarMouthRef.current;
      const headEl = headlineBoxRef.current;
      if (!stage || !mouthEl || !headEl) return;

      const stageRect = stage.getBoundingClientRect();
      const mouthRect = mouthEl.getBoundingClientRect();
      const headRect = headEl.getBoundingClientRect();

      const chars: CharBox[] = [];
      for (let i = 0; i < parsedIncoming.totalChars; i++) {
        const span = charRefs.current[i];
        if (!span) {
          chars.push({
            cx: headRect.left - stageRect.left + headRect.width / 2,
            cy: headRect.top - stageRect.top + headRect.height / 2,
          });
        } else {
          const r = span.getBoundingClientRect();
          chars.push({
            cx: r.left - stageRect.left + r.width / 2,
            cy: r.top - stageRect.top + r.height / 2,
          });
        }
      }

      setGeometry({
        stageWidth: stageRect.width,
        stageHeight: stageRect.height,
        mouthX: mouthRect.left - stageRect.left + mouthRect.width / 2,
        mouthY: mouthRect.top - stageRect.top + mouthRect.height / 2,
        headlineCenterX: headRect.left - stageRect.left + headRect.width / 2,
        headlineCenterY: headRect.top - stageRect.top + headRect.height / 2,
        chars,
        isDesktop: window.innerWidth >= 768,
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (stickyRef.current) ro.observe(stickyRef.current);
    if (headlineBoxRef.current) ro.observe(headlineBoxRef.current);
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [selectedSize, parsedIncoming]);

  const jumpToChapter = (targetStep: number) => {
    if (window.scrollY > 12) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    cooldownUntilRef.current = performance.now() + 500;
    animateToStep(targetStep);
  };

  const lidOpenPercent = Math.round(
    Math.max(0, Math.min(100, ((progress - 0.14) / 0.68) * 100))
  );

  const mouthDropOffset = clamp01((progress - 0.32) / 0.5) * 26;

  const getCharProgress = (charIdx: number, total: number, flightT: number) => {
    const staggerSpan = 0.44;
    const duration = 1 - staggerSpan;
    const normIdx = total <= 1 ? 0 : charIdx / (total - 1);
    return clamp01((flightT - normIdx * staggerSpan) / duration);
  };

  // Build flying letter-by-letter nodes bursting out in ALL 360° directions & converging into <h1>
  let flyingLayer: React.ReactNode = null;
  if (headlineState.mode === 'flying' && geometry) {
    const { t, chapterIndex } = headlineState;
    const total = parsedIncoming.totalChars;
    const startX = geometry.mouthX;
    const startY = geometry.mouthY + mouthDropOffset;
    const burstGlow = Math.sin(t * Math.PI);

    const clampX = (val: number) =>
      Math.max(22, Math.min(geometry.stageWidth - 22, val));
    const clampY = (val: number) =>
      Math.max(70, Math.min(geometry.stageHeight - 38, val));

    flyingLayer = (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        <div
          style={{
            left: startX,
            top: startY,
            opacity: burstGlow * 0.65,
            transform: `translate(-50%, -50%) scale(${0.65 + burstGlow * 0.55})`,
            background:
              'radial-gradient(circle, rgba(242,184,48,0.52) 0%, rgba(217,155,22,0.18) 45%, transparent 72%)',
          }}
          className="absolute h-52 w-52 rounded-full blur-xl sm:h-72 sm:w-72"
        />

        {parsedIncoming.lines.flatMap((words) =>
          words.flatMap((w) =>
            w.chars.map((item) => {
              const ct = getCharProgress(item.charIndex, total, t);
              if (ct <= 0.005 || ct >= 0.995) return null;

              const target = geometry.chars[item.charIndex];
              if (!target) return null;

              const goldenAngle =
                item.charIndex * 2.3999632 + chapterIndex * 1.15;
              const dirX = Math.cos(goldenAngle);
              const dirY = Math.sin(goldenAngle);

              const r1 = geometry.isDesktop
                ? 210 + (item.charIndex % 5) * 44
                : 105 + (item.charIndex % 4) * 24;
              const r2 = geometry.isDesktop
                ? 115 + (item.charIndex % 4) * 32
                : 62 + (item.charIndex % 3) * 20;

              const c1x = clampX(startX + dirX * r1);
              const c1y = clampY(startY + dirY * r1);
              const c2x = clampX(target.cx + dirX * r2);
              const c2y = clampY(target.cy + dirY * r2);

              const u = easeInOutCubic(ct);
              const inv = 1 - u;
              const x =
                inv * inv * inv * startX +
                3 * inv * inv * u * c1x +
                3 * inv * u * u * c2x +
                u * u * u * target.cx;
              const y =
                inv * inv * inv * startY +
                3 * inv * inv * u * c1y +
                3 * inv * u * u * c2y +
                u * u * u * target.cy;

              const scale = 0.16 + 0.84 * easeOutBackSoft(ct);
              const spinSign = item.charIndex % 2 === 0 ? 1 : -1;
              const tilt =
                Math.sin(ct * Math.PI) * (1 - ct) * spinSign * 26;
              const alpha = Math.min(1, ct * 5.2);
              const goldenPeak = Math.sin(ct * Math.PI);

              const blurPx = goldenPeak * (0.55 + velocity * 2.4);
              const stretchX = 1 + goldenPeak * (0.06 + velocity * 0.16);
              const stretchY = 1 - goldenPeak * (0.04 + velocity * 0.06);

              const echoCt = Math.max(0, ct - 0.055);
              const echoU = easeInOutCubic(echoCt);
              const echoInv = 1 - echoU;
              const echoX =
                echoInv * echoInv * echoInv * startX +
                3 * echoInv * echoInv * echoU * c1x +
                3 * echoInv * echoU * echoU * c2x +
                echoU * echoU * echoU * target.cx;
              const echoY =
                echoInv * echoInv * echoInv * startY +
                3 * echoInv * echoInv * echoU * c1y +
                3 * echoInv * echoU * echoU * c2y +
                echoU * echoU * echoU * target.cy;

              return (
                <React.Fragment key={`fly-${item.charIndex}`}>
                  {goldenPeak > 0.25 && (
                    <span
                      style={{
                        transform: `translate3d(${echoX}px, ${echoY}px, 0) translate(-50%, -50%) scale(${
                          scale * 0.92
                        }) rotate(${tilt}deg)`,
                        opacity: alpha * goldenPeak * (0.28 + velocity * 0.18),
                        color: '#F2B830',
                        filter: 'blur(2.4px)',
                        willChange: 'transform, opacity',
                      }}
                      className="font-serif-editorial absolute top-0 left-0 inline-block text-[1.5rem] leading-[1.06] font-bold tracking-[-0.02em] sm:text-[1.95rem] lg:text-[2.45rem] xl:text-[2.85rem]"
                    >
                      {item.char}
                    </span>
                  )}
                  <span
                    style={{
                      transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${
                        scale * stretchX
                      }, ${scale * stretchY}) rotate(${tilt}deg)`,
                      opacity: alpha,
                      color:
                        ct < 0.42
                          ? '#D99B16'
                          : ct < 0.76
                            ? '#7A2416'
                            : '#1D1510',
                      filter:
                        blurPx > 0.25
                          ? `blur(${blurPx.toFixed(2)}px)`
                          : 'none',
                      textShadow: `0 4px ${Math.round(
                        18 * goldenPeak
                      )}px rgba(242, 184, 48, ${0.78 * goldenPeak})`,
                      willChange: 'transform, opacity, filter',
                    }}
                    className="font-serif-editorial absolute top-0 left-0 inline-block text-[1.5rem] leading-[1.06] font-bold tracking-[-0.02em] sm:text-[1.95rem] lg:text-[2.45rem] xl:text-[2.85rem]"
                  >
                    {item.char}
                  </span>
                </React.Fragment>
              );
            })
          )
        )}
      </div>
    );
  }

  const scrollCueText =
    stepIndex === 0
      ? 'Scroll 1 / 4 · Reveal Seal'
      : stepIndex === 1
        ? 'Scroll 2 / 4 · Twist Lid'
        : stepIndex === 2
          ? 'Scroll 3 / 4 · Open Lid'
          : stepIndex === 3
            ? 'Scroll 4 / 4 · To Table'
            : 'Scroll down for Farm Story';

  return (
    <section
      id="unseal-stage"
      ref={sectionRef}
      className="relative h-[100dvh] min-h-[100svh] w-full bg-[#FAF5E8]"
    >
      <div
        ref={stickyRef}
        className="relative flex h-full w-full flex-col justify-between overflow-hidden pt-16 pb-3 md:pt-22 md:pb-6"
      >
        {/* Deeper moody amber spotlight backdrop around the jar */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at 66% 42%, rgba(168, 102, 12, ${
              0.22 + progress * 0.16
            }) 0%, rgba(56, 30, 10, 0.12) 34%, rgba(250, 245, 232, 0) 70%)`,
          }}
        />
        <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 max-w-full rounded-full bg-[#B86E10]/12 blur-3xl sm:h-96 sm:w-96" />

        {/* Flying Letter-by-Letter Aroma Layer */}
        {flyingLayer}

        {/* Main Content Grid / Flex Column constrained inside 100dvh */}
        <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col justify-evenly gap-1.5 px-4 sm:gap-3 sm:px-6 md:grid md:grid-cols-12 md:items-center md:gap-5 lg:gap-8 lg:px-10">
          {/* 3D JAR STAGE (Top flex-1 on mobile, Right 6-7 cols on tablet/desktop) */}
          <div className="relative flex min-h-[175px] w-full flex-1 flex-col items-center justify-center sm:min-h-[210px] md:order-2 md:col-span-6 md:h-full md:max-h-[70vh] lg:col-span-7 lg:max-h-[72vh]">
            {/* Jar Mouth Origin Anchor (where emerging letters stream out from) */}
            <div
              ref={jarMouthRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-[30%] left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 md:top-[36%]"
            />

            {/* Desktop Luxury Champagne Seal Pill */}
            <div
              className={`pointer-events-none absolute top-2 left-2 z-20 hidden rounded-2xl border border-[#C89D3C]/45 bg-[#FFFDF8]/78 px-4 py-2.5 text-[#2D1B0E] shadow-[0_10px_28px_rgba(68,42,10,0.08)] backdrop-blur-md transition-all duration-500 lg:block ${
                progress > 0.45
                  ? 'translate-y-0 opacity-100'
                  : '-translate-y-1 opacity-90'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C89D3C]/45 bg-[#FAF0CC]/80">
                  <Award className="h-3.5 w-3.5 text-[#8A5608]" />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-wide text-[#1D1510]">
                    {progress > 0.48
                      ? 'Lid Unsealed · Pure Aroma'
                      : 'Tamper-Safe Red Seal'}
                  </p>
                  <p className="text-[10px] text-[#6B543E]">
                    {progress > 0.48
                      ? 'Natural golden danedar crystals'
                      : 'Scroll step by step to unseal'}
                  </p>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute top-3 right-3 z-20 hidden items-center gap-2 lg:flex">
              <span className="h-[1px] w-6 bg-[#B98B38]/60" />
              <span className="font-mono-ledger text-[10px] font-semibold tracking-[0.2em] text-[#7A5928] uppercase">
                Megaldodi · 12.1°N
              </span>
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
            {/* Step Progress Pills (1. Sealed, 2. Twist, 3. Open Lid, 4. To Table) */}
            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
              {UNSEAL_CHAPTERS.map((ch, idx) => {
                const targetStep = idx + 1;
                const isActive =
                  stepIndex === 0
                    ? idx === 0
                    : idx === headlineState.chapterIndex;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(targetStep)}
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
              <div className="flex items-center gap-2.5">
                <span className="hidden h-[1px] w-6 bg-[#C89D3C]/70 sm:inline-block" />
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C89D3C]/45 bg-[#FFF9E8]/90 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.16em] text-[#7F4D06] uppercase font-mono-ledger shadow-[0_2px_10px_rgba(200,157,60,0.12)] transition-all duration-300 sm:px-3.5 sm:py-1 sm:text-[10.5px]">
                  <Sparkles className="h-3 w-3 text-[#C89014] sm:h-3.5 sm:w-3.5" />
                  {activeChapter.eyebrow}
                </div>
              </div>

              {/* Letter-by-Letter Landing Target Box */}
              <div ref={headlineBoxRef} className="relative">
                <h1
                  key={activeDisplayTitle}
                  aria-label={activeDisplayTitle.replace('\n', ' ')}
                  className="font-serif-editorial text-[1.5rem] leading-[1.06] font-bold tracking-[-0.02em] text-[#1D1510] sm:text-[1.95rem] lg:text-[2.45rem] xl:text-[2.85rem]"
                >
                  {parsedIncoming.lines.map((words, lIdx) => (
                    <span key={`line-${lIdx}`} className="block">
                      {words.map((w, wIdx) => (
                        <React.Fragment key={`word-${lIdx}-${wIdx}`}>
                          <span className="inline-block whitespace-nowrap">
                            {w.chars.map((item) => {
                              const landed =
                                headlineState.mode === 'settled' ||
                                getCharProgress(
                                  item.charIndex,
                                  parsedIncoming.totalChars,
                                  headlineState.t
                                ) >= 0.995;

                              return (
                                <span
                                  key={`ch-${item.charIndex}`}
                                  ref={(el) => {
                                    charRefs.current[item.charIndex] = el;
                                  }}
                                  style={{
                                    opacity: landed ? 1 : 0,
                                  }}
                                  className="inline-block transition-opacity duration-75"
                                >
                                  {item.char}
                                </span>
                              );
                            })}
                          </span>
                          {wIdx < words.length - 1 && ' '}
                        </React.Fragment>
                      ))}
                    </span>
                  ))}
                </h1>

                {/* Outgoing Previous Headline Dissolving Letter-by-Letter Softly */}
                {headlineState.mode === 'flying' && parsedOutgoing && (
                  <div
                    aria-hidden="true"
                    className="font-serif-editorial pointer-events-none absolute inset-0 text-[1.5rem] leading-[1.06] font-bold tracking-[-0.02em] text-[#1D1510] sm:text-[1.95rem] lg:text-[2.45rem] xl:text-[2.85rem]"
                  >
                    {parsedOutgoing.lines.map((words, lIdx) => (
                      <span key={`out-line-${lIdx}`} className="block">
                        {words.map((w, wIdx) => (
                          <React.Fragment key={`out-w-${lIdx}-${wIdx}`}>
                            <span className="inline-block whitespace-nowrap">
                              {w.chars.map((item) => {
                                const outDelay =
                                  (item.charIndex /
                                    Math.max(1, parsedOutgoing.totalChars - 1)) *
                                  0.18;
                                const fadeT = clamp01(
                                  (headlineState.t - outDelay) / 0.24
                                );
                                return (
                                  <span
                                    key={`out-ch-${item.charIndex}`}
                                    style={{
                                      opacity: Math.max(0, 1 - fadeT),
                                      transform: `translateY(${
                                        -fadeT * 10
                                      }px) scale(${1 - fadeT * 0.1})`,
                                      filter:
                                        fadeT > 0.08
                                          ? `blur(${(fadeT * 2.6).toFixed(2)}px)`
                                          : 'none',
                                    }}
                                    className="inline-block"
                                  >
                                    {item.char}
                                  </span>
                                );
                              })}
                            </span>
                            {wIdx < words.length - 1 && ' '}
                          </React.Fragment>
                        ))}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <p className="line-clamp-2 max-w-lg text-xs leading-snug text-[#4C3B2B] transition-opacity duration-300 md:line-clamp-none md:text-sm md:leading-relaxed lg:text-[15px]">
                {activeChapter.body}
              </p>

              <div className="hidden items-center gap-2 text-xs font-semibold text-[#28402C] transition-opacity duration-300 md:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#28402C]" />
                <span>{activeChapter.highlight}</span>
              </div>
            </div>

            {/* Variant Selector & Direct CTA */}
            <div className="rounded-2xl border border-[#C89D3C]/35 bg-[#FFFDF8]/92 p-2.5 ring-1 ring-[#D99B16]/12 shadow-[0_14px_38px_rgba(52,28,8,0.08)] backdrop-blur-md md:p-3 lg:p-4">
              <div className="hidden items-center justify-between gap-2 lg:flex">
                <span className="text-[10px] font-semibold tracking-[0.16em] text-[#6A5643] uppercase font-mono-ledger lg:text-[10.5px]">
                  Select Harvest Vessel
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#28402C]/20 bg-[#28402C]/8 px-2.5 py-0.5 text-[10px] font-semibold text-[#28402C] lg:text-[10.5px]">
                  <ShieldCheck className="h-3 w-3" />
                  FSSAI {BRAND_INFO.fssai}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 sm:gap-2 lg:mt-2.5">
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
                          ? 'border-[#5B1510] bg-gradient-to-br from-[#5E1610] to-[#3B0C08] text-[#FAF5E8] shadow-[0_8px_20px_rgba(94,22,16,0.22)] ring-1 ring-[#D99B16]/35'
                          : 'border-[#E2D6B8] bg-[#FAF5E8]/85 text-[#1D1510] hover:border-[#C89D3C]'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="text-xs font-bold sm:text-sm">
                          {v.volumeLabel}
                        </span>
                        <span
                          className={`text-[11px] font-bold sm:text-xs ${
                            active ? 'text-[#F5CE6B]' : 'text-[#6E1D16]'
                          }`}
                        >
                          {v.mrpLabel}
                        </span>
                      </div>
                      <span
                        className={`mt-0.5 text-[10px] sm:text-[11px] ${
                          active ? 'text-[#EEDCC0]' : 'text-[#6D5B4B]'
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
                  className="btn-gold-sheen flex-1 rounded-xl bg-gradient-to-r from-[#C68915] via-[#E1A825] to-[#C88B14] px-3 py-2 text-xs font-bold text-[#1D1510] shadow-[inset_0_1px_0_rgba(255,248,214,0.5),0_10px_24px_rgba(160,104,12,0.22)] transition hover:brightness-105 active:scale-[0.99] sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  Add {currentVariant.volumeLabel} — {currentVariant.mrpLabel}
                </button>
                {stepIndex < 4 ? (
                  <button
                    type="button"
                    onClick={() => jumpToChapter(Math.min(4, stepIndex + 1))}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#6E1D16]/25 bg-white px-2.5 py-2 text-[11px] font-bold text-[#6E1D16] transition hover:bg-[#F7EFE0] sm:px-3.5 sm:py-2.5 sm:text-xs"
                  >
                    {stepIndex < 3 ? 'Next Step' : 'Open Lid'}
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

        {/* Bottom Scroll Indicator & Lid Open Meter */}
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
            <span>{scrollCueText}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
