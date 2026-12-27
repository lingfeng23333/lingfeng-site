import { test } from "node:test";
import assert from "node:assert/strict";
import type { Episode, SubjectSummary } from "../lib/types";
import { episodeRanges, mainCount, progressLabel, watchDays } from "../lib/diary";

const subject: SubjectSummary = {
  id: 9, name: "Example", nameCn: "", cover: "", epStatus: 0, totalEpisodes: 3,
  rate: 0, collectionType: 2,
};

const episode: Episode = {
  id: 1, type: 0, ep: 1, sort: 1, name: "", nameCn: "", airdate: "2016-05-01",
  watchStatus: 2, watchedAt: Date.parse("2026-08-10T16:05:00Z") / 1000,
};

test("正片总数排除 SP，缺失分集时沿用条目总数", () => {
  assert.equal(mainCount(subject, [episode, { ...episode, type: 1 }]), 1);
  assert.equal(mainCount(subject, []), 3);
});

test("看过状态优先于空进度，想看不显示虚假观看进度", () => {
  assert.equal(progressLabel(subject), "全 3 话 · 已看完");
  assert.equal(progressLabel({ ...subject, collectionType: 1 }), "全 3 话");
  assert.equal(progressLabel({ ...subject, collectionType: 3, epStatus: 1 }), "EP. 1 / 3");
});

test("北京时间分组，未标记及未知时间不会误用播出日期", () => {
  assert.deepEqual(watchDays([
    episode, { ...episode, ep: 4 }, { ...episode, watchStatus: 0 },
    { ...episode, ep: null, sort: 6, watchedAt: 0 },
  ]), [{ date: "2026-08-11", episodes: [1, 4] }, { date: "", episodes: [6] }]);
  assert.equal(episodeRanges([5, 2, 1, 7, 4]), "1–2、4–5、7");
});
