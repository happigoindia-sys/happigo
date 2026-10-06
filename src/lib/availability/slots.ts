export type TimeRange = { start: Date; end: Date };

export function rangesOverlap(a: TimeRange, b: TimeRange) {
  return a.start < b.end && b.start < a.end;
}

export type SlotSpec = {
  date: Date;
  openMinute: number;
  closeMinute: number;
  durationMin: number;
  intervalMin: number;
  bufferMin: number;
  isClosed: boolean;
};

export type OccupancyWindow = {
  startsAt: Date;
  endsAt: Date;
};

export function generateCandidateStarts(spec: SlotSpec) {
  if (spec.isClosed) return [];
  const starts: number[] = [];
  for (let m = spec.openMinute; m + spec.durationMin <= spec.closeMinute; m += spec.intervalMin) {
    starts.push(m);
  }
  return starts;
}

export function occupancyWindow(start: Date, durationMin: number, bufferMin: number) {
  const end = new Date(start.getTime() + durationMin * 60_000);
  const bufferEnds = new Date(end.getTime() + bufferMin * 60_000);
  return { startsAt: start, endsAt: end, bufferEndsAt: bufferEnds };
}

export function isFree(
  candidate: OccupancyWindow,
  occupied: OccupancyWindow[],
) {
  return !occupied.some((o) =>
    rangesOverlap(
      { start: candidate.startsAt, end: candidate.endsAt },
      { start: o.startsAt, end: o.endsAt },
    ),
  );
}
