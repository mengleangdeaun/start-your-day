import { Badge } from "@/components/ui/badge";
import { DifficultyLevel, difficultyConfig } from "../types/quiz";

export function DifficultyBadge({ difficulty }: { difficulty?: DifficultyLevel }) {
  const config = difficulty && difficultyConfig[difficulty];
  if (!config) return <span className="text-muted-foreground">—</span>;
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
