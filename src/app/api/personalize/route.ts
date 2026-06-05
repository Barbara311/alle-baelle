import { anthropic } from "@ai-sdk/anthropic";
import { generateObject } from "ai";
import { z } from "zod";
import sportData from "@/data/austrianSportData.json";

const SportMagazineSchema = z.object({
  headline: z.string().describe("Packende Hauptschlagzeile des personalisierten Magazins"),
  summary: z.string().describe("Kurze Zusammenfassung (2-3 Sätze) der wichtigsten Neuigkeiten"),
  relevantMatches: z.array(z.object({
    matchId: z.string(),
    homeTeam: z.string(),
    awayTeam: z.string(),
    score: z.string(),
    highlight: z.string().describe("Das spannendste Moment des Spiels in einem Satz"),
    rating: z.number().min(1).max(10).describe("Spielbewertung 1-10"),
  })).describe("Die relevantesten Spiele für den Nutzer"),
  playerFocus: z.array(z.object({
    name: z.string(),
    team: z.string(),
    insight: z.string().describe("Personalisierte Einschätzung des Spielers"),
    formRating: z.enum(["🔥 Topform", "✅ Gut", "😐 Mittelfeld", "📉 Formtief"]),
  })).describe("Spieler-Spotlight passend zu den Nutzer-Interessen"),
  deepDiveAnalysis: z.string().describe("Ausführliche taktische oder emotionale Analyse (4-6 Sätze) im gewählten Ton"),
  toneApplied: z.string().describe("Welcher Ton wurde angewendet"),
  ticker: z.array(z.object({
    minute: z.number(),
    event: z.string(),
    detail: z.string(),
  })).optional().describe("Live-Ticker-Einträge falls angefordert"),
  comparison: z.object({
    playerA: z.string(),
    playerB: z.string(),
    categories: z.array(z.object({
      name: z.string(),
      valueA: z.string(),
      valueB: z.string(),
      winner: z.string(),
    })),
    verdict: z.string(),
  }).optional().describe("Spielervergleich falls angefordert"),
});

export type SportMagazineResponse = z.infer<typeof SportMagazineSchema>;

export async function POST(request: Request) {
  try {
    const { userInput, tone, mode, playerA, playerB, matchIdForTicker } = await request.json();

    const toneInstructions = {
      journalist: "Schreibe sachlich, präzise und nüchtern wie ein erfahrener Sportjournalist der APA. Fakten first, Emotionen last.",
      fanclub: "Schreibe leidenschaftlich, emotional und mit Fanclub-Energie! Benutze Ausrufezeichen, zeige Begeisterung oder Frustration, sprich die Fans direkt an!",
      tactic: "Analysiere wie ein Taktikexperte à la Sky-Analyse. Verwende Fußballfachbegriffe: Pressing, Gegenpressing, 4-3-3, Raumdeckung, Halbraumstürmer. Sachlich aber tiefgründig.",
    };

    const selectedTone = toneInstructions[tone as keyof typeof toneInstructions] || toneInstructions.journalist;

    let modeInstructions = "";
    if (mode === "ticker" && matchIdForTicker) {
      const match = sportData.recentMatches.find((m) => m.id === matchIdForTicker);
      modeInstructions = `
TICKER-MODUS: Erstelle einen dramatischen Live-Ticker für das Spiel ${match?.homeTeam} vs ${match?.awayTeam} (${match?.homeScore}:${match?.awayScore}).
Generiere 8-12 Ticker-Einträge mit Minuten (1-90+) und spannenden Ereignissen.
Nutze die echten Torschützen aus den Daten und fülle den Rest mit fiktiven aber realistischen Ereignissen.
      `;
    } else if (mode === "compare" && playerA && playerB) {
      modeInstructions = `
VERGLEICHS-MODUS: Vergleiche ${playerA} mit ${playerB} direkt anhand der JSON-Daten.
Erstelle einen strukturierten Vergleich in den Kategorien: Tore, Assists, Zweikampfquote, Passquote, Einsatzminuten, Wert für die Mannschaft.
Küre einen klaren Gewinner mit Begründung.
      `;
    }

    const prompt = `Du bist der KI-Sportredakteur des österreichischen Sport-Magazins "Alle Bälle in der Luft".

NUTZERWUNSCH: "${userInput}"

TONSTIL: ${selectedTone}

${modeInstructions}

VERFÜGBARE SPORT-DATEN (Österreichische Bundesliga, Saison 2025/26):
${JSON.stringify(sportData, null, 2)}

AUFGABE:
Erstelle ein maßgeschneidertes Sport-Magazin basierend auf dem Nutzerwunsch und den Daten.
- Filtere die Daten nach den Interessen des Nutzers
- Wähle 1-3 relevante Spiele aus
- Hebe 1-3 Spieler hervor, die für den Nutzer interessant sind
- Schreibe die Deep-Dive-Analyse im angegebenen Tonstil
- Sei kreativ aber bleib bei den Fakten aus den JSON-Daten
- Verwende österreichische Ausdrücke und Bezüge (Merkur Arena, Allianz Stadion, etc.)
- Falls Ticker-Modus: Fülle die ticker-Eigenschaft mit dramatischen Einträgen
- Falls Vergleichs-Modus: Fülle die comparison-Eigenschaft mit dem Spielervergleich`;

    const result = await generateObject({
      model: anthropic("claude-opus-4-8"),
      schema: SportMagazineSchema,
      prompt,
    });

    return Response.json(result.object);
  } catch (error) {
    console.error("Personalize API error:", error);
    return Response.json(
      { error: "Fehler beim Generieren des Magazins. Bitte versuche es erneut." },
      { status: 500 }
    );
  }
}
