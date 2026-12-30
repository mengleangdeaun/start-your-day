import { ActivityPhoto } from "@/app/(shell)/activity/components/activity-photo";
import { Place } from "@/components/shared/place";
import { formatClock, type ReportEvent } from "../report";
import { EventStatus } from "./event-status";

interface DayEventsProps {
  events: ReportEvent[];
  onShowPhoto: (photos: string[], index: number) => void;
}

/** What someone did in a day, in order */
export function DayEvents({ events, onShowPhoto }: DayEventsProps) {
  return (
    <ol className="space-y-3">
      {events.map((event) => (
        <li key={event.id} className="flex gap-4">
          <span className="w-18 shrink-0 text-muted-foreground tabular-nums">{formatClock(event.time)}</span>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium wrap-break-word">{event.label || "—"}</span>
              {event.status && <EventStatus event={event} />}
            </div>
            {event.note && <p className="whitespace-pre-wrap wrap-break-word">{event.note}</p>}
            {(event.place || event.position) && (
              <p className="text-muted-foreground wrap-break-word">
                <Place at={event.place} position={event.position || undefined} />
              </p>
            )}
            {event.photos.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {event.photos.map((url, index) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => onShowPhoto(event.photos, index)}
                    aria-label={`Photo ${index + 1} of ${event.label}`}
                    className="size-14 overflow-hidden rounded-lg bg-secondary"
                  >
                    <ActivityPhoto src={url} alt="" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
