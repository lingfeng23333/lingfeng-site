"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  ArrowDownWideNarrow, ArrowRight, BookOpenText, ChevronDown, Dices, Grid2x2, History,
  Search, SearchX, Star, X, Clock3, Check, CirclePlay, Bookmark, Layers, Pause, Ban,
} from "lucide-react";
import CoverImage from "@/components/CoverImage";
import { collectionLabels } from "@/lib/format";
import { episodeRanges, progressLabel, shanghaiDate, type DiaryEntry } from "@/lib/diary";
import Coast from "./Coast";

const types = [0, 3, 2, 1, 4, 5] as const;
const icons = [Layers, Bookmark, Check, CirclePlay, Pause, Ban];
const orders = { watching: "在看优先", recent: "最近更新", rating: "我的评分", air: "开播时间", title: "番名排序" };
type Order = keyof typeof orders;
type Filter = typeof types[number];
type View = { status: Filter; q: string; order: Order; timeline: boolean; oldest: boolean };
const defaults: View = { status: 0, q: "", order: "watching", timeline: false, oldest: false };

function readView(): View {
  const params = new URLSearchParams(location.search);
  const order = params.get("sort") as Order;
  return {
    status: types.find(t => t === Number(params.get("status"))) || 0,
    q: params.get("q") || "",
    order: Object.hasOwn(orders, order) ? order : defaults.order,
    timeline: params.get("view") === "timeline",
    oldest: params.get("from") === "start",
  };
}

function normalized(s: string) {
  return s.normalize("NFKC").toLowerCase().replace(/[\s\p{P}]/gu, "");
}

function Poster({ item: s, index }: { item: DiaryEntry; index: number }) {
  const title = s.nameCn || s.name;
  const progress = s.collectionType === 2 ? 100 : s.totalEpisodes ? Math.min(100, s.epStatus * 100 / s.totalEpisodes) : 0;
  return (
    <Link href={`/bangumi/${s.id}`} prefetch={false} className="poster" title={title}
      style={{ "--i": Math.min(index, 9) } as CSSProperties}>
      <CoverImage src={s.cover} fallbackSrc={s.coverRemote} alt="" className="poster-cover"
        sizes="(max-width: 679px) 46vw, (max-width: 849px) 30vw, (max-width: 999px) 22vw, (max-width: 1416px) 17vw, 233px" />
      <span className="poster-badge" data-status={s.collectionType}>
        <i />{collectionLabels[s.collectionType]}
      </span>
      {s.hasNote && <span className="poster-note" title="有短评或分集感想"><BookOpenText size={16} /><span className="sr-only">有手记</span></span>}
      <div className="poster-caption">
        <h2>{title}</h2>
        <div className="poster-meta">
          <span>{progressLabel(s)}</span>
          {s.rate > 0 && <span title="我的评分"><Star fill="currentColor" />{s.rate.toFixed(1)}</span>}
        </div>
        {s.collectionType !== 1 && <div className="watch-bar"><div style={{ width: progress + "%" }} /></div>}
      </div>
    </Link>
  );
}

function Timeline({ entries, oldest }: { entries: DiaryEntry[]; oldest: boolean }) {
  const grouped = new Map<string, { item: DiaryEntry; episodes: number[] }[]>();
  for (const item of entries) {
    const days = item.days.length ? item.days : [
      { date: item.updatedAt ? shanghaiDate(Date.parse(item.updatedAt)) : "", episodes: [] },
    ];
    for (const { date, episodes } of days) {
      if (!grouped.has(date)) grouped.set(date, []);
      grouped.get(date)!.push({ item, episodes });
    }
  }
  const dates = [...grouped.keys()].sort((a, b) => !a ? 1 : !b ? -1 : (oldest ? 1 : -1) * a.localeCompare(b));
  return (
    <div className="watch-days">
      {dates.map(day => (
        <section key={day}>
          <h2>{day ? <time dateTime={day}>{day.replaceAll("-", ".")}</time> : "未记录日期"}</h2>
          <div>
            {grouped.get(day)!.map(({ item, episodes }) => (
              <Link key={item.id} href={`/bangumi/${item.id}`} prefetch={false} className="day-row">
                <CoverImage src={item.cover} fallbackSrc={item.coverRemote} alt="" />
                <span><b>{item.nameCn || item.name}</b>
                  <small>{episodes.length ? `看了第 ${episodeRanges(episodes)} 话` : `收藏更新 · ${collectionLabels[item.collectionType]}`}</small>
                </span>
                {item.hasNote && <BookOpenText size={17} />}
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function Collection({ entries, nickname, sync, totals }: {
  entries: DiaryEntry[];
  nickname: string;
  sync: string;
  totals: { watched: number; missing: number; hours: string };
}) {
  const [view, setView] = useState(defaults);
  const [pick, setPick] = useState<DiaryEntry | null>(null);
  const { status, q, order, timeline, oldest } = view;
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const restore = () => setView(readView());
    const frame = requestAnimationFrame(restore);
    const shortcut = (e: KeyboardEvent) => {
      if (dialog.current?.open || e.target instanceof HTMLInputElement || e.isComposing) return;
      if (e.key === "/" && !e.metaKey && !e.altKey && !e.ctrlKey) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("popstate", restore);
    window.addEventListener("keydown", shortcut);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", restore);
      window.removeEventListener("keydown", shortcut);
    };
  }, []);

  function change(update: Partial<View>) {
    const next = { ...view, ...update };
    setView(next);
    const params = new URLSearchParams();
    if (next.status) params.set("status", String(next.status));
    if (next.q) params.set("q", next.q);
    if (next.timeline) {
      params.set("view", "timeline");
      if (next.oldest) params.set("from", "start");
    } else if (next.order !== defaults.order) params.set("sort", next.order);
    window.history.replaceState(null, "", location.pathname + (params.size ? "?" + params : ""));
  }

  const results = useMemo(() => {
    const needle = normalized(q);
    return entries.filter(s =>
      (!status || s.collectionType === status) &&
      (!needle || normalized(s.nameCn).includes(needle) || normalized(s.name).includes(needle)),
    ).sort((a, b) => {
      switch (order) {
        case "watching": return types.indexOf(a.collectionType) - types.indexOf(b.collectionType) || (b.updatedAt || "").localeCompare(a.updatedAt || "");
        case "title": return (a.nameCn || a.name).localeCompare(b.nameCn || b.name, "zh-CN");
        case "rating": return b.rate - a.rate;
        case "air": return (b.airDate ?? "").localeCompare(a.airDate ?? "");
        default: return (b.updatedAt || "").localeCompare(a.updatedAt || "");
      }
    });
  }, [entries, status, q, order]);

  function draw() {
    const choices = results.length > 1 ? results.filter(s => s.id !== pick?.id) : results;
    setPick(choices[Math.floor(Math.random() * choices.length)]);
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  return (
    <>
      <Coast count={entries.length} canDraw={results.length > 0} nickname={nickname} totals={totals} draw={draw} />
      <section className="diary-width library" aria-label="动画收藏">
        <div className="shelf-tools">
          <div role="group" aria-label="收藏状态" className="shelf-tabs">
            {types.map(t => {
              const count = t ? entries.filter(s => s.collectionType === t).length : entries.length;
              const Icon = icons[t];
              if (t && !count) return null;
              return (
                <button key={t} aria-pressed={status === t} onClick={() => change({ status: t })}>
                  <Icon />{t ? collectionLabels[t] : "全部"}<span>{count}</span>
                </button>
              );
            })}
          </div>
          <div className="shelf-controls">
            <label className="shelf-search">
              <Search size={17} />
              <input ref={input} value={q} aria-label="搜索番剧" placeholder="搜索番剧…" maxLength={100}
                onChange={e => change({ q: e.target.value })}
                onKeyDown={e => { if (e.key === "Escape") { change({ q: "" }); e.currentTarget.blur(); } }} />
              {q ? <button aria-label="清空搜索" onClick={() => change({ q: "" })}><X size={15} /></button> : <kbd>/</kbd>}
            </label>
            <label className="shelf-sort">
              <ArrowDownWideNarrow size={18} />
              <span>{timeline ? oldest ? "最早记录" : "最近记录" : orders[order]}</span>
              <ChevronDown size={14} />
              <select value={timeline ? oldest ? "old" : "new" : order} aria-label="排序方式"
                onChange={e => change(timeline ? { oldest: e.target.value === "old" } : { order: e.target.value as Order })}>
                {timeline ? <><option value="new">最近记录</option><option value="old">最早记录</option></> :
                  Object.entries(orders).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <div className="shelf-mode" role="group" aria-label="浏览方式">
              <button aria-label="海报墙" title="海报墙" aria-pressed={!timeline} onClick={() => change({ timeline: false })}><Grid2x2 /></button>
              <button aria-label="时间线" title="时间线" aria-pressed={timeline} onClick={() => change({ timeline: true })}><History /></button>
            </div>
          </div>
        </div>
        <p className="sr-only" role="status">{results.length} 部动画</p>
        {results.length === 0 ? (
          <div className="empty-shelf">
            <SearchX size={36} /><h2>没有找到匹配的番剧</h2>
            <button onClick={() => change(defaults)}>查看全部收藏</button>
          </div>
        ) : timeline ? <Timeline entries={results} oldest={oldest} /> : (
          <div className="poster-grid" key={status + order}>
            {results.map((s, index) => <Poster key={s.id} item={s} index={index} />)}
          </div>
        )}
        <div className="diary-sync"><Clock3 size={14} />Bangumi 同步于 {sync} · 北京时间</div>
      </section>
      <dialog className="draw-dialog" ref={dialog} aria-label="随机抽番" onClick={e => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}>
        {pick && <div className="draw-ticket" key={pick.id}>
          <button className="icon-btn close-draw" aria-label="关闭" onClick={() => dialog.current?.close()}><X /></button>
          <div className="eyebrow">随机抽番</div>
          <CoverImage src={pick.cover} fallbackSrc={pick.coverRemote} alt="" />
          <h2>{pick.nameCn || pick.name}</h2>
          <p>{collectionLabels[pick.collectionType]} · {progressLabel(pick)}</p>
          <div>
            {results.length > 1 && <button onClick={draw}><Dices />再抽一次</button>}
            <Link href={`/bangumi/${pick.id}`} onClick={() => dialog.current?.close()}>查看详情<ArrowRight /></Link>
          </div>
        </div>}
      </dialog>
    </>
  );
}
