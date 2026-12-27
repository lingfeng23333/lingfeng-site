import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpenText, ChevronDown, Star } from "lucide-react";
import CoverImage from "@/components/CoverImage";
import EpisodeList from "@/components/EpisodeList";
import { getIndex, getSubject } from "@/lib/data";
import { getPostsBySubject } from "@/lib/posts";
import { collectionLabels } from "@/lib/format";
import { mainCount, progressLabel } from "@/lib/diary";
import "./detail.css";

export function generateStaticParams() {
  return getIndex().subjects.map(s => ({ id: String(s.id) }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const subject = getSubject(Number(id));
  return { title: subject?.nameCn || subject?.name || "番剧" };
}

export default async function SubjectPage({ params }: Props) {
  const { id } = await params;
  const subject = getSubject(Number(id));
  if (!subject) notFound();

  const title = subject.nameCn || subject.name;
  const posts = getPostsBySubject(subject.id).map(({ ep, slug, title }) => ({ ep, slug, title }));
  const count = mainCount(subject, subject.episodes);
  const percent = subject.collectionType === 2 ? 100 : count ? Math.min(100, Math.round(subject.epStatus / count * 100)) : 0;
  const comment = subject.private ? null : subject.comment?.trim();
  const editable = Boolean(process.env.SITE_EDIT_SECRET && process.env.BANGUMI_TOKEN);

  return (
    <article className="subject-diary">
      <div className="diary-width">
        <div className="subject-links">
          <Link href="/bangumi"><ArrowLeft />追番手记</Link>
          <a href={`https://bgm.tv/subject/${subject.id}`} target="_blank" rel="noreferrer">
            在 Bangumi 打开<ArrowUpRight />
          </a>
        </div>
        <header className="subject-head">
          <CoverImage src={subject.cover} fallbackSrc={subject.coverRemote} alt={title} className="subject-cover" />
          <div className="subject-title">
            <div className="subject-meta">
              <strong>{collectionLabels[subject.collectionType]}</strong>
              <span>{[subject.platform, subject.airDate, count && `${count} 话`].filter(Boolean).join(" · ")}</span>
            </div>
            <h1>{title}</h1>
            {subject.name !== title && <p>{subject.name}</p>}
            <div className="subject-ratings">
              {subject.rate > 0 && <span><Star size={17} fill="currentColor" />我的评分 <b>{subject.rate.toFixed(1)}</b></span>}
              {!!subject.rating?.score && <span>Bangumi <b>{subject.rating.score.toFixed(1)}</b></span>}
            </div>
          </div>
          <div className="subject-progress">
            {subject.collectionType !== 1 && <>
              <div>{progressLabel({ ...subject, totalEpisodes: count })}{count > 0 && <b>{percent}%</b>}</div>
              <div className="watch-bar"><div style={{ width: percent + "%" }} /></div>
            </>}
            <ul>{subject.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
          </div>
        </header>
        <div className="subject-columns">
          <aside>
            {comment && <section className="subject-section subject-note">
              <h2><BookOpenText />我的短评</h2>
              <p>{comment}</p>
            </section>}
            {subject.summary && <details className="subject-section summary">
              <summary>故事简介<ChevronDown /></summary>
              <p>{subject.summary}</p>
            </details>}
          </aside>
          <EpisodeList subjectId={subject.id} episodes={subject.episodes} posts={posts}
            editable={editable} finished={subject.collectionType === 2} />
        </div>
      </div>
    </article>
  );
}
