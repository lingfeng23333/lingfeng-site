import Link from "next/link";
import type { MouseEvent } from "react";
import { Clock3, Dices, TvMinimalPlay, Clapperboard } from "lucide-react";
import { Plane } from "./DiaryNav";

interface CoastProps {
  nickname: string;
  count: number;
  canDraw: boolean;
  totals: { watched: number; missing: number; hours: string };
  draw: () => void;
}

function launch(event: MouseEvent<HTMLButtonElement>) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const plane = event.currentTarget.querySelector("svg");
  if (!plane || plane.getAnimations().some(a => a.id === "fly")) return;
  plane.animate([
    { transform: "translate(0,0) rotate(0)" },
    { transform: "translate(-8px,5px) rotate(-12deg)", offset: .1 },
    { transform: "translate(12vw,-4vh) rotate(18deg) scale(.75)", offset: .35 },
    { transform: "translate(23vw,1vh) rotate(36deg) scale(.54)", offset: .53 },
    { transform: "translate(48vw,-18vh) rotate(-8deg) scale(.2)", opacity: 0, offset: .8 },
    { transform: "translate(-24px,18px) scale(.35)", opacity: 0, offset: .81 },
    { transform: "translate(0,0) scale(1)", opacity: 1 },
  ], { id: "fly", duration: 2150, easing: "ease-in-out" });
}

export default function Coast({ nickname, count, totals, draw, canDraw }: CoastProps) {
  return (
    <section className="coast" aria-labelledby="diary-heading">
      <div className="coast-art" aria-hidden="true">
        {[7, 27, 37, 46, 54, 61, 69, 77, 86, 94, 99].map((x, i) =>
          <i className="petal" key={x} style={{ left: x + "%", animationDelay: -(i * 4.4 + 3) + "s",
            animationDuration: 10 + i % 5 * 2.3 + "s" }} />)}
        {[44, 48, 55, 57, 60].map((x, i) =>
          <i className="glint" key={x} style={{ left: x + "%", top: 69 + i * 7 % 12 + "%", animationDelay: -i * 1.6 + "s" }} />)}
      </div>
      <div className="diary-width coast-in">
        <div className="coast-intro">
          <div className="eyebrow" lang="en">Lingfeng’s Anime Diary</div>
          <div className="coast-title">
            <h1 id="diary-heading">追番手记</h1>
            <svg className="swash" viewBox="0 0 300 35" aria-hidden="true" fill="none">
              <path d="M3 28Q140 2 265 17Q192 17 154 28" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
            </svg>
            <span className="flight">
              <svg viewBox="0 0 157 87" fill="none" aria-hidden="true">
                <path d="M1 82C32 77 95 53 74 33C57 17 17 74 80 58Q105 52 142 14"
                  stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeDasharray="5 7"/>
              </svg>
              <button type="button" title="放飞纸飞机" aria-label="放飞纸飞机" onClick={launch}><Plane /></button>
            </span>
          </div>
          <Link href="/stats" className="coast-stats" title={`${nickname}逐集标记了 ${totals.watched} 话，其中 ${totals.missing} 话暂无时长。查看统计与成就`}>
            <span><Clapperboard /><b>{count}</b> 部动画</span>
            <span><TvMinimalPlay /><b>{totals.watched}</b> 话已看</span>
            <span><Clock3 /><b>{totals.hours}</b> 小时</span>
          </Link>
        </div>
        {canDraw && <button className="draw" onClick={draw}><Dices />随机抽番</button>}
      </div>
    </section>
  );
}
