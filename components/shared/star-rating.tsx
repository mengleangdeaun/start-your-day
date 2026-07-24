import React, { useState } from "react";
import { Star } from "lucide-react";

interface StarRatingProps {
  value: number;
  onChange: (val: number) => void;
}

export function StarRating({ value, onChange }: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const activeValue = hoverValue !== null ? hoverValue : value;

  const handleStarClick = (starIndex: number, isHalf: boolean) => {
    const val = starIndex + (isHalf ? 0.5 : 1.0);
    onChange(val);
  };

  const handleStarHover = (starIndex: number, isHalf: boolean) => {
    const val = starIndex + (isHalf ? 0.5 : 1.0);
    setHoverValue(val);
  };

  const handleMouseLeave = () => {
    setHoverValue(null);
  };

  return (
    <div 
      className="flex items-center gap-1"
      onMouseLeave={handleMouseLeave}
    >
      {Array.from({ length: 5 }).map((_, index) => {
        const starNum = index + 1;
        const isFull = activeValue >= starNum;
        const isHalf = activeValue === starNum - 0.5;

        return (
          <div 
            key={index} 
            className="relative h-6 w-6 cursor-pointer select-none group transition-transform active:scale-90"
          >
            {/* Background Empty Star */}
            <Star className="h-6 w-6 text-muted-foreground/30 fill-transparent absolute inset-0" />
            
            {/* Foreground Fill Star */}
            {isFull && (
              <Star className="h-6 w-6 text-amber-500 fill-amber-500 absolute inset-0 animate-in fade-in zoom-in-75 duration-100" />
            )}
            {isHalf && (
              <div className="absolute inset-0 overflow-hidden w-[50%]">
                <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
              </div>
            )}

            {/* Click/Hover target regions */}
            <div className="absolute inset-0 flex z-10">
              {/* Left half (0.5 value) */}
              <div 
                className="w-1/2 h-full cursor-pointer" 
                onClick={() => handleStarClick(index, true)}
                onMouseEnter={() => handleStarHover(index, true)}
              />
              {/* Right half (1.0 value) */}
              <div 
                className="w-1/2 h-full cursor-pointer" 
                onClick={() => handleStarClick(index, false)}
                onMouseEnter={() => handleStarHover(index, false)}
              />
            </div>
          </div>
        );
      })}
      <span className="ml-2 font-mono text-xs font-semibold text-amber-600 dark:text-amber-400 min-w-[24px] text-right">
        {activeValue.toFixed(1)}
      </span>
    </div>
  );
}
