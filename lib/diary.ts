import type { Episode, SubjectSummary } from "./types";

export interface DiaryEntry extends SubjectSummary {
  days: { date: string; episodes: number[] }[];
  hasNote: boolean;
}

// Bangumi 的 total_episodes 可能包含 SP，分集同步只取正片。
export function mainCount(subject: SubjectSummary, episodes: Episode[]) {
  return episodes.filter(ep => ep.type === 0).length || subject.totalEpisodes || 0;
}

export function shanghaiDate(ms: number) {
  return new Date(ms + 8 * 3600_000).toISOString().slice(0, 10);
}

export function watchDays(episodes: Episode[]) {
  const days = new Map<string, number[]>();
  for (const ep of episodes) {
    if (ep.watchStatus !== 2) continue;
    const date = ep.watchedAt && ep.watchedAt > 0 ? shanghaiDate(ep.watchedAt * 1000) : "";
    if (!days.has(date)) days.set(date, []);
    days.get(date)!.push(ep.ep ?? ep.sort);
  }
  return Array.from(days, ([date, episodes]) => ({ date, episodes }));
}

export function episodeRanges(episodes: number[]) {
  const ranges: [number, number][] = [];
  for (const n of episodes.slice().sort((a, b) => a - b)) {
    const last = ranges.at(-1);
    if (last && n === last[1] + 1) last[1] = n;
    else ranges.push([n, n]);
  }
  return ranges.map(([low, high]) => low === high ? low : `${low}–${high}`).join("、");
}

export function progressLabel(s: SubjectSummary) {
  if (s.collectionType === 2) return s.totalEpisodes ? `全 ${s.totalEpisodes} 话 · 已看完` : "已看完";
  if (s.collectionType === 1) return s.totalEpisodes ? `全 ${s.totalEpisodes} 话` : "待开播";
  return `EP. ${s.epStatus} / ${s.totalEpisodes || "?"}`;
}
