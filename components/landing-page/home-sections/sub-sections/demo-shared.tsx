"use client";

/** Shared bits for the app demo sections: the torn paper edge and a scroll reveal. */
import { useEffect, useRef, useState } from "react";

// same torn edge as the rest of the landing page
export const EDGE_PATH =
  "M0 395V180L18 180L32 175L40 178L75 200L110 211L150 198L165 185L175 177L185 181L220 157L255 146L270 150L290 165L310 175L335 177L350 168L365 157L395 152L410 149L458 150L470 153L530 166L560 170L605 178L630 170L670 176L725 173L735 166L765 170L825 170L840 160L870 138L885 129L920 122L925 120L1400 120L1410 123L1430 121L1605 121L1620 125L1650 127L1665 127L1690 120L1710 120L1722 133L1740 130L1750 120L1915 120L1930 121L2335 121L2342 121L2323 172L2303 187L2320 196L2392 200L2430 193L2462 189L2485 197L2545 210L2576 206V395Z";

/** `color` is the section the edge tears into: the one above (top) or below (bottom). */
export function TornEdge({ position, color }: { position: "top" | "bottom"; color: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 2576 395"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 z-20 block h-12 w-full md:h-20 lg:h-24 ${
        position === "top" ? "-top-px rotate-180" : "-bottom-px"
      }`}
    >
      <path d={EDGE_PATH} fill={color} />
    </svg>
  );
}

/** True once the element has scrolled into view (stays true). */
export function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

/** CSS for `.rv` elements: hidden until the parent gets `.rv-in`; `--d` sets the delay. */
export const REVEAL_CSS = `
  .rv { opacity: 0; transform: translateY(36px); transition: opacity .8s cubic-bezier(.2,.8,.2,1), transform .9s cubic-bezier(.2,.8,.2,1); transition-delay: var(--d, 0s); }
  .rv-in .rv { opacity: 1; transform: none; }
  .rv-phone { opacity: 0; transform: translateY(80px) rotate(-4deg) scale(.94); transition: opacity 1s, transform 1.2s cubic-bezier(.2,.8,.2,1); transition-delay: .25s; }
  .rv-in .rv-phone { opacity: 1; transform: none; }
  .float { animation: demoFloat 6s ease-in-out infinite; }
  @keyframes demoFloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-12px) } }
  @media (prefers-reduced-motion: reduce) {
    .rv, .rv-phone { opacity: 1 !important; transform: none !important; transition: none !important; }
    .float { animation: none; }
  }
`;
