import React, {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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

const jarScenePromise = import('./GheeJarScene').then((mod) => ({
  default: mod.GheeJarScene,
}));
const LazyGheeJarScene = React.lazy(() => jarScenePromise);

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

function titleForStep(step: number): string {
  if (step <= 0) return INITIAL_TITLE;
  const idx = Math.min(HEADLINE_FLIGHTS.length - 1, step - 1);
  return HEADLINE_FLIGHTS[idx].title;
}

type FlightDirection = 'forward' | 'reverse';

interface StepTransition {
  key: number;
  startP: number;
  targetP: number;
  fromStep: number;
  toStep: number;
  direction: FlightDirection;
  flyingTitle: string;
  restingTitle: string;
  chapterIndex: number;
  duration: number;
}

interface StepState {
  stepIndex: number;
  transition: StepTransition | null;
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

  const dockedCharRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const flyCharRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const outgoingCharRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mouthGlowRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const lidMeterTextRef = useRef<HTMLSpanElement | null>(null);
  const lidMeterFillRef = useRef<HTMLDivElement | null>(null);
  const sealBadgeRef = useRef<HTMLDivElement | null>(null);
  const sealBadgeTitleRef = useRef<HTMLParagraphElement | null>(null);
  const sealBadgeSubRef = useRef<HTMLParagraphElement | null>(null);

  const stepRef = useRef<number>(0);
  const progressRef = useRef<number>(0);
  const animFrameRef = useRef<number>(0);
  const isAnimatingRef = useRef<boolean>(false);
  const cooldownUntilRef = useRef<number>(0);
  const transitionSeqRef = useRef<number>(0);
  const geometryRef = useRef<FlightGeometry | null>(null);
  const badgeOpenStateRef = useRef<boolean>(false);

  const [stepState, setStepState] = useState<StepState>({
    stepIndex: 0,
    transition: null,
  });
  const [showPrepNotice, setShowPrepNotice] = useState<boolean>(true);

  useEffect(() => {
    const maxTimer = window.setTimeout(() => {
      setShowPrepNotice(false);
    }, 200);
    return () => window.clearTimeout(maxTimer);
  }, []);

  const handleJarReady = useCallback(() => {
    setShowPrepNotice(false);
  }, []);

  const stepIndex = stepState.stepIndex;
  const activeTransition = stepState.transition;
  const isTransitioning = activeTransition !== null;

  const updateDomTelemetry = (nextP: number) => {
    if (spotlightRef.current) {
      spotlightRef.current.style.opacity = String(
        Math.min(1, 0.62 + nextP * 0.38)
      );
    }

    const lidOpenPercent = Math.round(
      Math.max(0, Math.min(100, ((nextP - 0.14) / 0.68) * 100))
    );
    if (lidMeterTextRef.current) {
      lidMeterTextRef.current.textContent = `LID UNSEAL: ${lidOpenPercent}%`;
    }
    if (lidMeterFillRef.current) {
      lidMeterFillRef.current.style.transform = `scaleX(${
        lidOpenPercent / 100
      })`;
    }

    const isOpen = nextP > 0.48;
    if (badgeOpenStateRef.current !== isOpen) {
      badgeOpenStateRef.current = isOpen;
      if (sealBadgeRef.current) {
        sealBadgeRef.current.style.opacity = nextP > 0.45 ? '1' : '0.9';
        sealBadgeRef.current.style.transform =
          nextP > 0.45 ? 'translate3d(0, 0, 0)' : 'translate3d(0, -4px, 0)';
      }
      if (sealBadgeTitleRef.current) {
        sealBadgeTitleRef.current.textContent = isOpen
          ? 'Lid Unsealed · Pure Aroma'
          : 'Tamper-Safe Red Seal';
      }
      if (sealBadgeSubRef.current) {
        sealBadgeSubRef.current.textContent = isOpen
          ? 'Natural golden danedar crystals'
          : 'Scroll step by step to unseal';
      }
    }
  };

  const animateToStep = (nextStep: number, instant = false) => {
    const prevStep = stepRef.current;
    const clampedStep = Math.max(0, Math.min(4, nextStep));
    const targetP = STEP_TARGETS[clampedStep];
    stepRef.current = clampedStep;

    cancelAnimationFrame(animFrameRef.current);

    const startP = progressRef.current;
    const dist = Math.abs(targetP - startP);

    if (instant || dist < 0.001) {
      isAnimatingRef.current = false;
      progressRef.current = targetP;
      updateDomTelemetry(targetP);
      setStepState({ stepIndex: clampedStep, transition: null });
      return;
    }

    const direction: FlightDirection =
      clampedStep >= prevStep ? 'forward' : 'reverse';
    const flyingStep = direction === 'forward' ? clampedStep : prevStep;
    const restingStep = direction === 'forward' ? prevStep : clampedStep;
    const stepDelta = Math.max(1, Math.abs(clampedStep - prevStep));
    const duration = stepDelta === 1 ? 720 : 880;
    const nextSeq = ++transitionSeqRef.current;

    isAnimatingRef.current = true;

    setStepState({
      stepIndex: clampedStep,
      transition: {
        key: nextSeq,
        startP,
        targetP,
        fromStep: prevStep,
        toStep: clampedStep,
        direction,
        flyingTitle: titleForStep(flyingStep),
        restingTitle: titleForStep(restingStep),
        chapterIndex: Math.max(0, clampedStep - 1),
        duration,
      },
    });
  };

  // Discrete 4-scroll step controller (1 scroll = 1 chapter, strict mobile touch-lock until Step 4)
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStepped = false;
    let touchStartedAtHero = window.scrollY <= 12;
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
          // Returning from below hero: catch cleanly on Step 4 (4. To Table)
          // so the visitor takes 4 upward scrolls back through 3 -> 2 -> 1 -> 0
          cooldownUntilRef.current = performance.now() + 450;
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

      // Keep page anchored during active transition or trackpad inertia cooldown
      if (isAnimatingRef.current || now < cooldownUntilRef.current) {
        e.preventDefault();
        return;
      }

      if (scrollingDown) {
        if (stepRef.current < 4) {
          e.preventDefault();
          cooldownUntilRef.current = now + 850;
          animateToStep(stepRef.current + 1);
        }
      } else {
        if (stepRef.current > 0) {
          e.preventDefault();
          cooldownUntilRef.current = now + 850;
          animateToStep(stepRef.current - 1);
        }
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStepped = false;
      touchStartedAtHero = isAtHero();
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (!touchStartedAtHero || !isAtHero()) return;

      const now = performance.now();
      const dx = e.touches[0].clientX - touchStartX;
      const dy = touchStartY - e.touches[0].clientY; // dy > 0 = finger sliding UP (scrolling down page)

      // Horizontal drag spins the 3D jar cleanly
      if (Math.abs(dx) > Math.abs(dy) * 1.15 && Math.abs(dx) > 8) {
        return;
      }

      // While locked on steps 0..3 or transitioning, never allow vertical page scroll
      const mustLockStage = stepRef.current < 4 || isAnimatingRef.current;
      const tryingRewindAtTop = stepRef.current > 0 && dy < -3;

      if (mustLockStage || tryingRewindAtTop) {
        if (e.cancelable) {
          e.preventDefault();
        }
      }

      if (isAnimatingRef.current || now < cooldownUntilRef.current || touchStepped) {
        return;
      }

      if (dy > 16 && stepRef.current < 4) {
        touchStepped = true;
        cooldownUntilRef.current = now + 520;
        animateToStep(stepRef.current + 1);
      } else if (dy < -16 && stepRef.current > 0) {
        touchStepped = true;
        cooldownUntilRef.current = now + 520;
        animateToStep(stepRef.current - 1);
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
            cooldownUntilRef.current = now + 800;
            animateToStep(stepRef.current + 1);
          }
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (stepRef.current > 0) {
          e.preventDefault();
          if (!isAnimatingRef.current && now >= cooldownUntilRef.current) {
            cooldownUntilRef.current = now + 800;
            animateToStep(stepRef.current - 1);
          }
        }
      }
    };

    const handleReplay = () => {
      isReplaying = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      cooldownUntilRef.current = performance.now() + 550;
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

  const activeChapterIndex = Math.max(0, stepIndex - 1);
  const activeChapter = UNSEAL_CHAPTERS[activeChapterIndex];
  const currentVariant = JAR_VARIANTS[selectedSize];

  const mainTitle = activeTransition
    ? activeTransition.flyingTitle
    : titleForStep(stepIndex);

  const parsedMain = useMemo(() => parseLinesAndChars(mainTitle), [mainTitle]);

  const parsedOverlay = useMemo(
    () =>
      activeTransition
        ? parseLinesAndChars(activeTransition.restingTitle)
        : null,
    [activeTransition]
  );

  dockedCharRefs.current.length = parsedMain.totalChars;
  flyCharRefs.current.length = parsedMain.totalChars;
  outgoingCharRefs.current.length = parsedOverlay
    ? parsedOverlay.totalChars
    : 0;

  // Measure target letter coordinates on mount/resize/step change without per-frame React state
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
      for (let i = 0; i < parsedMain.totalChars; i++) {
        const span = dockedCharRefs.current[i];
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

      geometryRef.current = {
        stageWidth: stageRect.width,
        stageHeight: stageRect.height,
        mouthX: mouthRect.left - stageRect.left + mouthRect.width / 2,
        mouthY: mouthRect.top - stageRect.top + mouthRect.height / 2,
        headlineCenterX: headRect.left - stageRect.left + headRect.width / 2,
        headlineCenterY: headRect.top - stageRect.top + headRect.height / 2,
        chars,
        isDesktop: window.innerWidth >= 768,
      };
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
  }, [selectedSize, parsedMain]);

  // 60fps imperative DOM letter-flight & WebGL ref driver (ZERO React re-renders per frame)
  useLayoutEffect(() => {
    updateDomTelemetry(progressRef.current);

    if (!activeTransition) {
      for (let i = 0; i < parsedMain.totalChars; i++) {
        const dockedEl = dockedCharRefs.current[i];
        if (dockedEl) dockedEl.style.opacity = '1';
      }
      return;
    }

    const total = parsedMain.totalChars;
    const outTotal = parsedOverlay ? parsedOverlay.totalChars : 0;
    const {
      key: runKey,
      startP,
      targetP,
      direction,
      chapterIndex,
      duration,
    } = activeTransition;

    const getCharProgress = (charIdx: number, flightT: number) => {
      const staggerSpan = 0.44;
      const spanDur = 1 - staggerSpan;
      const normIdx = total <= 1 ? 0 : charIdx / (total - 1);
      return clamp01((flightT - normIdx * staggerSpan) / spanDur);
    };

    const applyFrameStyles = (u: number) => {
      const easedU = easeInOutCubic(u);
      const nextP = startP + (targetP - startP) * easedU;
      const vel = Math.sin(u * Math.PI);
      const t = direction === 'forward' ? easedU : 1 - easedU;

      progressRef.current = nextP;
      updateDomTelemetry(nextP);

      const geom = geometryRef.current;
      if (!geom) return;

      const mouthDropOffset = clamp01((nextP - 0.32) / 0.5) * 26;
      const startX = geom.mouthX;
      const startY = geom.mouthY + mouthDropOffset;

      if (mouthGlowRef.current) {
        const burstGlow = Math.sin(t * Math.PI);
        mouthGlowRef.current.style.opacity = String(burstGlow * 0.65);
        mouthGlowRef.current.style.transform = `translate3d(${startX}px, ${startY}px, 0) translate(-50%, -50%) scale(${
          0.65 + burstGlow * 0.55
        })`;
      }

      const clampX = (val: number) =>
        Math.max(22, Math.min(geom.stageWidth - 22, val));
      const clampY = (val: number) =>
        Math.max(70, Math.min(geom.stageHeight - 38, val));

      // Update incoming/returning 360-degree letter trajectories using GPU transforms only
      for (let i = 0; i < total; i++) {
        const flyEl = flyCharRefs.current[i];
        const dockedEl = dockedCharRefs.current[i];
        const ct = getCharProgress(i, t);

        if (ct >= 0.985) {
          if (dockedEl) dockedEl.style.opacity = '1';
          if (flyEl) flyEl.style.opacity = '0';
          continue;
        }

        if (dockedEl) dockedEl.style.opacity = '0';
        if (!flyEl) continue;

        if (ct <= 0.005) {
          flyEl.style.opacity = '0';
          continue;
        }

        const target = geom.chars[i];
        if (!target) {
          flyEl.style.opacity = '0';
          continue;
        }

        const goldenAngle = i * 2.3999632 + chapterIndex * 1.15;
        const dirX = Math.cos(goldenAngle);
        const dirY = Math.sin(goldenAngle);

        const r1 = geom.isDesktop ? 205 + (i % 5) * 42 : 95 + (i % 4) * 22;
        const r2 = geom.isDesktop ? 110 + (i % 4) * 30 : 56 + (i % 3) * 18;

        const c1x = clampX(startX + dirX * r1);
        const c1y = clampY(startY + dirY * r1);
        const c2x = clampX(target.cx + dirX * r2);
        const c2y = clampY(target.cy + dirY * r2);

        const cu = easeInOutCubic(ct);
        const inv = 1 - cu;
        const x =
          inv * inv * inv * startX +
          3 * inv * inv * cu * c1x +
          3 * inv * cu * cu * c2x +
          cu * cu * cu * target.cx;
        const y =
          inv * inv * inv * startY +
          3 * inv * inv * cu * c1y +
          3 * inv * cu * cu * c2y +
          cu * cu * cu * target.cy;

        const scale = 0.22 + 0.78 * easeOutBackSoft(ct);
        const spinSign = i % 2 === 0 ? 1 : -1;
        const tilt = Math.sin(ct * Math.PI) * (1 - ct) * spinSign * 24;
        const alpha = Math.min(1, ct * 5.2);
        const goldenPeak = Math.sin(ct * Math.PI);
        const stretchX = 1 + goldenPeak * (0.05 + vel * 0.14);
        const stretchY = 1 - goldenPeak * (0.03 + vel * 0.05);

        flyEl.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${
          scale * stretchX
        }, ${scale * stretchY}) rotate(${tilt}deg)`;
        flyEl.style.opacity = String(alpha);
        flyEl.style.color =
          ct < 0.42 ? '#D99B16' : ct < 0.76 ? '#7A2416' : '#1D1510';
      }

      // Dissolve/materialize underlying headline characters smoothly with pure opacity + transform
      for (let i = 0; i < outTotal; i++) {
        const outEl = outgoingCharRefs.current[i];
        if (!outEl) continue;
        const outDelay = (i / Math.max(1, outTotal - 1)) * 0.18;
        const fadeT = clamp01((t - outDelay) / 0.24);
        outEl.style.opacity = String(Math.max(0, 1 - fadeT));
        outEl.style.transform = `translate3d(0, ${-fadeT * 10}px, 0) scale(${
          1 - fadeT * 0.08
        })`;
      }
    };

    applyFrameStyles(0);

    const startTime = performance.now();
    const tick = (now: number) => {
      if (transitionSeqRef.current !== runKey) return;
      const u = clamp01((now - startTime) / duration);
      applyFrameStyles(u);

      if (u < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        isAnimatingRef.current = false;
        progressRef.current = targetP;
        updateDomTelemetry(targetP);
        setStepState((prev) =>
          prev.transition && prev.transition.key === runKey
            ? { stepIndex: prev.stepIndex, transition: null }
            : prev
        );
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [activeTransition, parsedMain, parsedOverlay]);

  const jumpToChapter = (targetStep: number) => {
    if (window.scrollY > 12) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    cooldownUntilRef.current = performance.now() + 450;
    animateToStep(targetStep);
  };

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

  const lockHeroTouch = stepIndex < 4 || isTransitioning;

  return (
    <section
      id="unseal-stage"
      ref={sectionRef}
      style={{
        touchAction: lockHeroTouch ? 'none' : 'pan-y',
        overscrollBehaviorY: 'contain',
      }}
      className="relative h-[100dvh] min-h-[100svh] w-full bg-[#FAF5E8]"
    >
      <div
        ref={stickyRef}
        className="relative flex h-full w-full flex-col justify-between overflow-hidden pt-16 pb-3 md:pt-22 md:pb-6"
      >
        {/* Deeper moody amber spotlight backdrop around the jar (opacity-only compositor layer) */}
        <div
          ref={spotlightRef}
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: 0.62,
            background:
              'radial-gradient(circle at 66% 42%, rgba(168, 102, 12, 0.34) 0%, rgba(56, 30, 10, 0.14) 36%, rgba(250, 245, 232, 0) 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 max-w-full rounded-full sm:h-96 sm:w-96"
          style={{
            background:
              'radial-gradient(circle, rgba(184, 110, 16, 0.14) 0%, transparent 70%)',
          }}
        />

        {/* Flying Letter-by-Letter Aroma Layer (60fps GPU-composited transforms, no blur passes) */}
        {isTransitioning && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
          >
            <div
              ref={mouthGlowRef}
              style={{
                opacity: 0,
                background:
                  'radial-gradient(circle, rgba(242,184,48,0.52) 0%, rgba(217,155,22,0.18) 45%, transparent 72%)',
                willChange: 'transform, opacity',
              }}
              className="absolute top-0 left-0 h-56 w-56 rounded-full sm:h-72 sm:w-72"
            />

            {parsedMain.lines.flatMap((words) =>
              words.flatMap((w) =>
                w.chars.map((item) => (
                  <span
                    key={`fly-${activeTransition.key}-${item.charIndex}`}
                    ref={(el) => {
                      flyCharRefs.current[item.charIndex] = el;
                    }}
                    style={{
                      opacity: 0,
                      willChange: 'transform, opacity',
                    }}
                    className="font-serif-editorial absolute top-0 left-0 inline-block text-[1.5rem] leading-[1.06] font-bold tracking-[-0.02em] sm:text-[1.95rem] lg:text-[2.45rem] xl:text-[2.85rem]"
                  >
                    {item.char}
                  </span>
                ))
              )
            )}
          </div>
        )}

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
              ref={sealBadgeRef}
              style={{
                opacity: 0.9,
                transform: 'translate3d(0, -4px, 0)',
              }}
              className="pointer-events-none absolute top-2 left-2 z-20 hidden rounded-2xl border border-[#C89D3C]/45 bg-[#FFFDF8]/88 px-4 py-2.5 text-[#2D1B0E] shadow-[0_10px_28px_rgba(68,42,10,0.08)] transition-[transform,opacity] duration-300 lg:block"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#C89D3C]/45 bg-[#FAF0CC]/80">
                  <Award className="h-3.5 w-3.5 text-[#8A5608]" />
                </span>
                <div>
                  <p
                    ref={sealBadgeTitleRef}
                    className="text-[11px] font-bold tracking-wide text-[#1D1510]"
                  >
                    Tamper-Safe Red Seal
                  </p>
                  <p
                    ref={sealBadgeSubRef}
                    className="text-[10px] text-[#6B543E]"
                  >
                    Scroll step by step to unseal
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
              {showPrepNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4"
                >
                  <div className="inline-flex max-w-[290px] items-center gap-2.5 rounded-full border border-[#C89D3C]/45 bg-[#FFFDF8]/92 px-4 py-2 text-center shadow-[0_10px_26px_rgba(68,42,10,0.08)] sm:max-w-sm">
                    <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#D99B16]" />
                    <span className="font-serif-editorial text-sm font-semibold tracking-wide text-[#4A1812] sm:text-base">
                      Wait a moment — pure golden ghee is getting prepared…
                    </span>
                  </div>
                </div>
              )}
              <Suspense fallback={null}>
                <LazyGheeJarScene
                  scrollProgress={STEP_TARGETS[stepIndex]}
                  progressRef={progressRef}
                  variantId={selectedSize}
                  touchAction={lockHeroTouch ? 'none' : 'pan-y'}
                  onFirstFrame={handleJarReady}
                />
              </Suspense>
            </div>

            {/* Interactive Spin Hint Pill */}
            <div className="pointer-events-none relative z-20 mt-1 flex shrink-0 items-center gap-1.5 rounded-full border border-[#DFD2B2] bg-[#FFFDF6]/96 px-2.5 py-0.5 text-[10px] font-medium whitespace-nowrap text-[#5D4938] shadow-xs md:absolute md:bottom-2 md:mt-0 md:px-3.5 md:py-1 md:text-[11px]">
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
                  stepIndex === 0 ? idx === 0 : idx === activeChapterIndex;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToChapter(targetStep)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide transition-colors sm:px-3 sm:py-1 sm:text-[11px] ${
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
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C89D3C]/45 bg-[#FFF9E8]/92 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.16em] text-[#7F4D06] uppercase font-mono-ledger shadow-[0_2px_10px_rgba(200,157,60,0.12)] sm:px-3.5 sm:py-1 sm:text-[10.5px]">
                  <Sparkles className="h-3 w-3 text-[#C89014] sm:h-3.5 sm:w-3.5" />
                  {activeChapter.eyebrow}
                </div>
              </div>

              {/* Letter-by-Letter Landing Target Box */}
              <div ref={headlineBoxRef} className="relative">
                <h1
                  key={mainTitle}
                  aria-label={mainTitle.replace('\n', ' ')}
                  className="font-serif-editorial text-[1.5rem] leading-[1.06] font-bold tracking-[-0.02em] text-[#1D1510] sm:text-[1.95rem] lg:text-[2.45rem] xl:text-[2.85rem]"
                >
                  {parsedMain.lines.map((words, lIdx) => (
                    <span key={`line-${lIdx}`} className="block">
                      {words.map((w, wIdx) => (
                        <React.Fragment key={`word-${lIdx}-${wIdx}`}>
                          <span className="inline-block whitespace-nowrap">
                            {w.chars.map((item) => (
                              <span
                                key={`ch-${item.charIndex}`}
                                ref={(el) => {
                                  dockedCharRefs.current[item.charIndex] = el;
                                }}
                                style={{
                                  opacity:
                                    isTransitioning &&
                                    activeTransition.direction === 'forward'
                                      ? 0
                                      : 1,
                                }}
                                className="inline-block"
                              >
                                {item.char}
                              </span>
                            ))}
                          </span>
                          {wIdx < words.length - 1 && ' '}
                        </React.Fragment>
                      ))}
                    </span>
                  ))}
                </h1>

                {/* Underlying / Outgoing Headline dissolving or materializing via GPU opacity & transform */}
                {isTransitioning && parsedOverlay && (
                  <div
                    key={`overlay-${activeTransition.key}`}
                    aria-hidden="true"
                    className="font-serif-editorial pointer-events-none absolute inset-0 text-[1.5rem] leading-[1.06] font-bold tracking-[-0.02em] text-[#1D1510] sm:text-[1.95rem] lg:text-[2.45rem] xl:text-[2.85rem]"
                  >
                    {parsedOverlay.lines.map((words, lIdx) => (
                      <span key={`out-line-${lIdx}`} className="block">
                        {words.map((w, wIdx) => (
                          <React.Fragment key={`out-w-${lIdx}-${wIdx}`}>
                            <span className="inline-block whitespace-nowrap">
                              {w.chars.map((item) => (
                                <span
                                  key={`out-ch-${item.charIndex}`}
                                  ref={(el) => {
                                    outgoingCharRefs.current[item.charIndex] =
                                      el;
                                  }}
                                  style={{
                                    opacity:
                                      activeTransition.direction === 'forward'
                                        ? 1
                                        : 0,
                                    willChange: 'transform, opacity',
                                  }}
                                  className="inline-block"
                                >
                                  {item.char}
                                </span>
                              ))}
                            </span>
                            {wIdx < words.length - 1 && ' '}
                          </React.Fragment>
                        ))}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <p className="line-clamp-2 max-w-lg text-xs leading-snug text-[#4C3B2B] md:line-clamp-none md:text-sm md:leading-relaxed lg:text-[15px]">
                {activeChapter.body}
              </p>

              <div className="hidden items-center gap-2 text-xs font-semibold text-[#28402C] md:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#28402C]" />
                <span>{activeChapter.highlight}</span>
              </div>
            </div>

            {/* Variant Selector & Direct CTA */}
            <div className="rounded-2xl border border-[#C89D3C]/35 bg-[#FFFDF8]/96 p-2.5 ring-1 ring-[#D99B16]/12 shadow-[0_14px_38px_rgba(52,28,8,0.08)] md:p-3 lg:p-4">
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
                      className={`flex flex-col items-start rounded-xl border px-2.5 py-1.5 text-left transition-colors sm:px-3.5 sm:py-2 ${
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
            <span
              ref={lidMeterTextRef}
              className="font-mono-ledger text-[10px] font-semibold text-[#6E1D16] sm:text-[11px]"
            >
              LID UNSEAL: 0%
            </span>
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#E6DAC0] sm:w-36">
              <div
                ref={lidMeterFillRef}
                style={{ transform: 'scaleX(0)' }}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#6E1D16] via-[#D99B16] to-[#F2B830]"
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
