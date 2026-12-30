"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

import { ColorPanel } from "@/components/shared/color-panel";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/use-mobile";
import { DEFAULT_COLOR, PALETTE, parseHex } from "@/lib/color";

// The border marks the chosen one, with a gap that lets any background through. High-contrast mode
// would draw the transparent borders too, so all of them would look chosen.
const swatchClass =
  "flex size-8 shrink-0 cursor-pointer rounded-full border-2 border-transparent p-0.5 data-checked:border-ring forced-colors:not-data-checked:border-[Canvas] data-disabled:cursor-not-allowed data-disabled:opacity-50 pointer-coarse:size-11 pointer-coarse:p-1";

/**
 * The palette plus a custom color, always as `#rrggbb`. Custom opens our own panel from 768px up,
 * and the phone's own color picker below that.
 */
export function ColorPicker({
  id,
  value,
  onChange,
  disabled,
}: {
  id?: string;
  value: string;
  onChange: (color: string) => void;
  disabled?: boolean;
}) {
  const isMobile = useIsMobile();
  const color = parseHex(value) ?? DEFAULT_COLOR;
  const Custom = isMobile ? NativeColor : PanelColor;

  return (
    <div id={id} className="flex flex-wrap items-center gap-1 pointer-coarse:gap-0">
      <RadioGroup
        aria-label="Color"
        value={color}
        onValueChange={(next) => onChange(next)}
        disabled={disabled}
        className="contents"
      >
        {PALETTE.map((swatch) => (
          <Radio.Root
            key={swatch.value}
            value={swatch.value}
            aria-label={swatch.name}
            title={swatch.name}
            className={swatchClass}
          >
            <Fill color={swatch.value} />
          </Radio.Root>
        ))}
      </RadioGroup>
      <Custom
        color={color}
        chosen={!PALETTE.some((swatch) => swatch.value === color)}
        onChange={onChange}
        disabled={disabled}
      />
    </div>
  );
}

interface CustomColorProps {
  color: string;
  /** The color is not one of the palette's. */
  chosen: boolean;
  onChange: (color: string) => void;
  disabled?: boolean;
}

const customLabel = ({ color, chosen }: CustomColorProps) =>
  chosen ? `Custom color: ${color}` : "Custom color";

function PanelColor(props: CustomColorProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            type="button"
            disabled={props.disabled}
            aria-label={customLabel(props)}
            title="Custom color"
            data-checked={props.chosen || undefined}
            className={cn(swatchClass, props.disabled && "opacity-50")}
          />
        }
      >
        <Fill color={props.chosen ? props.color : undefined} />
      </PopoverTrigger>
      <PopoverContent align="end" aria-label="Custom color" className="w-60 gap-3">
        <ColorPanel value={props.color} onChange={props.onChange} onDone={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}

function NativeColor(props: CustomColorProps) {
  return (
    <label
      title="Custom color"
      data-checked={props.chosen || undefined}
      className={cn(
        swatchClass,
        "relative has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        props.disabled && "opacity-50",
      )}
    >
      <Fill color={props.chosen ? props.color : undefined} />
      <input
        type="color"
        value={props.color}
        disabled={props.disabled}
        onChange={(e) => props.onChange(e.target.value)}
        aria-label={customLabel(props)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  );
}

function Fill({ color }: { color?: string }) {
  return (
    <span
      className={cn(
        "flex size-full items-center justify-center rounded-full forced-color-adjust-none",
        !color && "border border-dashed border-muted-foreground text-muted-foreground",
      )}
      style={{ backgroundColor: color }}
    >
      {!color && <PlusIcon aria-hidden className="size-4" />}
    </span>
  );
}
