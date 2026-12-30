"use client";

import { Slider } from "@base-ui/react/slider";
import { useId, useRef, useState } from "react";

import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { hexToHsv, type Hsv, hsvToHex, parseHex } from "@/lib/color";

/** The custom part of `ColorPicker`: a square for saturation and brightness, a hue slider and the code. */
export function ColorPanel({
  value,
  onChange,
  onDone,
}: {
  /** `#rrggbb` */
  value: string;
  onChange: (color: string) => void;
  onDone: () => void;
}) {
  // Kept apart from the code, which forgets the hue at gray and black and would jump the slider to red.
  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const errorId = useId();

  const pick = (next: Hsv) => {
    setHsv(next);
    setDraft(null);
    setInvalid(false);
    onChange(hsvToHex(next));
  };

  const type = (text: string) => {
    setDraft(text);
    setInvalid(false);
    const hex = parseHex(text);
    // A short code waits until typing ends: `#0d9` is also the start of `#0d9488`.
    if (hex && text.trim().length >= 6) {
      setHsv(hexToHsv(hex, hsv.h));
      onChange(hex);
    }
  };

  const finishTyping = () => {
    if (draft === null) return true;
    const hex = parseHex(draft);
    if (hex) pick(hexToHsv(hex, hsv.h));
    else setInvalid(true);
    return hex !== null;
  };

  return (
    <>
      <ColorArea hsv={hsv} onPick={pick} />
      <Slider.Root value={Math.round(hsv.h)} max={360} onValueChange={(h) => pick({ ...hsv, h })}>
        <Slider.Control className="flex h-4 cursor-pointer touch-none items-center select-none pointer-coarse:h-11">
          <Slider.Track className="color-hue h-3 w-full rounded-full">
            <Slider.Thumb
              aria-label="Hue"
              className="color-thumb"
              style={{ backgroundColor: hsvToHex({ h: hsv.h, s: 100, v: 100 }) }}
            />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
      <div className="flex items-center gap-2">
        <span
          className="size-9 shrink-0 rounded-lg forced-color-adjust-none pointer-coarse:size-11"
          style={{ backgroundColor: value }}
        />
        <Input
          value={draft ?? value}
          onChange={(e) => type(e.target.value)}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={finishTyping}
          onKeyDown={(e) => {
            if (e.key === "Enter" && finishTyping()) onDone();
          }}
          aria-label="Color code"
          aria-invalid={invalid}
          aria-describedby={invalid ? errorId : undefined}
          autoComplete="off"
          spellCheck={false}
          className="flex-1 tabular-nums"
        />
      </div>
      {invalid && <FieldError id={errorId}>Use a code like #0d9488.</FieldError>}
    </>
  );
}

const ARROWS: Record<string, [saturation: number, brightness: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

const percent = (value: number) => Math.min(100, Math.max(0, value));

function ColorArea({ hsv, onPick }: { hsv: Hsv; onPick: (hsv: Hsv) => void }) {
  const thumb = useRef<HTMLDivElement>(null);
  const saturation = Math.round(hsv.s);
  const brightness = Math.round(hsv.v);

  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    onPick({
      h: hsv.h,
      s: percent(((e.clientX - box.left) / box.width) * 100),
      v: percent(100 - ((e.clientY - box.top) / box.height) * 100),
    });
  };

  return (
    <div
      data-slot="color-area"
      className="color-area relative h-36 cursor-crosshair touch-none rounded-sm select-none"
      style={{ backgroundColor: hsvToHex({ h: hsv.h, s: 100, v: 100 }) }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        // Keeps the focus on the thumb, so the arrow keys work after a click.
        e.preventDefault();
        thumb.current?.focus({ preventScroll: true });
        e.currentTarget.setPointerCapture(e.pointerId);
        follow(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) follow(e);
      }}
    >
      <div
        ref={thumb}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={saturation}
        aria-valuetext={`Saturation ${saturation}%, brightness ${brightness}%`}
        className="color-thumb absolute -translate-1/2"
        style={{ left: `${hsv.s}%`, top: `${100 - hsv.v}%`, backgroundColor: hsvToHex(hsv) }}
        onKeyDown={(e) => {
          const arrow = ARROWS[e.key];
          if (!arrow) return;
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          onPick({
            h: hsv.h,
            s: percent(saturation + arrow[0] * step),
            v: percent(brightness + arrow[1] * step),
          });
        }}
      />
    </div>
  );
}
