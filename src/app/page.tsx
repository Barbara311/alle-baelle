"use client";

import { useState } from "react";
import type { SportMagazineResponse } from "./api/personalize/route";
import sportData from "@/data/austrianSportData.json";

type Tone = "journalist" | "fanclub" | "tactic";
type Mode = "standard" | "ticker" | "compare";

const QUICK_INPUTS = [
  {
    label: "🏙️ Wien-Check",
    description: "Der schnelle Wien-Check",
    text: "Ich will alle Infos zu den Wiener Klubs Rapid und Austria – letzte Spiele, Derby-Analyse und Ausblick.",
  },
  {
    label: "🏆 Titelkampf",
    description: "Meisterschaftskampf Analyse",
    text: "Gib mir eine tiefe Analyse des Meisterschaftskampfs zwischen Salzburg und Sturm Graz mit Titelrechnung.",
  },
  {
    label: "🇦🇹 Nationalteam",
    description: "ÖFB-Spieler im Fokus",
    text: "Zeig mir nur Infos zu österreichischen Nationalteam-Spielern und wie sie sich in ihren Klubs schlagen.",
  },
];

const TONES: { id: Tone; label: string; icon: string; desc: string }[] = [
  { id: "journalist", label: "Sachlicher Journalist", icon: "📰", desc: "Nüchtern & präzise" },
  { id: "fanclub", label: "Fanklub-Leader", icon: "🔥", desc: "Emotional & leidenschaftlich" },
  { id: "tactic", label: "Taktik-Nerd", icon: "🎯", desc: "Analyse à la Sky" },
];

const TEAM_COLORS: Record<string, string> = {
  salzburg: "#EE0221",
  sturm: "#6b7280",
  rapid: "#019E4B",
  austria: "#7c3aed",
  lask: "#374151",
  wolfsberger: "#991b1b",
  hartberg: "#ea580c",
  blaufranken: "#1d4ed8",
};

function teamName(id: string) {
  return sportData.teams.find((t) => t.id === id)?.name ?? id;
}

function MatchCard({ match }: { match: (typeof sportData.recentMatches)[0] }) {
  const home = sportData.teams.find((t) => t.id === match.homeTeam);
  const away = sportData.teams.find((t) => t.id === match.awayTeam);
  const homeColor = TEAM_COLORS[match.homeTeam] ?? "#374151";
  const awayColor = TEAM_COLORS[match.awayTeam] ?? "#374151";

  return (
    <div className="rounded-xl border border-white/10 bg-gray-900/60 p-4 hover:border-white/20 transition-colors">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: homeColor }} />
          <span className="font-semibold text-sm truncate">{home?.shortName ?? match.homeTeam}</span>
        </div>
        <div className="text-center flex-shrink-0">
          <span className="text-2xl font-black text-white">
            {match.homeScore} – {match.awayScore}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
          <span className="font-semibold text-sm truncate text-right">{away?.shortName ?? match.awayTeam}</span>
          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: awayColor }} />
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {match.scorers.map((s, i) => (
          <span
            key={i}
            className="text-xs px-2 py-0.5 rounded-full"
            style={{
              backgroundColor: `${TEAM_COLORS[s.team]}22`,
              color: TEAM_COLORS[s.team] === "#1A1A1A" ? "#9ca3af" : TEAM_COLORS[s.team],
              border: `1px solid ${TEAM_COLORS[s.team]}44`,
            }}
          >
            ⚽ {s.player} {s.minute}&apos;
          </span>
        ))}
      </div>
      <p className="text-xs text-gray-500 mt-2">{match.venue} · Rd. {match.round}</p>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-white/10 bg-gray-900/60 p-4">
      <div className="skeleton h-4 rounded w-3/4 mb-3" />
      <div className="skeleton h-6 rounded w-1/2 mb-2" />
      <div className="skeleton h-3 rounded w-full mb-1" />
      <div className="skeleton h-3 rounded w-4/5" />
    </div>
  );
}

function MagazineDashboard({ data }: { data: SportMagazineResponse }) {
  return (
    <div className="space-y-6 fade-in">
      {/* Headline */}
      <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-950/40 to-gray-900/60 p-6 pulse-gold">
        <div className="flex items-start gap-3">
          <span className="text-3xl">📰</span>
          <div>
            <p className="text-xs text-amber-400/70 uppercase tracking-widest mb-1">Dein Magazin · {data.toneApplied}</p>
            <h2 className="text-xl font-black leading-tight text-white">{data.headline}</h2>
            <p className="mt-2 text-sm text-gray-300 leading-relaxed">{data.summary}</p>
          </div>
        </div>
      </div>

      {/* Relevant Matches */}
      {data.relevantMatches && data.relevantMatches.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">⚽ Spiele im Fokus</h3>
          <div className="space-y-3">
            {data.relevantMatches.map((m, i) => {
              const realMatch = sportData.recentMatches.find(
                (rm) => rm.id === m.matchId || `${rm.homeTeam}-${rm.awayTeam}` === m.matchId
              );
              return (
                <div key={i} className="rounded-xl border border-white/10 bg-gray-900/60 p-4 hover:border-amber-500/30 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold">{m.homeTeam} {m.score} {m.awayTeam}</span>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 10 }).map((_, ri) => (
                        <div
                          key={ri}
                          className="w-1.5 h-3 rounded-sm"
                          style={{ backgroundColor: ri < m.rating ? "#f5a623" : "#374151" }}
                        />
                      ))}
                      <span className="text-xs text-amber-400 ml-1">{m.rating}/10</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300 italic">&ldquo;{m.highlight}&rdquo;</p>
                  {realMatch && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {realMatch.scorers.map((s, si) => (
                        <span key={si} className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full">
                          ⚽ {s.player} {s.minute}&apos;
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Player Focus */}
      {data.playerFocus && data.playerFocus.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">🌟 Spieler-Spotlight</h3>
          <div className="grid grid-cols-1 gap-3">
            {data.playerFocus.map((p, i) => {
              const realPlayer = sportData.players.find(
                (rp) =>
                  rp.name.toLowerCase().includes(p.name.toLowerCase().split(" ")[0]) ||
                  p.name.toLowerCase().includes(rp.name.toLowerCase().split(" ")[0])
              );
              const teamColor = realPlayer ? TEAM_COLORS[realPlayer.team] : "#374151";
              return (
                <div
                  key={i}
                  className="rounded-xl p-4 transition-colors hover:brightness-110"
                  style={{
                    background: `linear-gradient(135deg, ${teamColor}18, rgba(17,24,39,0.9))`,
                    border: `1px solid ${teamColor}33`,
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-white">{p.name}</span>
                        <span className="text-xs text-gray-400">· {p.team}</span>
                      </div>
                      <p className="text-sm text-gray-300 leading-relaxed">{p.insight}</p>
                    </div>
                    <span className="text-sm font-bold flex-shrink-0 px-2 py-1 rounded-lg bg-black/30">
                      {p.formRating}
                    </span>
                  </div>
                  {realPlayer && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <div className="text-center bg-black/20 rounded-lg py-1.5">
                        <p className="text-lg font-black text-white">{realPlayer.stats.goals}</p>
                        <p className="text-xs text-gray-400">Tore</p>
                      </div>
                      <div className="text-center bg-black/20 rounded-lg py-1.5">
                        <p className="text-lg font-black text-white">{realPlayer.stats.assists}</p>
                        <p className="text-xs text-gray-400">Assists</p>
                      </div>
                      <div className="text-center bg-black/20 rounded-lg py-1.5">
                        <p className="text-lg font-black text-white">{realPlayer.stats.appearances}</p>
                        <p className="text-xs text-gray-400">Spiele</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Deep Dive */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">🔍 Deep Dive Analyse</h3>
        <div className="rounded-xl border border-white/10 bg-gray-900/60 p-5">
          <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">{data.deepDiveAnalysis}</p>
        </div>
      </div>

      {/* Ticker */}
      {data.ticker && data.ticker.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">📡 Live-Ticker</h3>
          <div className="rounded-xl border border-green-500/20 bg-gray-900/60 overflow-hidden">
            {[...data.ticker]
              .sort((a, b) => b.minute - a.minute)
              .map((entry, i) => (
                <div
                  key={i}
                  className="ticker-item flex items-start gap-3 px-4 py-3 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <div className="flex-shrink-0 w-10 text-center">
                    <span className="text-xs font-black text-green-400">{entry.minute}&apos;</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">{entry.event}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{entry.detail}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Comparison */}
      {data.comparison && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">⚖️ Spieler-Vergleich</h3>
          <div className="rounded-xl border border-white/10 bg-gray-900/60 overflow-hidden">
            <div className="grid grid-cols-3 border-b border-white/10">
              <div className="p-3 text-center font-bold text-amber-400 text-sm">{data.comparison.playerA}</div>
              <div className="p-3 text-center text-xs text-gray-500 flex items-center justify-center">vs</div>
              <div className="p-3 text-center font-bold text-blue-400 text-sm">{data.comparison.playerB}</div>
            </div>
            {data.comparison.categories.map((cat, i) => (
              <div key={i} className={`grid grid-cols-3 border-b border-white/5 last:border-0 ${i % 2 === 0 ? "bg-white/[0.02]" : ""}`}>
                <div className={`p-3 text-center text-sm font-semibold ${cat.winner === data.comparison?.playerA ? "text-amber-400" : "text-gray-300"}`}>
                  {cat.winner === data.comparison?.playerA && <span className="mr-1">🏆</span>}
                  {cat.valueA}
                </div>
                <div className="p-3 text-center text-xs text-gray-500 flex items-center justify-center">{cat.name}</div>
                <div className={`p-3 text-center text-sm font-semibold ${cat.winner === data.comparison?.playerB ? "text-blue-400" : "text-gray-300"}`}>
                  {cat.valueB}
                  {cat.winner === data.comparison?.playerB && <span className="ml-1">🏆</span>}
                </div>
              </div>
            ))}
            <div className="p-4 bg-gradient-to-r from-amber-950/30 to-blue-950/30 border-t border-white/10">
              <p className="text-sm text-center text-gray-200 italic">{data.comparison.verdict}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [userInput, setUserInput] = useState("");
  const [tone, setTone] = useState<Tone>("journalist");
  const [mode, setMode] = useState<Mode>("standard");
  const [playerA, setPlayerA] = useState("");
  const [playerB, setPlayerB] = useState("");
  const [tickerMatchId, setTickerMatchId] = useState("m1");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SportMagazineResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const playerNames = sportData.players.map((p) => p.name);

  async function handleGenerate() {
    if (mode === "standard" && !userInput.trim()) return;
    if (mode === "compare" && (!playerA || !playerB)) return;
    setIsLoading(true);
    setError(null);
    setResult(null);

    const effectiveInput =
      mode === "ticker"
        ? `Erstelle einen Live-Ticker für das Spiel ${tickerMatchId}`
        : mode === "compare"
        ? `Vergleiche ${playerA} mit ${playerB} anhand der letzten Statistiken`
        : userInput;

    try {
      const res = await fetch("/api/personalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userInput: effectiveInput,
          tone,
          mode,
          playerA: mode === "compare" ? playerA : undefined,
          playerB: mode === "compare" ? playerB : undefined,
          matchIdForTicker: mode === "ticker" ? tickerMatchId : undefined,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unbekannter Fehler");
    } finally {
      setIsLoading(false);
    }
  }

  const canGenerate =
    !isLoading &&
    (mode === "standard" ? userInput.trim().length > 0 : true) &&
    (mode === "compare" ? playerA !== "" && playerB !== "" : true);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-white/8 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center font-black text-black">
              ⚽
            </div>
            <div>
              <h1 className="font-black text-base leading-tight">Alle Bälle in der Luft</h1>
              <p className="text-xs text-gray-500">KI-Sport-Magazin · Österreich</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs text-gray-500">
            <span>🏆 Bundesliga Rd. 28</span>
            <span className="text-amber-400 font-semibold">● LIVE</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">

          {/* LEFT: Input Panel */}
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-black mb-1">
                Dein Sport-Tag,{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200">
                  deine Regeln.
                </span>
              </h2>
              <p className="text-sm text-gray-400">
                Sag der KI, was dich interessiert – sie baut dein persönliches Sport-Magazin.
              </p>
            </div>

            {/* Mode Selector */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Modus wählen</p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "standard", label: "📋 Magazin", desc: "Personalisiert" },
                    { id: "ticker", label: "📡 Ticker", desc: "Liveticker-Sim" },
                    { id: "compare", label: "⚖️ Vergleich", desc: "Spieler vs Spieler" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className={`rounded-xl p-3 text-left transition-all border ${
                      mode === m.id
                        ? "border-amber-500/60 bg-amber-950/30 text-amber-300"
                        : "border-white/10 bg-gray-900/40 text-gray-400 hover:border-white/20 hover:text-gray-200"
                    }`}
                  >
                    <p className="font-semibold text-sm">{m.label}</p>
                    <p className="text-xs mt-0.5 opacity-70">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Mode-specific content */}
            {mode === "standard" && (
              <>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Schnell-Auswahl</p>
                  <div className="space-y-2">
                    {QUICK_INPUTS.map((q) => (
                      <button
                        key={q.label}
                        onClick={() => setUserInput(q.text)}
                        className={`w-full rounded-xl px-4 py-3 text-left transition-all border text-sm ${
                          userInput === q.text
                            ? "border-amber-500/60 bg-amber-950/20 text-amber-300"
                            : "border-white/10 bg-gray-900/40 text-gray-300 hover:border-white/20 hover:text-white"
                        }`}
                      >
                        <span className="font-semibold">{q.label}</span>
                        <span className="text-gray-500 ml-2 text-xs">{q.description}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Eigene Anfrage</p>
                  <textarea
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    placeholder="Wie sieht dein Sport-Tag heute aus? z.B. 'Ich will nur Infos zu Sturm Graz und Nationalteam-Spielern'..."
                    rows={4}
                    className="w-full rounded-xl border border-white/10 bg-gray-900/60 px-4 py-3 text-sm text-white placeholder-gray-500 resize-none focus:outline-none focus:border-amber-500/50 transition-colors"
                  />
                </div>
              </>
            )}

            {mode === "ticker" && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Spiel für Ticker auswählen</p>
                <div className="space-y-2">
                  {sportData.recentMatches.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setTickerMatchId(m.id)}
                      className={`w-full rounded-xl px-4 py-3 text-left transition-all border ${
                        tickerMatchId === m.id
                          ? "border-green-500/60 bg-green-950/20 text-green-300"
                          : "border-white/10 bg-gray-900/40 text-gray-300 hover:border-white/20"
                      }`}
                    >
                      <p className="font-semibold text-sm">
                        {teamName(m.homeTeam)} {m.homeScore}:{m.awayScore} {teamName(m.awayTeam)}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">{m.date} · Rd. {m.round}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === "compare" && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Spieler A</p>
                  <select
                    value={playerA}
                    onChange={(e) => setPlayerA(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-gray-900/60 px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="">-- Spieler wählen --</option>
                    {playerNames.map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
                <div className="text-center text-2xl font-black text-gray-600">vs</div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Spieler B</p>
                  <select
                    value={playerB}
                    onChange={(e) => setPlayerB(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-gray-900/60 px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="">-- Spieler wählen --</option>
                    {playerNames.filter((n) => n !== playerA).map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Tone Selector */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Tonspur wählen</p>
              <div className="grid grid-cols-3 gap-2">
                {TONES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTone(t.id)}
                    className={`rounded-xl p-3 text-left transition-all border ${
                      tone === t.id
                        ? "border-amber-500/60 bg-amber-950/30"
                        : "border-white/10 bg-gray-900/40 text-gray-400 hover:border-white/20"
                    }`}
                  >
                    <p className="text-lg">{t.icon}</p>
                    <p className={`font-semibold text-xs mt-1 ${tone === t.id ? "text-amber-300" : ""}`}>{t.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate */}
            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="w-full rounded-xl py-4 font-bold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed
                bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500
                text-black shadow-lg hover:shadow-amber-500/25 active:scale-[0.98]"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
                  </svg>
                  KI arbeitet...
                </span>
              ) : (
                "✨ Magazin generieren"
              )}
            </button>

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-4 text-sm text-red-400">
                ⚠️ {error}
              </div>
            )}
          </div>

          {/* RIGHT: Dashboard */}
          <div className="space-y-5">
            {/* Upcoming matches */}
            <div className="hidden lg:block">
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">📅 Nächste Spiele</p>
              <div className="grid grid-cols-2 gap-2">
                {sportData.upcomingMatches.slice(0, 4).map((m) => (
                  <div key={m.id} className="rounded-xl border border-white/10 bg-gray-900/40 p-3">
                    <span className="text-xs font-bold">
                      {sportData.teams.find((t) => t.id === m.homeTeam)?.shortName} vs{" "}
                      {sportData.teams.find((t) => t.id === m.awayTeam)?.shortName}
                    </span>
                    <p className="text-xs text-gray-500 mt-0.5">{m.date} · {m.time}</p>
                    <p className="text-xs text-amber-400 mt-1 truncate">{m.importance}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent results (shown before AI result) */}
            {!result && !isLoading && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">⚽ Letzte Ergebnisse</p>
                <div className="space-y-2">
                  {sportData.recentMatches.map((m) => (
                    <MatchCard key={m.id} match={m} />
                  ))}
                </div>
              </div>
            )}

            {/* Loading */}
            {isLoading && (
              <div className="space-y-4">
                <div className="skeleton h-5 rounded w-1/3" />
                {Array.from({ length: 4 }).map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            )}

            {/* AI Result */}
            {result && <MagazineDashboard data={result} />}
          </div>
        </div>
      </main>

      <footer className="border-t border-white/8 py-4 text-center text-xs text-gray-600">
        Alle Bälle in der Luft · KI-generierte Inhalte · Daten: ADMIRAL Bundesliga 2025/26
      </footer>
    </div>
  );
}
