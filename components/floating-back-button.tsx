"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FloatingBackButton() {
  const router = useRouter();

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Button
        onClick={() => router.push("/")}
        size="icon"
        className="h-11 w-11 rounded-full shadow-lg bg-background/80 backdrop-blur-sm border border-border text-foreground hover:bg-background hover:scale-110 transition-all duration-200"
        variant="outline"
        aria-label="Go back"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>
    </div>
  );
}
