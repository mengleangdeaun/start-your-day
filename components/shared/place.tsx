const isPosition = (place: string) => /^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(place);

interface PlaceProps {
  /** A name, or the "latitude,longitude" the CRM often stores instead */
  at?: string | null;
  /** The "latitude,longitude" of a place that has a name */
  position?: string;
}

export function Place({ at, position = at && isPosition(at) ? at : "" }: PlaceProps) {
  const name = at && !isPosition(at) ? at : "";
  if (!name && !position) return "—";
  return (
    <>
      {name}{" "}
      {position && (
        <a
          href={`https://www.google.com/maps?q=${encodeURIComponent(position)}`}
          target="_blank"
          rel="noreferrer"
          className="text-primary underline-offset-4 hover:underline"
        >
          View on map
        </a>
      )}
    </>
  );
}
