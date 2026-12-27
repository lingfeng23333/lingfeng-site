"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { BookOpenText, Check, PenLine, X } from "lucide-react";
import type { Episode, Post, WatchStatus } from "@/lib/types";
import { watchLabels } from "@/lib/format";
import { shanghaiDate } from "@/lib/diary";

interface EpisodeProps {
  subjectId: number;
  episodes: Episode[];
  posts: Pick<Post, "slug" | "title" | "ep">[];
  editable: boolean;
  finished: boolean;
}

export default function EpisodeList({ subjectId, episodes, posts, editable, finished }: EpisodeProps) {
  const [onlyNotes, setOnlyNotes] = useState(false);
  const [selection, setSelection] = useState<Episode | null>(null);
  const [saved, setSaved] = useState<Record<number, WatchStatus>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  const status = (ep: Episode) => saved[ep.id] ?? ep.watchStatus;
  const action = (ep: Episode) => status(ep) === 2 ? "取消已看" : "标记已看";
  const number = (ep: Episode) => ep.ep ?? ep.sort;
  const unlinked = posts.filter(p => !episodes.some(ep => p.ep === number(ep)));

  async function save(form: React.FormEvent<HTMLFormElement>) {
    form.preventDefault();
    if (!selection || busy) return;
    const secret = String(new FormData(form.currentTarget).get("secret") || "");
    const type = status(selection) === 2 ? 0 : 2;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/bangumi/episodes", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-site-secret": secret },
        body: JSON.stringify({ subjectId, episodeId: selection.id, type }),
      });
      if (!res.ok) {
        setError(res.status === 403 ? "请检查编辑密钥和站点地址。" : "同步失败，请稍后再试。");
        return;
      }
      setSaved(prev => ({ ...prev, [selection.id]: type }));
      dialog.current?.close();
    } catch {
      setError("网络异常，请核对 Bangumi 进度后重试。");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="subject-section episodes">
      <div className="episode-heading">
        <h2>分集与感想</h2>
        {!!posts.length && <button aria-pressed={onlyNotes} onClick={() => setOnlyNotes(!onlyNotes)}>
          {onlyNotes ? "全部分集" : `只看感想 · ${posts.length}`}
        </button>}
      </div>
      {Object.keys(saved).length > 0 &&
        <p role="status">已写回 Bangumi，收藏和统计将在下次同步时更新。</p>}
      {finished && episodes.some(ep => ep.watchStatus !== 2) &&
        <p>这部番已标为看过，部分分集没有单独标记。</p>}
      {!episodes.length && <p>暂无分集数据。</p>}
      {unlinked.map(p => <Link className="ep-note" key={p.slug} href={`/blog/${p.slug}`}>{p.title}</Link>)}
      <ol>
        {episodes.map(ep => {
          const notes = posts.filter(p => p.ep === number(ep));
          if (onlyNotes && !notes.length) return null;
          const watched = status(ep) === 2;
          const date = ep.watchedAt && !Object.hasOwn(saved, ep.id) && watched
            ? shanghaiDate(ep.watchedAt * 1000) + " 观看" : ep.airdate ? ep.airdate + " 播出" : "";
          return (
            <li key={ep.id}>
              <span className="ep-num" data-watched={watched}>{number(ep)}</span>
              <div>
                <h3>{ep.nameCn || ep.name || `第 ${number(ep)} 话`}</h3>
                <small>
                  {watched && <Check size={14} />}
                  {finished && status(ep) === 0 && !Object.hasOwn(saved, ep.id) ? "未单独标记" : watchLabels[status(ep)]}
                  {date && ` · ${date}`}
                </small>
                {notes.map(p => (
                  <Link className="ep-note" key={p.slug} href={`/blog/${p.slug}`}><BookOpenText size={15} />{p.title}</Link>
                ))}
              </div>
              {editable && ep.type === 0 && <button className="icon-btn" title={action(ep)}
                aria-label={`第 ${number(ep)} 话${action(ep)}`} onClick={() => {
                  setSelection(ep);
                  setError("");
                  dialog.current?.showModal();
                }}><PenLine /></button>}
            </li>
          );
        })}
      </ol>
      {editable && <dialog ref={dialog} aria-label="编辑进度" onClose={() => setSelection(null)}
        onCancel={e => { if (busy) e.preventDefault(); }}>
        {selection && <form onSubmit={save}>
          <button className="icon-btn close-draw" type="button" disabled={busy} onClick={() => dialog.current?.close()} aria-label="关闭"><X /></button>
          <h2>第 {number(selection)} 话 · {action(selection)}</h2>
          <p>确认后将直接更新 Bangumi 账号的观看记录。</p>
          <input aria-label="站长编辑密钥" type="password" name="secret" autoComplete="off" placeholder="站长编辑密钥" required />
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? "同步中…" : "确认同步"}</button>
        </form>}
      </dialog>}
    </section>
  );
}
