"use client";

/**
 * "Straight to your doorstep": black band with a torn top edge, the header, a
 * rider photo and a fixed grid of the things we deliver.
 */
import React from "react";
import Image from "next/image";
import photo from "@/assets/landing-page-images/home-hero.svg";
import { SHAPES, Shape } from "@/components/atoms/delivery-shapes";
import {
  TornEdge,
  useInView,
  REVEAL_CSS,
  EDGE_PATH,
} from "./sub-sections/demo-shared";

const RED = "#ff0000";
const TILE = "#1c1c1c"; // tile colour; also the shapes' cut-out colour

export default function AppDemos() {
  const [ref, seen] = useInView<HTMLElement>(0.05);

  return (
    <section
      ref={ref}
      id="app-demo"
      aria-labelledby="app-demo-title"
      className={`relative z-10 mt-10 w-full bg-black px-4 pb-36 pt-16 font-['Lufga'] text-white sm:px-6 md:pt-20 lg:px-8 ${seen ? "rv-in" : ""}`}
    >
      {/* torn black edge rising out of the top of the section */}
      <svg
        aria-hidden="true"
        viewBox="0 0 2576 395"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-[calc(100%-1px)] z-20 block h-12 w-full md:h-20 lg:h-24"
      >
        <path d={EDGE_PATH} fill="#000" />
      </svg>
      <TornEdge position="bottom" color="#ffffff" />

      <div className="relative mx-auto max-w-6xl">
        {/* header */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="rv inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/70">
            The delivery journey
          </p>
          <h2
            id="app-demo-title"
            style={{ "--d": ".1s" } as React.CSSProperties}
            className="rv mt-6 text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl md:text-8xl"
          >
            Straight to your doorstep<span style={{ color: RED }}>.</span>
          </h2>
          <p
            style={{ "--d": ".2s" } as React.CSSProperties}
            className="rv mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/55"
          >
            Five simple steps in the Pickars app: book a rider, get matched,
            track it live, call your rider, and get it delivered.
          </p>
        </div>

        {/* rider photo */}
        <div
          style={{ "--d": ".3s" } as React.CSSProperties}
          className="rv relative mt-14 md:mt-16"
        >
          <div className="relative h-[360px] overflow-hidden rounded-[32px] sm:h-[480px] lg:h-[620px] lg:rounded-[40px]">
            <Image
              src={photo}
              alt="A Pickars rider packing a customer's order into his delivery box"
              fill
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="object-cover object-[40%_30%]"
            />
          </div>
        </div>

        {/* things we deliver: a fixed grid of shapes under the photo */}
        <ul
          aria-label="Things we deliver"
          style={{ "--d": ".4s" } as React.CSSProperties}
          className="rv mt-8 grid grid-cols-4 gap-2.5 sm:gap-4 md:mt-10 lg:grid-cols-8"
        >
          {SHAPES.map((sh) => (
            <li key={sh.label} className="group flex flex-col items-center">
              <div
                className="grid aspect-square w-full place-items-center rounded-[22px] transition-colors duration-300 sm:rounded-[28px]"
                style={{ backgroundColor: TILE }}
              >
                <div className="flex h-full w-full items-center justify-center transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:rotate-[-4deg]">
                  <Shape
                    kind={sh.kind}
                    color={sh.color}
                    Icon={sh.Icon}
                    cutColor={TILE}
                    size={
                      sh.kind === "tag" || sh.kind === "pill"
                        ? "h-[50%]"
                        : "h-[64%]"
                    }
                  />
                </div>
              </div>
              <span className="mt-2.5 text-[12px] font-semibold text-white/55 sm:text-[14px]">
                {sh.label}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <style>{REVEAL_CSS}</style>
    </section>
  );
}
