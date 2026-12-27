import type { Metadata } from "next";
import { getData, getIndex, getSubject } from "@/lib/data";
import { getAllPosts } from "@/lib/posts";
import { mainCount, watchDays, type DiaryEntry } from "@/lib/diary";
import Collection from "./Collection";

export const metadata: Metadata = {
  title: "追番手记",
  description: "凌风的 Bangumi 动画收藏、观看时间线和分集感想。",
};

export default function BangumiPage() {
  const { lastSyncAt, subjects } = getIndex();
  const { user } = getData();
  const notes = new Set(getAllPosts().map(p => p.subjectId));
  const entries: DiaryEntry[] = [];
  let seconds = 0;
  let watched = 0;
  let missing = 0;
  for (const s of subjects) {
    const detail = getSubject(s.id);
    const episodes = detail?.episodes ?? [];
    for (const ep of episodes) {
      if (ep.watchStatus !== 2) continue;
      watched++;
      if (!ep.durationSeconds) missing++;
      seconds += ep.durationSeconds || 0;
    }
    entries.push({
      ...s,
      coverRemote: detail?.coverRemote || s.coverRemote,
      totalEpisodes: mainCount(s, episodes),
      days: watchDays(episodes),
      hasNote: notes.has(s.id) || !!(detail?.comment && !detail.private),
    });
  }
  const sync = new Date(Date.parse(lastSyncAt) + 8 * 3600_000).toISOString().slice(0, 16).replace("T", " ");
  return (
    <Collection entries={entries} nickname={user.nickname} sync={sync}
      totals={{ watched, missing, hours: (seconds / 3600).toFixed(1) }} />
  );
}
