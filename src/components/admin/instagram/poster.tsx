/* eslint-disable @next/next/no-img-element -- exported to PNG, so every picture is one plain file */
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { FLAGS } from "@/components/flags";
import { Name } from "@/components/name";
import { ANNOUNCED_CLUBS } from "@/lib/data";
import { CATEGORIES, CONTACT, COUNTRIES, EVENT, LOGOS } from "@/lib/facts";
import { FIGURES, FORMATS, KINDS, STATS, type Player, type Post, type Row, type Shot } from "@/lib/instagram";
import { cn } from "@/lib/utils";
import { posterFonts } from "./fonts";
import css from "./poster.module.css";
import { T, daysWord, headline, subtitle } from "./words";

const HANDLE = CONTACT.instagram.split("/").filter(Boolean).at(-1);

/** Largest size at which the text fits its lines without breaking a word. Names are never cut. */
function Fit({ max, lines, className = css.tall, children }: { max: number; lines: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    const fit = () => {
      const tooBig = () => {
        const { lineHeight, paddingTop, paddingBottom } = getComputedStyle(node);
        return node.scrollWidth > node.clientWidth || node.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom) > lines * parseFloat(lineHeight) + 2;
      };
      node.style.overflowWrap = "normal";
      node.style.fontSize = `${max}px`;
      if (!tooBig()) return;
      let low = 18;
      let high = max;
      while (high - low > 1) {
        const size = Math.floor((low + high) / 2);
        node.style.fontSize = `${size}px`;
        if (tooBig()) high = size;
        else low = size;
      }
      node.style.fontSize = `${low}px`;
      if (low === 18) node.style.overflowWrap = "anywhere";
    };
    fit();
    let mounted = true;
    document.fonts.ready.then(() => { if (mounted) fit(); });
    return () => { mounted = false; };
  });
  return <div ref={ref} className={cn(css.fit, className)}>{children}</div>;
}

const findClub = (name: string) => ANNOUNCED_CLUBS.find((club) => club.name === name)!;

function ClubName({ name }: { name: string }) {
  // Turkish clubs keep their own capital İ; all other names keep a plain I.
  return findClub(name).country?.code === "TR" ? <span lang="tr" translate="no">{name}</span> : <Name>{name}</Name>;
}

function Crest({ name, size, edge = true, style }: { name: string; size: number; edge?: boolean; style?: CSSProperties }) {
  return <img src={findClub(name).crest} alt="" className={cn(css.crest, edge && css.edge)} style={{ width: size, height: size, ...style }} />;
}

function Flag({ code }: { code: string }) {
  const Icon = FLAGS[code as keyof typeof FLAGS];
  return <Icon />;
}

function Picture({ shot }: { shot: Shot }) {
  return (
    <img
      key={shot.url} src={shot.url} alt="" crossOrigin="anonymous" className={css.photo}
      style={{ objectPosition: `${shot.x}% ${shot.y}%`, transform: `scale(${shot.zoom})`, transformOrigin: `${shot.x}% ${shot.y}%` }}
    />
  );
}

function Beams() {
  return (
    <div className={cn(css.layer, css.beams)}>
      <div className={css.shard} style={{ right: -60, top: -420, transform: "rotate(38deg)" }} />
      <div className={css.shard} style={{ right: 260, top: -560, width: 90, transform: "rotate(38deg)" }} />
      <div className={css.shard} style={{ left: -120, bottom: -520, transform: "rotate(218deg)" }} />
      <div className={cn(css.layer, css.dots, css.dotsTop)} />
      <div className={cn(css.layer, css.dots, css.dotsLow)} />
      <div className={css.beam} style={{ right: -560, top: 130, transform: "rotate(48deg)" }} />
      <div className={css.beam} style={{ left: -640, bottom: 90, transform: "rotate(48deg)" }} />
    </div>
  );
}

/** Photo in the poster's colour. `veil` turns it into a quiet background for tables. */
function Backdrop({ shot, veil }: { shot?: Shot; veil?: boolean }) {
  return (
    <>
      <div className={cn(css.layer, css.glow)} />
      {/* The photo ends where the text starts, so more of a wide picture stays in view. */}
      {shot && <div className={css.layer} style={veil ? undefined : { bottom: "20%" }}><Picture shot={shot} /></div>}
      {shot && <div className={cn(css.layer, css.tint)} />}
      {shot && <div className={cn(css.layer, veil ? css.veil : css.fade)} />}
      <Beams />
    </>
  );
}

function Frame({ backdrop, end, logo = true, children }: { backdrop: ReactNode; end?: boolean; logo?: boolean; children: ReactNode }) {
  return (
    <>
      {backdrop}
      <div className={css.body}>
        {logo && <div className={css.head}><img src={LOGOS.crest} alt="" /></div>}
        <div className={cn(css.main, end && css.end)}>{children}</div>
      </div>
    </>
  );
}

function Foot({ post }: { post: Post }) {
  return (
    <div className={css.foot}>
      <span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" /></svg>
        <Name>{HANDLE}</Name>
      </span>
      <span><CalendarDays />{EVENT.date[post.lang]}</span>
      <span><MapPin />{T.city[post.lang]}</span>
    </div>
  );
}

/** Bosnian writes days in lower case inside a sentence. */
const dayInLine = (post: Post) => (post.lang === "bs" ? T[post.day].bs.toLowerCase() : T[post.day][post.lang]);
const categoryName = (post: Post) => CATEGORIES.find(({ code }) => code === post.category)!.name[post.lang];
const groupLine = (post: Post) => `${categoryName(post)}, ${T[post.stage][post.lang].toLocaleLowerCase(post.lang)}`;

function Title({ children, sub, max = 150 }: { children: ReactNode; sub: ReactNode; max?: number }) {
  return (
    <div style={{ width: "100%", marginBottom: 26 }}>
      <Fit max={max} lines={1} className={cn(css.tall, css.shine)}>{children}</Fit>
      <div className={cn(css.label, css.accent)}>{sub}</div>
    </div>
  );
}

function When({ post, row }: { post: Post; row: Row }) {
  return (
    <div className={css.facts}>
      <span><CalendarDays />{T[post.day][post.lang]}</span>
      {row.time && <span><Clock />{row.time}</span>}
      {row.court && <span><MapPin /><Name>{row.court}</Name></span>}
    </div>
  );
}

const lost = (row: Row, side: 0 | 1) => {
  const scores = [row.homeScore, row.awayScore];
  return scores[0] !== "" && scores[1] !== "" && Number(scores[side]) < Number(scores[1 - side]);
};

function Result({ post }: { post: Post }) {
  const row = post.rows[0];
  const scores = [row.homeScore || "–", row.awayScore || "–"];
  const long = scores.some((score) => score.length > 2);
  if (post.look === 1) {
    return (
      <Frame backdrop={<Backdrop />}>
        <Title sub={groupLine(post)}>{headline(post)}</Title>
        <div className={css.versus} style={{ alignItems: "start", marginTop: 20 }}>
          {[row.home, row.away].flatMap((name, i) => [
            i ? <div key="line" style={{ width: 8, height: 600, borderRadius: 8, background: "var(--accent)", transform: "skewX(-8deg)" }} /> : null,
            <div key={i} className={css.side}>
              <Crest name={name} size={330} style={{ marginBottom: 20 }} />
              <div className={cn(css.wide, css.shine)} style={{ fontSize: long ? 152 : 214, margin: "24px 0 16px", opacity: lost(row, i as 0 | 1) ? 0.55 : 1 }}>{scores[i]}</div>
              <Fit max={66} lines={2}><ClubName name={name} /></Fit>
            </div>,
          ])}
        </div>
      </Frame>
    );
  }
  return (
    <Frame backdrop={<Backdrop shot={post.shots[0]} />} end>
      <div className={css.glass} style={{ padding: "26px 30px 28px" }}>
        <Fit max={36} lines={1} className={css.label}>{headline(post)}</Fit>
        <div className={css.versus} style={{ gridTemplateColumns: "180px minmax(0, 1fr) 180px", gap: 16, marginTop: 14 }}>
          <Crest name={row.home} size={180} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
            <span className={cn(css.wide, css.shine)} style={{ fontSize: long ? 78 : 112, opacity: lost(row, 0) ? 0.62 : 1 }}>{scores[0]}</span>
            <span style={{ flex: "none", width: 8, height: 116, background: "var(--accent)", transform: "skewX(-8deg)" }} />
            <span className={cn(css.wide, css.shine)} style={{ fontSize: long ? 78 : 112, opacity: lost(row, 1) ? 0.62 : 1 }}>{scores[1]}</span>
          </div>
          <Crest name={row.away} size={180} />
        </div>
        <div className={css.versus} style={{ gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start", marginTop: 10 }}>
          {[row.home, row.away].map((name, i) => <Fit key={i} max={46} lines={2}><ClubName name={name} /></Fit>)}
        </div>
        <div className={cn(css.label, css.accent)} style={{ marginTop: 10, fontSize: 28 }}>{groupLine(post)}</div>
      </div>
    </Frame>
  );
}

function Match({ post }: { post: Post }) {
  const row = post.rows[0];
  const two = post.look === 0;
  const size = two ? 230 : 380;
  const backdrop = two ? (
    <>
      <div className={cn(css.layer, css.glow)} />
      <div className={cn(css.half, css.left)}><div><Picture shot={post.shots[0]} /><div className={cn(css.layer, css.tint)} /></div></div>
      <div className={cn(css.half, css.right)}><div><Picture shot={post.shots[1]} /><div className={cn(css.layer, css.tint)} /></div></div>
      <div className={cn(css.layer, css.fade)} />
      <Beams />
    </>
  ) : <Backdrop shot={post.shots[0]} veil />;
  return (
    <Frame backdrop={backdrop} end={two}>
      {!two && <Title sub={groupLine(post)}>{headline(post)}</Title>}
      {two && <Fit max={86} lines={1} className={cn(css.tall, css.shine)}>{headline(post)}</Fit>}
      <div className={css.versus} style={{ alignItems: "start", marginBottom: 26 }}>
        {[row.home, row.away].flatMap((name, i) => [
          i ? <div key="vs" className={css.script} style={{ fontSize: two ? 118 : 140, marginTop: size / 2 - 80 }}>vs</div> : null,
          <div key={i} className={css.side}>
            <Crest name={name} size={size} style={{ marginBottom: 8 }} />
            <Fit max={two ? 72 : 80} lines={2} className={cn(css.tall, css.shine)}><ClubName name={name} /></Fit>
          </div>,
        ])}
      </div>
      {two && <div className={cn(css.label, css.accent)} style={{ marginBottom: 14 }}>{groupLine(post)}</div>}
      <When post={post} row={row} />
    </Frame>
  );
}

function Rows({ post, scores }: { post: Post; scores: boolean }) {
  const { rows } = post;
  // Fewer games get bigger rows.
  const tall = [270, 270, 250, 200, 164, 138, 122][rows.length];
  const crest = Math.min(132, tall - 32);
  const name = Math.min(50, tall * 0.26);
  return (
    <Frame backdrop={<Backdrop shot={post.shots[0]} veil />}>
      <Title max={rows.length > 5 ? 116 : 146} sub={`${categoryName(post)}, ${dayInLine(post)}`}>{headline(post)}</Title>
      <div style={{ width: "100%", display: "grid", gap: rows.length > 5 ? 16 : 22 }}>
        {rows.map((row, i) => (
          <div key={i} className={css.metal} style={{ display: "grid", gridTemplateColumns: `${crest}px minmax(0, 1fr) 236px minmax(0, 1fr) ${crest}px`, alignItems: "center", gap: 8, height: tall, padding: "0 14px" }}>
            <Crest name={row.home} size={crest} edge={false} />
            <Fit max={name} lines={2}><ClubName name={row.home} /></Fit>
            <div>
              <div className={css.wide} style={{ fontSize: !scores ? 56 : row.homeScore.length + row.awayScore.length > 4 ? 40 : 50, color: "#004aad", whiteSpace: "nowrap" }}>
                {scores ? <>
                  <span style={{ opacity: lost(row, 0) ? 0.6 : 1 }}>{row.homeScore || "–"}</span><span style={{ color: "#07182b" }}>:</span><span style={{ opacity: lost(row, 1) ? 0.6 : 1 }}>{row.awayScore || "–"}</span>
                </> : row.time || "–"}
              </div>
              {!scores && row.court && <div style={{ marginTop: 8, fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}><Name>{row.court}</Name></div>}
            </div>
            <Fit max={name} lines={2}><ClubName name={row.away} /></Fit>
            <Crest name={row.away} size={crest} edge={false} />
          </div>
        ))}
      </div>
    </Frame>
  );
}

const SPOTS = [[178, 0], [492, 0], [0, 388], [670, 388], [335, 520]] as const;

function Five({ post }: { post: Post }) {
  return (
    <Frame logo={false} backdrop={<Backdrop />}>
      <Title max={124} sub={categoryName(post)}>{headline(post)}</Title>
      <div style={{ position: "relative", width: 960, height: 900, flex: "none" }}>
        <svg className={css.court} viewBox="0 0 960 900" aria-hidden>
          <path d="M20 10H940V880H20Z M340 10V360H620V10 M340 360a140 140 0 0 0 280 0 M90 10V190C90 660 870 660 870 190V10 M350 880a130 130 0 0 1 260 0" />
        </svg>
        {SPOTS.map(([left, top], i) => {
          const player = post.players.five[i];
          return (
            <div key={i} className={css.spot} style={{ left, top }}>
              <div className={css.spotPhoto}><Picture shot={post.shots[i]} /></div>
              <Crest name={player.club} size={84} style={{ position: "absolute", right: -14, top: -14, zIndex: 1 }} />
              <div className={css.plate}><Fit max={player.name.length > 16 ? 30 : 44} lines={player.name.length > 16 ? 2 : 1}><Name>{player.name || "–"}</Name></Fit></div>
              <div className={css.value}><span className={css.wide}>{player.pts || "–"}</span><span style={{ fontSize: 26, fontWeight: 700 }}>{T.pts[post.lang]}</span></div>
            </div>
          );
        })}
      </div>
    </Frame>
  );
}

function StatBoxes({ player, post, columns }: { player: Player; post: Post; columns: number }) {
  return (
    <div className={css.boxes} style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
      {STATS.map((key) => (
        <div key={key} className={css.box}>
          <div className={cn(css.tall, css.shine)} style={{ fontSize: 100, lineHeight: 1.1 }}>{player[key] || "–"}</div>
          <div style={{ fontSize: 27, fontWeight: 700, lineHeight: 1.3 }}>{T[key][post.lang]}</div>
        </div>
      ))}
    </div>
  );
}

function Mvp({ post }: { post: Post }) {
  const player = post.players.mvp[0];
  const { height } = FORMATS[post.format];
  if (post.look === 1) {
    return (
      <Frame backdrop={<Backdrop shot={post.shots[0]} />} end>
        <div className={cn(css.script)} style={{ fontSize: 96, marginBottom: -34, position: "relative", zIndex: 1 }}>MVP</div>
        <Fit max={170} lines={1} className={cn(css.tall, css.shine)}><Name>{player.name || "–"}</Name></Fit>
        <div className={css.label} style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}><Crest name={player.club} size={96} />{categoryName(post)}</div>
        <StatBoxes player={player} post={post} columns={4} />
      </Frame>
    );
  }
  return (
    <>
      <div className={css.layer} style={{ left: 520 }}><Picture shot={post.shots[0]} /></div>
      <div className={cn(css.layer, css.tint)} style={{ left: 520 }} />
      <div className={css.panel}><div className={cn(css.layer, css.glow)} /><Beams /></div>
      <div className={css.slash} style={{ transform: `rotate(${Math.atan(102.4 / height)}rad)` }} />
      <div className={css.layer} style={{ top: "80%", background: "linear-gradient(rgb(var(--deep-rgb) / 0), var(--deep) 82%)" }} />
      <div className={css.body} style={{ right: 540, paddingRight: 16 }}>
        <div className={css.main}>
          <div className={cn(css.tall, css.shine)} style={{ fontSize: 250, lineHeight: 1.05 }}>MVP</div>
          <Fit max={84} lines={2} className={cn(css.tall, css.accent)}><Name>{player.name || "–"}</Name></Fit>
          <div className={css.label} style={{ margin: "6px 0 28px" }}>{categoryName(post)}</div>
          <StatBoxes player={player} post={post} columns={2} />
          <Crest name={player.club} size={200} style={{ marginTop: 24 }} />
        </div>
      </div>
    </>
  );
}

function Leaders({ post }: { post: Post }) {
  return (
    <Frame backdrop={<Backdrop />}>
      <Title sub={categoryName(post)}>{headline(post)}</Title>
      <div style={{ width: "100%", display: "grid", gap: 18 }}>
        {STATS.map((key, i) => {
          const player = post.players.leaders[i];
          return (
            <div key={key} className={cn(css.metal, css.leader)}>
              <div className={css.stat}>
                <div className={css.tall} style={{ fontSize: 92, lineHeight: 1.05, paddingTop: 0 }}>{player[key] || "–"}</div>
                <div className={css.statName}>{T[key][post.lang]}</div>
              </div>
              <div style={{ padding: "0 18px" }}>
                <Fit max={58} lines={2}><Name>{player.name || "–"}</Name></Fit>
                <div style={{ fontSize: 25, fontWeight: 600, lineHeight: 1.25, marginTop: 4 }}><Name>{player.club}</Name></div>
              </div>
              <div style={{ position: "relative", height: "100%", overflow: "hidden" }}><Picture shot={post.shots[i]} /></div>
              <Crest name={player.club} size={118} edge={false} style={{ margin: "0 auto" }} />
            </div>
          );
        })}
      </div>
    </Frame>
  );
}

function Standings({ post }: { post: Post }) {
  return (
    <Frame backdrop={<Backdrop shot={post.shots[0]} veil />}>
      <Title sub={`${categoryName(post)} · ${post.group}`}>{headline(post)}</Title>
      <div className={cn(css.glass, css.table)}>
        <div className={css.line} style={{ height: 66, border: 0, fontSize: 30, fontWeight: 700 }}>
          <span /><span /><span /><span>{T.wins[post.lang]}</span><span>{T.losses[post.lang]}</span><span>+/−</span>
        </div>
        {post.table.map((line, i) => (
          <div key={i} className={css.line} style={{ fontSize: 40 }}>
            <span className={cn(css.wide, css.accent)}>{i + 1}</span>
            <Crest name={line.club} size={88} />
            <div style={{ textAlign: "left" }}><Fit max={44} lines={2}><ClubName name={line.club} /></Fit></div>
            <span className={css.wide}>{line.wins || "–"}</span><span className={css.wide}>{line.losses || "–"}</span><span className={css.wide} style={{ fontSize: 34 }}>{line.diff || "–"}</span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function Club({ post }: { post: Post }) {
  const { country, crest } = findClub(post.club);
  const photo = post.look === 0;
  const backdrop = photo ? <Backdrop shot={post.shots[0]} /> : (
    <>
      <div className={cn(css.layer, css.glow)} />
      {/* The club's own crest, blurred, gives the poster the club's colours. */}
      <div className={css.layer}><img src={crest} alt="" style={{ position: "absolute", inset: "-25%", width: "150%", height: "150%", objectFit: "cover", filter: "blur(70px) saturate(1.5)", opacity: 0.75 }} /></div>
      <div className={cn(css.layer, css.fade)} />
      <Beams />
    </>
  );
  return (
    <Frame backdrop={backdrop} end={photo}>
      <Crest name={post.club} size={photo ? 330 : 400} style={{ marginBottom: photo ? 10 : 20 }} />
      <Fit max={92} lines={1} className={css.script}>{headline(post)}</Fit>
      <Fit max={photo ? 140 : 156} lines={2} className={cn(css.tall, css.shine)}><ClubName name={post.club} /></Fit>
      {country && <div className={css.facts} style={{ marginTop: 20, fontSize: 40 }}><span style={{ gap: 20 }}><div className={css.flag}><Flag code={country.code} /></div>{country[post.lang]}</span></div>}
    </Frame>
  );
}

function Clubs({ post }: { post: Post }) {
  const size = post.format === "story" ? 136 : 122;
  return (
    <Frame logo={false} backdrop={<Backdrop />}>
      <Title max={140} sub={`${EVENT.clubs} ${T.clubs[post.lang]}, ${EVENT.countries} ${T.countries[post.lang]}`}>{headline(post)}</Title>
      <div className={css.wall} style={{ rowGap: post.format === "story" ? 44 : 26 }}>
        {ANNOUNCED_CLUBS.map(({ name }) => <Crest key={name} name={name} size={size} />)}
      </div>
    </Frame>
  );
}

function Country({ post }: { post: Post }) {
  const country = COUNTRIES.find(({ code }) => code === post.country)!;
  const clubs = ANNOUNCED_CLUBS.filter((club) => club.country?.code === country.code);
  const size = Math.min(230, (960 - (clubs.length - 1) * 22) / clubs.length);
  const backdrop = (
    <>
      <div className={cn(css.layer, css.glow)} />
      <div className={css.layer} style={{ bottom: "42%" }}><div style={{ position: "absolute", inset: "-26% -24%", transform: "rotate(-6deg)" }}><Flag code={country.code} /></div></div>
      <div className={css.layer} style={{ background: "repeating-linear-gradient(98deg, rgb(255 255 255 / .16) 0 70px, rgb(0 0 0 / .2) 150px 210px, rgb(255 255 255 / .16) 290px)", bottom: "42%" }} />
      <div className={css.layer} style={{ background: "linear-gradient(rgb(var(--deep-rgb) / 0) 26%, var(--deep) 57%)" }} />
      <Beams />
    </>
  );
  return (
    <Frame backdrop={backdrop} end>
      <Fit max={200} lines={1} className={cn(css.tall, css.shine)}>{country[post.lang]}</Fit>
      {subtitle(post) && <Fit className={css.intro} max={36} lines={4}>{subtitle(post)}</Fit>}
      <div style={{ display: "flex", gap: 22 }}>{clubs.map(({ name }) => <Crest key={name} name={name} size={size} />)}</div>
    </Frame>
  );
}

const PIECES = [
  { left: 0, top: 0, width: "53%", height: "46%", clipPath: "polygon(0 0, 100% 0, 92% 100%, 0 90%)" },
  { left: "50%", top: 0, width: "50%", height: "54%", clipPath: "polygon(8% 0, 100% 0, 100% 100%, 0 88%)" },
  { left: 0, top: "42.6%", width: "49.5%", height: "57.4%", clipPath: "polygon(0 0, 97% 8.5%, 88% 100%, 0 100%)" },
  { left: "45%", top: "48.7%", width: "55%", height: "51.3%", clipPath: "polygon(7% 0, 100% 12.5%, 100% 100%, 0 100%)" },
];

function PhotoPost({ post }: { post: Post }) {
  if (post.look === 2) {
    return (
      <Frame end backdrop={<>
        <Picture shot={post.shots[0]} />
        {(post.title.trim() || post.footer) && <div className={cn(css.layer, css.photoShade)} />}
        <Beams />
      </>}>
        {post.title.trim() && <Fit max={142} lines={2} className={cn(css.tall, css.shine)}>{post.title}</Fit>}
      </Frame>
    );
  }
  return (
    <Frame logo={false} backdrop={<><div className={cn(css.layer, css.glow)} /><div className={cn(css.layer, css.rays)} /></>}>
      <div className={css.framed}>
        {post.look === 0 ? <Picture shot={post.shots[0]} /> : (
          <div className={css.layer} style={{ background: "#fff" }}>
            {PIECES.map((style, i) => <div key={i} className={css.piece} style={style}><Picture shot={post.shots[i]} /></div>)}
          </div>
        )}
      </div>
      <div style={{ position: "relative", width: "100%", marginTop: -104 }}>
        {post.title.trim() ? <Fit max={150} lines={2} className={cn(css.tall, css.shine)}>{post.title}</Fit> : (
          <>
            <Fit max={190} lines={1} className={cn(css.tall, css.shine)}>{T.photo[post.lang]}</Fit>
            <div className={css.script} style={{ fontSize: 112, marginTop: -58 }}>{T.ofTheDay[post.lang]}</div>
          </>
        )}
      </div>
    </Frame>
  );
}

function Countdown({ post, daysLeft }: { post: Post; daysLeft: number }) {
  const count = post.countdown ? Number(post.countdown) : daysLeft;
  return (
    <Frame backdrop={<Backdrop shot={post.shots[0]} />} end>
      {count > 0 ? (
        <>
          <div className={cn(css.tall, css.shine)} style={{ fontSize: count > 99 ? 456 : 560, lineHeight: 0.98, paddingTop: 0 }}>{count}</div>
          <div className={css.script} style={{ fontSize: 150, marginTop: -84, position: "relative" }}>{daysWord(count, post.lang)}</div>
          <Fit max={96} lines={1}>{T.until[post.lang]}</Fit>
        </>
      ) : <Fit max={240} lines={2} className={cn(css.tall, css.shine)}>{headline(post, daysLeft)}</Fit>}
    </Frame>
  );
}

function Numbers({ post }: { post: Post }) {
  return (
    <Frame backdrop={<Backdrop shot={post.shots[0]} />} end>
      <div className={css.glass} style={{ padding: "30px 24px 36px" }}>
        <div className={css.stats}>
          {FIGURES.map((key, i) => (
            <div key={key}>
              <Fit className={cn(css.tall, css.shine)} max={i < 2 ? 200 : 130} lines={1}>{post.figures[key] || EVENT[key]}</Fit>
              <div className={cn(css.label, css.accent)}>{T[key][post.lang]}</div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

function Announcement({ post }: { post: Post }) {
  const split = post.look === 1;
  const plain = post.look === 2;
  const background = (
    <>
      <div className={cn(css.layer, css.glow)} />
      {!plain && (split ? (
        <div className={css.split}><div><Picture shot={post.shots[0]} /></div></div>
      ) : (
        <div className={css.layer}><Picture shot={post.shots[0]} /><div className={cn(css.layer, css.coverShade)} /></div>
      ))}
      {plain && <div className={cn(css.layer, css.arena)} />}
      <Beams />
    </>
  );
  return (
    <div className={css.cover}>
      <Frame end={!plain} backdrop={background}>
        <div className={css.coverText}>
          <div className={css.edition}><span className={css.stripes} /><Name>{EVENT.name} {EVENT.year}</Name></div>
          <Fit max={plain ? 212 : split ? 128 : 174} lines={plain ? 3 : 2} className={cn(css.tall, css.headline)}>{headline(post)}</Fit>
          {subtitle(post) && <Fit className={css.deck} max={44} lines={2}>{subtitle(post)}</Fit>}
        </div>
      </Frame>
    </div>
  );
}

function Highlights({ post }: { post: Post }) {
  return (
    <Frame logo={false} backdrop={<><div className={cn(css.layer, css.glow)} /><Beams /></>}>
      <div className={css.masthead}>
        <div className={css.head}><img src={LOGOS.crest} alt="" /></div>
        <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
          <Fit max={114} lines={1} className={cn(css.tall, css.headline)}>{headline(post)}</Fit>
          {subtitle(post) && <Fit max={36} lines={1} className={css.deck}>{subtitle(post)}</Fit>}
        </div>
        <span className={css.stripes} />
      </div>
      <div className={cn(css.mosaic, post.look === 1 && css.strip)}>
        {post.shots.slice(0, 3).map((shot, i) => (
          <div key={i}><Picture shot={shot} /><span>0{i + 1}</span></div>
        ))}
      </div>
    </Frame>
  );
}

function Quote({ post }: { post: Post }) {
  return (
    <div className={css.cover}>
      <Frame end={post.look === 0} backdrop={<Backdrop shot={post.look === 0 ? post.shots[0] : undefined} />}>
        <div className={css.coverText}>
          <div className={css.quotation}>“</div>
          <Fit max={post.look === 0 ? 115 : 142} lines={4} className={cn(css.tall, css.headline)}>{headline(post)}</Fit>
          {subtitle(post) && <Fit max={46} lines={1} className={css.byline}>{subtitle(post)}</Fit>}
        </div>
      </Frame>
    </div>
  );
}

function Champion({ post }: { post: Post }) {
  const photo = post.look === 0;
  return (
    <Frame end={photo} backdrop={<Backdrop shot={photo ? post.shots[0] : undefined} />}>
      {post.winner && <Crest name={post.winner} size={photo ? 252 : 396} />}
      <div className={css.medal}><span />{categoryName(post)}<span /></div>
      <Fit max={174} lines={1} className={cn(css.tall, css.shine, css.accent)}>{headline(post)}</Fit>
      {post.winner && <Fit max={92} lines={2}><ClubName name={post.winner} /></Fit>}
    </Frame>
  );
}

function Partner({ post }: { post: Post }) {
  return (
    <Frame backdrop={<Backdrop shot={post.look === 0 ? post.shots[1] : undefined} veil />}>
      <Fit max={144} lines={1} className={cn(css.tall, css.shine)}>{headline(post)}</Fit>
      <div className={css.partner}><div><Picture shot={post.shots[0]} /></div></div>
      {subtitle(post) && <Fit max={62} lines={2} className={cn(css.tall, css.accent)}>{subtitle(post)}</Fit>}
    </Frame>
  );
}

export function Poster({ post, daysLeft, ref }: { post: Post; daysLeft: number; ref?: Ref<HTMLDivElement> }) {
  const { width, height } = FORMATS[post.format];
  const content = {
    announcement: () => <Announcement post={post} />,
    recap: () => <Highlights post={post} />,
    quote: () => <Quote post={post} />,
    champion: () => <Champion post={post} />,
    partner: () => <Partner post={post} />,
    result: () => <Result post={post} />,
    results: () => <Rows post={post} scores />,
    match: () => <Match post={post} />,
    schedule: () => <Rows post={post} scores={false} />,
    five: () => <Five post={post} />,
    mvp: () => <Mvp post={post} />,
    leaders: () => <Leaders post={post} />,
    standings: () => <Standings post={post} />,
    club: () => <Club post={post} />,
    clubs: () => <Clubs post={post} />,
    country: () => <Country post={post} />,
    photo: () => <PhotoPost post={post} />,
    countdown: () => <Countdown post={post} daysLeft={daysLeft} />,
    numbers: () => <Numbers post={post} />,
  } satisfies Record<keyof typeof KINDS, () => ReactNode>;
  return (
    <div
      ref={ref} lang={post.lang}
      className={cn(css.poster, css[post.color], css[post.format], posterFonts, !post.effects && css.clean,
        post.modern && css.modern, post.mono && css.mono, !post.logo && css.noLogo)}
      style={{ width, height, "--accent": post.accent || undefined } as CSSProperties}
    >
      {content[post.kind]()}
      {post.footer && <div style={{ position: "absolute", left: 0, right: 0, bottom: post.format === "story" ? 170 : 30 }}><Foot post={post} /></div>}
    </div>
  );
}
