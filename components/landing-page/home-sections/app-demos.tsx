"use client";

/**
 * "Straight to your doorstep": black band with a torn top edge, the header, a
 * rider photo and a fixed grid of the things we deliver.
 */
import React from "react";
import Image from "next/image";
import photo from "@/assets/landing-page-images/home-hero.svg";
import { SHAPES, Shape } from "@/components/atoms/delivery-shapes";
import { useInView, REVEAL_CSS } from "./sub-sections/demo-shared";

const RED = "#ff0000";
const TILE = "#1c1c1c"; // tile colour; also the shapes' cut-out colour

export default function AppDemos() {
  const [ref, seen] = useInView<HTMLElement>(0.05);

  return (
    <section
      ref={ref}
      id="app-demo"
      aria-labelledby="app-demo-title"
      className={`relative z-10 w-full bg-black px-4 pb-36 pt-16 font-['Lufga'] text-white sm:px-6 md:pt-20 lg:px-8 ${seen ? "rv-in" : ""}`}
    >
      <div className="relative mx-auto max-w-6xl">
        {/* header */}
        <div className="mx-auto max-w-3xl text-center">
          <h2
            id="app-demo-title"
            style={{ "--d": ".1s" } as React.CSSProperties}
            className="rv text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl md:text-8xl"
          >
            Straight to
            <br />
            your{" "}
            <span className="whitespace-nowrap">
              <span
                className="inline-block -rotate-3 rounded-[18px] px-4 pb-2 text-white sm:rounded-[26px] sm:px-6"
                style={{ backgroundColor: RED }}
              >
                doorstep
              </span>
              <span style={{ color: RED }}>.</span>
            </span>
          </h2>
          <p
            style={{ "--d": ".2s" } as React.CSSProperties}
            className="rv mx-auto mt-7 max-w-xl text-[17px] leading-relaxed text-white/60"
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
          className="rv -mx-4 mt-8 flex snap-x snap-mandatory scroll-pl-4 gap-3 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:scroll-pl-6 sm:px-6 md:mt-10 lg:mx-0 lg:grid lg:grid-cols-8 lg:gap-4 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {SHAPES.map((sh) => (
            <li
              key={sh.label}
              className="group flex w-[38vw] max-w-[180px] shrink-0 snap-start flex-col items-center lg:w-auto lg:max-w-none"
            >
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
