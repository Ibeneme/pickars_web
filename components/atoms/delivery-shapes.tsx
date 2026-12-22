/**
 * Big colourful shapes, each with something Pickars riders deliver cut out
 * of it (food, clothes, documents, phones…). Used by the "Straight to your
 * doorstep" section (as a sliding row) and the footer (as a grid).
 */
import React from "react";
import {
  Hamburger,
  FileText,
  Shirt,
  Smartphone,
  Laptop,
  Pizza,
  Gift,
  ShoppingBasket,
} from "lucide-react";

export type ShapeKind = "square" | "circle" | "tag" | "pill";

// things Pickars riders deliver: shape, colour and the item cut out of it
export const SHAPES: {
  kind: ShapeKind;
  color: string;
  Icon: React.ElementType;
  label: string;
}[] = [
  { kind: "square", color: "#ffc21a", Icon: Hamburger, label: "Food" },
  { kind: "circle", color: "#3d7bff", Icon: Shirt, label: "Clothes" },
  { kind: "tag", color: "#ff5a2a", Icon: FileText, label: "Documents" },
  { kind: "circle", color: "#7c6cff", Icon: Smartphone, label: "Phones" },
  { kind: "square", color: "#2fc46b", Icon: Laptop, label: "Laptops" },
  { kind: "pill", color: "#ff8fc8", Icon: Gift, label: "Gifts" },
  { kind: "tag", color: "#ffc21a", Icon: Pizza, label: "Pizza" },
  {
    kind: "circle",
    color: "#2fc46b",
    Icon: ShoppingBasket,
    label: "Groceries",
  },
];

/** One big shape with an item cut out of it (the icon is drawn in the background colour). */
export function Shape({
  kind,
  color,
  Icon,
  size,
  cutColor,
}: {
  kind: ShapeKind;
  color: string;
  Icon: React.ElementType;
  size: string;
  /** colour of the background behind the shape, used for the cut-out icon */
  cutColor: string;
}) {
  const glyph = (
    <Icon
      className="h-[46%] w-[46%]"
      strokeWidth={2.6}
      style={{ color: cutColor }}
    />
  );
  if (kind === "tag") {
    // square with an arrow point on the right, like a price tag
    return (
      <div
        className={`relative grid aspect-[1.22] ${size} shrink-0 place-items-center`}
      >
        <svg
          viewBox="0 0 122 100"
          className="absolute inset-0 h-full w-full"
          aria-hidden
        >
          <path
            d="M8 0H86C89 0 91.6 1.4 93.4 3.8L120 44C122.4 47.6 122.4 52.4 120 56L93.4 96.2C91.6 98.6 89 100 86 100H8C3.6 100 0 96.4 0 92V8C0 3.6 3.6 0 8 0Z"
            fill={color}
          />
        </svg>
        <span className="relative -ml-[18%] grid h-full w-full place-items-center">
          {glyph}
        </span>
      </div>
    );
  }
  const shape =
    kind === "circle"
      ? "aspect-square rounded-full"
      : kind === "pill"
        ? "aspect-[1.5] rounded-full"
        : "aspect-square rounded-[16%]";
  return (
    <div
      className={`grid ${size} ${shape} shrink-0 place-items-center`}
      style={{ backgroundColor: color }}
    >
      {glyph}
    </div>
  );
}

/** A row of the shapes drifting slowly to the left, on repeat. */
export function DeliveryShapesMarquee({
  cutColor,
  className = "",
}: {
  cutColor: string;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden>
      <div className="ds-drift flex w-max gap-3 sm:gap-5">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 gap-3 sm:gap-5">
            {SHAPES.map((s) => (
              <Shape
                key={`${copy}-${s.label}`}
                kind={s.kind}
                color={s.color}
                Icon={s.Icon}
                cutColor={cutColor}
                size="h-[104px] sm:h-[150px] lg:h-[180px]"
              />
            ))}
          </div>
        ))}
      </div>
      <style>{`
        .ds-drift { animation: dsDrift 40s linear infinite; }
        @keyframes dsDrift { to { transform: translateX(-50%) } }
        @media (prefers-reduced-motion: reduce) { .ds-drift { animation: none; } }
      `}</style>
    </div>
  );
}
