"use client";

import { TEAMS, GAMES, teamKnown } from "@/lib/tournament/schedule";
import { useFeed } from "@/lib/tournament/store";
import type { Game } from "@/lib/tournament/types";
import { useCopy } from "./copy";
import { TeamCrest } from "./crest";
import { Fixture, LiveHeading } from "./score";

function TeamFixture({ game, id }: { game: Game; id: string }) {
  const known = useFeed((s) => teamKnown(game, game.home.id === id ? 0 : 1, s));
  return known ? <Fixture game={game} /> : null;
}

export function TeamPageContent({ id }: { id: string }) {
  const t = useCopy();
  const team = TEAMS.find((item) => item.id === id)!;
  const games = GAMES.filter((g) => g.home === team || g.away === team);
  return (
    <>
      <LiveHeading page="team" title={team.name}>
        <TeamCrest team={team} size={96} className="mb-5 block h-28 w-24" />
        <p className="text-eyebrow text-accent">{t.team} · {team.category} · {team.code}</p>
      </LiveHeading>
      <div className="container-edge mx-auto py-12 md:py-16">
        <section>
          <h2 className="mb-6 text-big">{t.fixtures}</h2>
          <ul className="divide-y divide-line-strong border-y border-line-strong">
            {games.map((game) => <TeamFixture key={game.id} game={game} id={id} />)}
          </ul>
        </section>
        <section className="mt-14">
          <h2 className="mb-6 text-big">{t.roster}</h2>
          <ul className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {team.players.map((player) => (
              <li key={player.id} className="flex items-center gap-4 border-t border-line-strong py-4">
                <span className="w-10 font-mono text-sm text-ink/65">#{player.number}</span>
                <span className="font-display text-2xl">{player.name}</span>
                <span title={t.position} className="ml-auto text-eyebrow text-ink/65">{player.position}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
