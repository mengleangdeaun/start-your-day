import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/lib/i18n/use-translation";

/** Same colours as the job list in the portal. Nothing for a normal job. */
export function PriorityBadge({ priority }: { priority?: number }) {
  const { t } = useTranslation();
  if (priority === 1) return <Badge variant="warning">{t("careers.jobList.urgent")}</Badge>;
  if (priority === 2) return <Badge variant="destructive">{t("careers.jobList.highPriority")}</Badge>;
  return null;
}
