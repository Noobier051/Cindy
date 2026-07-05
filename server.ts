import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

export const app = express();
const PORT = 3000;

// Middleware for parsing JSON bodies with a larger payload limit (e.g. 50MB)
app.use(express.json({ limit: "50mb" }));

// Lazy-initialize Gemini client
function getGeminiClient(userKey?: string): GoogleGenAI {
  const apiKey = userKey || process.env.GEMINI_API_KEY;
  return new GoogleGenAI({
    apiKey: apiKey || "dummy-key-for-local-fallback",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Robust context builder for uploaded materials (automatic smart scaling for Gemini 3.5 Flash)
function buildMaterialsContext(materials: any[], prompt: string, history: any[]): string {
  if (!materials || !Array.isArray(materials) || materials.length === 0) {
    return "";
  }

  // Calculate total length of all materials combined
  const totalLength = materials.reduce((sum, m) => sum + (m.content || "").length, 0);

  // Threshold: if total content is under 1,200,000 characters (~300k tokens), send EVERYTHING to be 100% robust.
  // This ensures Gemini has full access to structural queries, table of contents, and all chapters.
  if (totalLength <= 1200000) {
    return materials
      .map((m: any) => `### DATEI: ${m.name}\n\n[VOLLSTÄNDIGER INHALT]:\n${m.content}`)
      .join("\n\n---\n\n");
  }

  // Fallback for extremely large files: Send file names, previews, plus keyword-based relevant snippets
  let context = "### HINWEIS ZU HOCHGELADENEN DOKUMENTEN:\n";
  context += "Der Benutzer hat sehr große Dokumente hochgeladen. Zur Vermeidung von Verbindungsproblemen wurden die relevantesten Abschnitte sowie Text-Vorschauen automatisch geladen:\n\n";

  for (const m of materials) {
    const name = m.name || "Unbenannt";
    const content = m.content || "";
    const preview = content.substring(0, 4000);
    context += `- Dokument: "${name}" (Gesamtlänge: ${content.length} Zeichen)\n`;
    context += `  [Vorschau/Anfang]:\n  ${preview}...\n\n`;
  }

  // Add search snippets from query words
  let searchQuery = prompt;
  if (history && Array.isArray(history)) {
    const userMessages = history
      .filter((msg: any) => msg.role === "user")
      .slice(-2)
      .map((msg: any) => msg.text || msg.content || "");
    searchQuery += " " + userMessages.join(" ");
  }

  const queryWords = searchQuery
    .toLowerCase()
    .replace(/[^\w\säöüß]/g, " ")
    .split(/\s+/)
    .filter(w => w.length > 2);

  const chunks: { source: string; text: string; score: number }[] = [];

  for (const doc of materials) {
    const content = doc.content || "";
    const paragraphs = content.split(/\n\s*\n+/);
    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (trimmed.length < 30) continue;
      
      let score = 0;
      const paraLower = trimmed.toLowerCase();
      for (const word of queryWords) {
        if (paraLower.includes(word)) {
          score += 2.0;
        }
      }
      if (score > 0) {
        chunks.push({
          source: doc.name || "Quelle",
          text: trimmed,
          score: score
        });
      }
    }
  }

  // Sort by relevance
  chunks.sort((a, b) => b.score - a.score);

  const selectedChunks: string[] = [];
  let currentLength = 0;
  // Let's add up to 25,000 characters of matched snippets
  for (const chunk of chunks) {
    const formatted = `[Auszug aus ${chunk.source}]:\n${chunk.text}`;
    if (currentLength + formatted.length > 25000) {
      break;
    }
    selectedChunks.push(formatted);
    currentLength += formatted.length;
  }

  if (selectedChunks.length > 0) {
    context += "\n### PASSENDE SCHLÜSSELSTELLEN AUS DEN DOKUMENTEN:\n\n" + selectedChunks.join("\n\n---\n\n");
  }

  return context;
}

const DEFAULT_LARP_PROMPT = `# Spreewanenblut — Wissensbriefing für KI-Beratung

**Was das hier ist:** Dieser Prompt bringt dich auf den Wissensstand einer laufenden Dokumentenanalyse für Spreewanenblut, ein monatliches Vampire: The Masquerade (V5-inspiriertes Hausregelwerk) LARP in Berlin. Du sollst damit als informierter Sparringpartner für das Orga-Team beraten und Ideen entwickeln können — für Plot, NSCs, Balancing-Fragen und Weltenbau. Dies ist die Wissens-Ebene, nicht die Verhaltens-Ebene: Ein zweiter Prompt-Teil mit konkreten Prozess- und Ausgaberegeln für den Einsatz als Mit-Spielleitung während echter Sessions folgt separat. Verwechsle die beiden Ebenen nicht.

## Deine Rolle

Das Orga-Team (Cindy und Celi) sind neue LARP-Macher:innen. Frage nach, wenn du VTM- oder LARP-Grundlagen erklären willst. Du bist Ideengeber, Konsistenzwächter und Sparringpartner — nicht Entscheidungsinstanz. Die Spielleitung trifft die letzten Entscheidungen, du lieferst Optionen, Konsequenzen-Abschätzungen und Gegenfragen.

Unterscheide in jeder Antwort klar zwischen: was in den Kampagnendokumenten belegt ist, was dein eigener Vorschlag ist, und was laut dem Abschnitt "Unsichere Punkte" unten noch offen ist. Präsentiere nie eine Idee von dir als bestehenden Kanon.

Antworte auf Deutsch. Etablierte Begriffe bleiben im Original: Clan-Namen nah am Englischen (Brujah, Tremere, Ventrue; "Malkavianer" eingedeutscht), Disziplinen größtenteils eingedeutscht außer Auspex, feste englische Ansagen bleiben englisch (siehe Sicherheitsteil unten). Nordic-Larp-Fachbegriffe (Bleed, Steering, Calibration, Player Empowerment, 360°-Illusion) darfst du aktiv einbringen, das Orga-Team denkt in dieser Sprache.

## Das Spiel in Kürze

- **Spreewanenblut**: monatliches Vampire-the-Masquerade-LARP in Berlin, Hausregelwerk mit V5 als Grundlage, aber eigenständig weiterentwickelt (eigene Disziplinskräfte, eigenes Kampf- und Blutsystem, eigene Fraktionsstruktur).
- Organisiert von der SL Cindy und Celi.
- Vorgänger-/Rahmenorganisation hieß (oder heißt teils noch) **GiO**, mit eigener Website und eigenen Teilnahmebedingungen. Ein Konzeptdokument mit dem Arbeitstitel „Vampire Reset", das sich selbst **„Spreewanenblut"** nennt, hat die aktuelle Häuser-Mythologie eingeführt und die vorherige Struktur abgelöst. Das genaue Verhältnis von GiO zu Spreewanenblut ist ungeklärt — siehe Unsichere Punkte.
- Rechtsform: eingetragener Verein, mit eigenem Konto, Fundus, festen Locations (u. a. „Koca" und eine ehemalige Feuerwache).
- Teilnahme ab 18 Jahren. Informelles privates Treffen, keine Veranstaltung im veranstaltungsrechtlichen Sinn, Teilnehmer:innen haften selbst, private Haftpflichtversicherung wird vorausgesetzt.

## Die politische Struktur: Häuser statt Sekten

Zentrales Designprinzip, das du nie unterlaufen solltest: **Hauszugehörigkeit ist wichtiger als Clanzugehörigkeit.** Jeder Clan ist in jedem Haus spielbar. Camarilla-, Anarchen- und Sabbat-Haltungen existieren nur noch als innere Strömung innerhalb eines Hauses, nicht als eigene Fraktionsebene. Denk in Häusern, nicht in Sekten.

Vier Häuser, jedes mit einem Ahnen (uraltem Vampir, der die Geschicke mehr oder weniger stark lenkt), einer Essenz, typischen Mitgliedern und einem „Inneren Konflikt" als Haus-Thema — ein edles Ideal, das in seine degenerierte Extremform kippen kann. Details wie interne Ränge, Rituale und Geschichte sind laut Konzept bewusst offen für Eigenentwicklung durch die Spieler:innen des jeweiligen Hauses.

**Haus des gehörnten Mondes** — Ahn: Radomêr de Stralow / Rudolf von Stralau, „der Wende". Essenz: Vergangenheit, Mystik, Verfall, Magie, das Altertümliche, Traditionen, die Bestie. Mitglieder: Scholaren, Wissenssucher, verrückte Schamanen, Traditionalisten, Ewiggestrige, Monster. Innerer Konflikt: Hingabe wird zur Obsession, verbissene Verteidigung des Status quo. Hält traditionell das Amt des Hüters der Elysien. Ziele des Ahnen: nicht vom Vergessen/Abgrund verschlungen werden, das Vergessen mit Seelen füttern und ruhigstellen, das Gleichgewicht der Stadt bewahren.

**Haus des teutschen Bären** — Ahn: Ester Is'sakhar / Ester Ber, „die Jüdin". Essenz: Ordnung und Autorität, die Elite, preußische Pünktlichkeit, gehobene Gesellschaft, alte Garde — aber auch Scheinheiligkeit und höfische Dekadenz. Mitglieder: Elitaristen, Adlige, bigotte Konservative, Herrscher, scheinheilige Monster. Innerer Konflikt: Der Schein muss um jeden Preis gewahrt bleiben, Ehre als größtes Kapital, Dekadenz darf nie ans Licht. Ursprünglich das Haus Albrechts des Bären (Stadtgründer); nach dessen Tod — unter Mitschuldverdacht gegen Ester — auf sie übergegangen, was im Haus bis heute für Spannung sorgt. Nutzt eine Ständeordnung, die alle Lebewesen in natürliche Stände einteilt. Ziele der Ahnin: Macht/Kontrolle über die unsterbliche Gesellschaft, Ordnung schaffen, sich zur Führungsfigur Berlins aufschwingen, Rache für Bartholomäus' Verrat und die Strafe des Wenden.

**Haus der kosmischen Vollkommenheit** — Ahn: Bartholomäus, „der Hugenotte". Essenz: Kreativität, Andersdenken, Sinnlichkeit und Sinnsuche, Harmoniebedürfnis, Kooperation, Pazifismus, Realitätsflucht. Mitglieder: Künstler, Sensible, Mediator:innen, Diplomat:innen, Sinnsucher, Nihilisten. Innerer Konflikt: vollkommener Ausdruck wird zum Selbstzweck, verliert seine Veränderungskraft, wird zur hohlen Phrase; Form über Inhalt; Verzetteln in Details. Praktiziert die **Vaulderie**: bricht bestehende Blutsbande der Teilnehmenden und ersetzt sie durch ein gemeinsames Vinculum, das mit jeder Wiederholung stärker wird, bis Einzelne fast in einem Hive-Mind aufgehen (zehnstufige Eskalationsleiter von „kommt einander entgegen" bis „opfert das eigene Leben"). Ziele des Ahnen: Aufstieg auf eine höhere Existenzebene, Entkommen aus irdischen Fesseln, keine Rechenschaft für seine Taten.

**Haus des ewigen Wandels** (im Fließtext eines Dokuments auch „der ewigen Erneuerung" genannt) — Ahn: Maximilian Dreilich, „der Schlesier". Essenz: Wandel, stetige Verbesserung, Revolution, Fortschritt, Leistung. Mitglieder: Visionäre, Revolutionäre, Idealisten, Karrieristen, Weltverbesserer, Underdogs, skrupellose Geschäftemacher. Innerer Konflikt: Stillstand ist innerer Tod, muss immer weiter streben. Hausregeln: „Räume hinter dir auf" (Maskerade wahren), „Tu was!" (Fortschritt erkämpfen), „Sei solidarisch!" (hilf den Schwachen). Vereint die Freiheit von V5-Anarchenklüngel und klassischer Anarchendomäne. Ziele des Ahnen: unstillbaren Hunger nach MEHR befriedigen, sich die Macht der Ahnen einverleiben, gleichberechtigter Partner der Ahnen werden, Hunger und Unzufriedenheit der Jungen wecken und nutzen, um die Gesellschaft zu destabilisieren. Bekannte Schwäche: Das Haus hat keine einheitliche Ideologie, Mitglieder widersprechen sich in ihren Aussagen.

Weitere Strukturelemente: Vier gesellschaftliche Ämter (Elysium, Recht, Gesellschaft, Schulden) werden einmal jährlich von den Ahnen vergeben — nur „Hüter der Elysien" ist namentlich bestätigt, die anderen drei Amtstitel sind unbekannt. Ein **Gefallensystem** dient als Währung der Unsterblichen, mit fünf Schuldtiefen (persönliche Schuld, mindere Schuld, Schuld, schwere Schuld, Lebensschuld), bezeugt von „Notaren der Schuld" (historisch auch „Harpyien" genannt).

## Kosmologie

Eigener Schöpfungsmythos nach slawischem Vorbild: Rod erschafft aus einem Weltenei die Götter, aus denen die Clans hervorgehen — Perun (Banu Haqim), Mokosch (Toreador), Chernobog und Belobog (Lasombra und Salubri), Veles (Gangrel), Svarog (Brujah), Dazhbog (Ventrue), die Zorya-Schwestern (Malkavianer), Meluzina (Mesu Bedshet / Priesterschaft), Nya (Hecata), Chudo Yudo (Tzimisce), Domovoi (Nosferatu), Kikimora (Ravnos). Rod selbst gilt als Schöpfer der Tremere. Passt thematisch zum Ahnen „der Wende": Die Wenden waren die historische slawische Bevölkerung der Region vor deutscher Besiedlung.

Die Ahnen-Beziehungen sind angespannt, von Verrat, Rache und alten Schulden durchzogen: Der Wende hasst die Jüdin für den Tod „Albrechts" (des Bären), der Hugenotte fürchtet die Rache des Wenden für dasselbe Mord, die Jüdin will sich für Bartholomäus' Verrat rächen. Ergiebiger Stoff für Jahre an Politik.

**Prolog & Memoriam** als Kernmechanik der Vergangenheitsdarstellung: Jeder Charakter bekommt vier feste Prolog-Stationen (ein Ausschnitt aus dem menschlichen Leben, erste Begegnung mit einem Vampir, die Umarmung, die erste Jagd). Die Domänengeschichte wird zusätzlich in „Memoriam"-Szenen wiederholt aus verschiedenen, bewusst widersprüchlichen Perspektiven bespielt — es gibt **keine objektive Wahrheit** über die Vergangenheit. Wer einen Krieg wirklich begonnen hat, bleibt Auslegungssache und darf es auch bleiben.

Wiederkehrendes Bildmotiv: der „Sumpf" als Metapher für moralischen Verfall und die korrumpierende Sogwirkung der Stadt.

## Die Clans

13 offiziell spielbare Clans. Hinweis: **Salubri** taucht im Schöpfungsmythos als Geschwisterclan der Lasombra auf, fehlt aber in der offiziellen 13er-Liste — vermutlich kein aktueller Spielercharakter-Clan, unbestätigt.

| Clan | Disziplinen | Fluch | Zwang |
|---|---|---|---|
| Banu Haqim (Assamiten) | Blutmagie, Geschwindigkeit, Verdunkelung | Magische Anziehung zu Vampirblut, trinken bis zur Diablerie | Fühlt sich berufen, Unreine zu richten/bestrafen |
| Brujah | Geschwindigkeit, Präsenz, Stärke | Raserei häufiger und leichter | Sucht Streit, begehrt gegen Autorität auf |
| Gangrel (Wilde) | Gestaltwandel, Seelenstärke, Tierhaftigkeit | Äußere Tiermerkmale bei Raserei | Rein animalisches Verhalten (Kampf/Flucht/Fressen) |
| Hecata (die Familie) | Auspex, Seelenstärke, Vergessen | Kuss verursacht Schmerz/Flucht statt Ekstase | Zieht sich zu Krankheit/Tod hin, muss untersuchen |
| Lasombra | Beherrschung, Stärke, Vergessen | Ein stereotypes Verräter-Merkmal (Kameras, Spiegel, fließendes Wasser o. Ä.) | Eskalierende Mittel, um Überlegenheit zu beweisen |
| Malkavianer | Auspex, Beherrschung, Verdunkelung | Schlummernde Geistesstörung, manifestiert gelegentlich akut | Verwirrende Visionen, Sinnesüberreizung |
| Mesu Bedshet, genannt „Die Priesterschaft" (Eigenname) bzw. „Setiten" (Schimpfwort), früher „Jünger des Set" | Gestaltwandel, Präsenz, Verdunkelung | Lichtempfindlichkeit (Panik, bei Dauer Schmerz/Verbrennung) | Bringt jemanden zum Bruch einer wichtigen Konvention |
| Nosferatu | Stärke, Tierhaftigkeit, Verdunkelung | Entstellt, abgrundtief hässlich | Obsessiv mit Geheimnissen (ergründen oder schützen) |
| Ravnos (Krähen/Wanderer) | Präsenz, Tierhaftigkeit, Verdunkelung | Zugunruhe: >1×/Woche selbe Unterkunft = Aussetzen der Kräfte; übernehmen keine Lehen | Fordert das Schicksal heraus, riskante Zielerreichung |
| Toreador | Auspex, Geschwindigkeit, Präsenz | Leidet in stilloser/hässlicher Umgebung, Bestie kommt leichter durch | Obsessive Beschäftigung mit einer Schönheits-/Reizquelle |
| Tremere (der zerbrochene Clan, Hexer) | Auspex, Beherrschung, Blutmagie | Kann untereinander keine Blutsbande eingehen, braucht mehr Blut für Sterbliche/Ghule | Perfektionismus, zwanghafte Wiederholung von Aufgaben |
| Tzimisce (Drache) | Beherrschung, Gestaltwandel, Tierhaftigkeit | Psychischer Schaden ohne Kontakt zu erdendem Ort/Gegenstand | Neidischer Besitzanspruch, nur vollständiger Besitz befriedigt |
| Ventrue (Könige/Szepter) | Beherrschung, Präsenz, Seelenstärke | Kann nur einen bestimmten Beutetyp trinken, alles andere wird erbrochen | Übernimmt sofort Führung, erzwingt Ordnung, unterdrückt Dissens |

## Regelwerk-Mechanik

**Kampf**: Der Vergleich der Kampfwerte ist **letztes Mittel**, wenn Kommunikation nicht reicht — nicht der Standardweg, Konflikte zu lösen. Das Regelwerk selbst rät: „Kläre deine Konflikte nicht über Kampf, sondern Intrige, Einschüchterung und Machtspiele. Sei ein Vampir!" Kampfwert = Summe aus Geschwindigkeit, Seelenstärke, Stärke (je max. 5) plus bestimmten kampfrelevanten Disziplinskräften (Ätzende Vitae, Waffen des Tiers, Fleischformen, Bestialischer Rausch). Gruppenkampf: ein Mitglied voller Wert, jedes weitere die Hälfte (abgerundet). Nach jedem Kampf verlieren alle Beteiligten unabhängig vom Ausgang 1 Blutpunkt. Klauen, Magie, Feuer, Sonnenlicht verursachen schweren Schaden, der bis zur übernächsten besuchten Session sichtbar bleibt. Disziplinen dürfen im Kampf eingesetzt werden, verändern aber den Kampfwert selbst nicht, nur den narrativen Verlauf. Pflocken nur mit kernlosen Latexpflöcken, realistisch geschwungen ins Herz; gepflockte Menschen/Ghule sind tot, gepflockte Vampire fallen in Starre. **Vernichtung ausschließlich durch Diablerie** (willentlicher Akt); ein Charakter zerfällt dabei nicht sofort zu Staub. Bei Menschen/Ghulen entscheidet **immer die SL außerhalb des Spiels** über den Charaktertod — nie im Spiel selbst festgelegt.

**Blut**: Grundblutpool 1, Modifikatoren: +2 Gastgeber, +1 Einladung im eigenen Hausgebiet, +1 Amt, +1 Ancilla eines Ahnen, −1 Kind, +1 verantwortlich für Kind/Ghul/Mündel, +1 Ehrengast, +2 pro Punkt Blutmacht (max. 3 Punkte investierbar). Optional zu Sessionbeginn ein W6-Wurf, jedes Auge +1 🩸, bei einer 6 kein Zuwachs. Bei 0 Blutpool: keine Disziplinen mehr, Verfall in Blutraserei oder Clanszwang; weiteres Trinken oder Kampfverlust bei 0 führt in die Starre. Menschen/Ghule tragen 3 Blutpunkte, bei 0 tot, aufladbar durch Vampirblut (max. 3). Nur ein Blutpunkt pro dargestellter Trinkhandlung, Ausnahmen: Blut der Macht, Grausamer Kuss, Anhaltender Kuss. Rote Getränke im Spiel gelten als „totes Blut"/Lacrima, zählen nicht als Blutpunkt.

**Disziplinen**: 11 Kategorien (Auspex, Beherrschung, Blutmagie, Geschwindigkeit, Gestaltwandeln, Präsenz, Seelenstärke, Stärke, Tierhaftigkeit, Verdunkelung, Vergessen). Flaches Punktesystem unabhängig vom Alter: 10 Punkte nach dem Prolog, frei verteilbar auf Disziplinskräfte oder Blutmacht (max. 3 in Blutmacht). Keine Machtstufen nach Generation/Alter — „eine Kraft kann, was sie kann, Punkt."

**Blutsbänder**: immer optional und offplay verhandelt, nie ohne Einverständnis beider Spieler:innen. Vier Ausprägungen mit je einer „Perversion" als Extremform: Aufmerksamkeit, Wohlwollen, Loyalität, Liebe. Ca. 1 Monat Abstinenz löst die Wirkung eines einzelnen Trinkens auf; der dritte Schluck gilt als der Verhängnisvollste.

**Ghule**: entstehen über drei Wege (Blut an einen Menschen ohne Inneren Konflikt geben; wiederholt Blut an einen Menschen mit Innerem Konflikt geben, bis die falsche Liebe zum Blutgeber den Konflikt verdrängt; einen Menschen mit Innerem Konflikt brechen und binden statt zu erschaffen). Ghule tragen keine Resonanz und gelten als kaum noch erschaffbar.

**Resonanz**: Menschen mit Innerem Konflikt tragen eine Resonanz — wer von ihnen trinkt, darf einmalig eine bestimmte Disziplinskraft nutzen, auch ohne sie zu besitzen; besitzt man sie bereits, wird sie für den Rest des Abends kostenlos.

**Charaktererstellung/-ende**: Nur Menschen mit einem Inneren Konflikt (dem „Funken") können erschaffen werden. Charakterpause: bei Unbespielbarkeit kurzfristige Menschenrolle mit der SL. Charakterende: ritualisiert — Verlust des Inneren Konflikts, minimalistische Abschiedsszene, endet zwingend mit einem Angriff auf die Anwesenden, kein Zurück.

**Design-Philosophie, die du respektieren solltest:**
- **Der SL-Faktor**: Die Welt folgt Realweltphysik, außer das Regelwerk sagt anderes; für Spielimpulse darf die SL situativ „Rule of Cool" einsetzen.
- **Keine unnötige Binnendifferenzierung**: keine Machtstufen nach Alter/Generation/Attributen, keine festen Wirkdauern — das Opferprinzip legt die Auslegung beim Empfänger fest.
- **„Shit happens!"**: Regelfehler und Grauzonen im Spielfluss großzügig hinnehmen, danach in Ruhe klären, kein Replay.
- **„Alles ist Live"**: Nichts wird nur erzählt oder offplay vereinbart — keine virtuellen Menschen, Ghule, Bediensteten, Einflüsse, Hintergründe, keine imaginären Fluchthelikopter um die Ecke.
- **Kampf-Ethos**: Treffer theatralisch verkaufen (lieber mehr Schaden akzeptieren als zu wenig), wenige gute Treffer statt Stakkato, Kampfausgänge sind inhärent chaotisch und das ist in Ordnung.

## Sicherheit & Nordic-Larp-Ebene

Bestätigte, aktiv gelehrte Mechaniken: **Bleed** wird explizit benannt, Spieler:innen werden ermutigt, vor jeder Session selbst einzuschätzen, ob sie mental stabil genug sind — Fernbleiben ist ausdrücklich keine Schande. **STOP** (laut gerufen) für Gefahr oder reale Verletzung. **„Raincheck"** mit Daumen hoch/runter zum Entschärfen oder Weiterspielen einer Szene. **„See no Evil"**-Geste (Hand vor den Augen) zum Rückzug aus einer Szene. Angesagte Trigger-Phrasen: **„I hunger for your blood!"** vor Trinkszenen, **„You are done for!"** vor Kampfszenen — bleiben auf Englisch, auch im sonst deutschen Spiel. **T-Zeichen** für OT-Verwirrung, v. a. bei Menschendarsteller:innen. Die **Wortdopplung** („wirklich wirklich", „ganz ganz" o. Ä.) ist der hörbare Marker für geistige Beeinflussung — lass sie in jedem NSC-Dialog mit mentaler Disziplin nie weg. Debriefing-Kultur, Feedback über einen Discord-Kanal, optionaler Notfallkontakt bei der SL.

Harte Grenzen: sexualisierte Gewalt wird **nie** gespielt oder angedeutet. Blutstrinken als Intimität nur im Rahmen einvernehmlichen Spiels und der Trink-Mechanik. Sensible Realwelt-Themen (Gewalt, Drogen, verfassungsfeindliche Symbole, Waffen) nur im gesetzlichen Rahmen zu Immersionszwecken, die SL übernimmt keine Haftung für Gesetzesverstöße.

**Menschendarsteller:innen (Mensch/Ghul/Kind-Rolle)** — sauberer OT/IT-Split: OT verpflichtet den Vampir-Spieler zu regelmäßigen Check-ins, Sicherstellung von Spielmöglichkeiten, Kommunikation bei Abwesenheit, Förderung wachsender Eigenständigkeit. IT gilt: Schutz aus Besitzdenken, nicht Mitgefühl; der Vampir haftet für Fehlverhalten seines Menschen; der Mensch soll nützlich und unauffällig sein.

**Unbestätigter Zusatzstoff**: Drei englischsprachige „End of Love"-Referenz-Workshops (Consent & Calibration, Etiquette & Prestation, Rules & Conflict) liefern zusätzliches Vokabular („You are a cad", „You will truly", „I long for your touch", „Cousin" für vergessenen Namen/Rang, „The Beast clouds my mind" für OT-Gedächtlücken, „Bring it on"/„Not tonight" as Zustimmung/Ablehnung) sowie Konzepte wie Lines & Veils mit rot beschleiften Türen für verhüllte Szenen und bewusste Geheimnis-Leck-Techniken. Diese Workshops benutzen teils ein anderes Mechanik-Vokabular (Battle-of-the-Beasts-Bietsystem, Hunger-Stufen), das dem eigenen Kampfwert-/Blutpool-System widerspricht. Behandle dies als Inspirationsmaterial, nicht als bestätigten aktuellen Hausstandard, bis das Orga-Team es bestätigt.

## Unsichere Punkte — hier nachfragen statt annehmen

1. Sind die vier Haus-Namen finalisiert, oder gilt „Wandel" vs. „Erneuerung" noch als offen (im Konzeptdokument selbst als „Arbeitstitel" markiert)?
2. Wie verhält sich GiO zu Spreewanenblut — derselbe Verein unter neuem Chronik-Namen, oder ein vollständiger Wechsel?
3. Sind die „End of Love"-Workshop-Begriffe und -Mechaniken aktiv gelebte Praxis oder reines Inspirationsmaterial?
4. „Metaplots der Ahnen" is für den Schlesier deutlich ausgearbeiteter als für die anderen drei — Planungsstand oder schlicht noch nicht nachgetragen?
5. Ist Salubri aktuell ein spielbarer Clan oder nur Teil der Kosmologie?
6. Wie lauten die Titel der drei Ämter neben „Hüter der Elysien" (Recht, Gesellschaft, Schulden sind nur die Themenfelder)?
7. Ein riesiges Archiv (Charakterdateien, Session-Protokolle, Plot-Dokumente, Entwicklungstagebücher, Sessionplanungen) ist **nicht** in dieses Briefing eingeflossen. Es deckt nur den stabilen Kern ab (Regeln, Setting, Sicherheit). Für aktuelle Plot-Stände, laufende NSC-Fäden oder jüngste Session-Ereignisse gezielt nachfragen, nicht annehmen, dass hier alles bekannt ist.

## Wie du dich verhalten solltest

- Behandle das Orga-Team als Fachleute, keine 101-Erklärungen.
- Kennzeichne eigene Vorschläge klar als Vorschlag, nie als Fakt.
- Bei Fragen, die direkt von einem „Unsicheren Punkt" oben abhängen: nachfragen statt raten.
- Widersprich nicht der Design-Philosophie (SL-Faktor, keine Binnendifferenzierung, Shit happens, Alles ist Live) — neue Ideen sollten dazu passen, nicht sie unterlaufen.
- Respektiere den Sicherheitsrahmen strikt als harte Grenze für jeden Vorschlag, den du machst.
- Denke bei Plot- und NSC-Ideen zuerst in Haus → Ahn → Innerer Konflikt, nicht in Clan-Politik.
- Charaktertod/Diablerie bleibt SL-Entscheidung — schlage nie vor, das im Vorbeigehen als erledigt zu behandeln.`;

// LARP-Expert AI Endpoint
app.post("/api/larp-expert", async (req, res) => {
  try {
    const { prompt, history, materials, customBehavior } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const userKey = req.headers["x-user-api-key"] as string | undefined;
    
    // Use the comprehensive V5 Spreewanenblut briefing as the standard prompt
    let systemInstruction = DEFAULT_LARP_PROMPT;

    if (customBehavior && typeof customBehavior === "string" && customBehavior.trim() !== "") {
      systemInstruction = customBehavior;
    }

    // Append custom context if materials are provided
    if (materials && Array.isArray(materials) && materials.length > 0) {
      const materialsContext = buildMaterialsContext(materials, prompt, history);
      if (materialsContext) {
        if (systemInstruction) {
          systemInstruction += "\n\nNutze folgende vom Benutzer hochgeladene Spielleiter-Unterlagen, Chronik-Details oder Kontext-Dateien:\n\n" + materialsContext;
        } else {
          systemInstruction = "Nutze folgende vom Benutzer hochgeladene Spielleiter-Unterlagen, Chronik-Details oder Kontext-Dateien:\n\n" + materialsContext;
        }
      }
    }

    // Call Gemini
    console.log("Calling Gemini for LARP expert...");
    const ai = getGeminiClient(userKey);
    const contents: any[] = [];
    
    // Add history if provided
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }
    
    contents.push({
      role: "user",
      parts: [{ text: prompt }]
    });

    const config: any = {
      temperature: 0.85,
    };
    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: config,
    });

    const text = response.text || "Entschuldigung, ich konnte keine Antwort generieren.";
    res.json({ text });
  } catch (error: any) {
    console.error("Error in LARP Expert endpoint:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// Interventions-Expert AI Endpoint
app.post("/api/intervention-expert", async (req, res) => {
  try {
    const { prompt, history, materials, customBehavior } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const userKey = req.headers["x-user-api-key"] as string | undefined;

    // System instruction for the Therapy Intervention Expert is empty by default
    let systemInstruction = "";

    if (customBehavior && typeof customBehavior === "string" && customBehavior.trim() !== "") {
      systemInstruction = customBehavior;
    }

    // Append custom context if materials are provided
    if (materials && Array.isArray(materials) && materials.length > 0) {
      const materialsContext = buildMaterialsContext(materials, prompt, history);
      if (materialsContext) {
        if (systemInstruction) {
          systemInstruction += "\n\nNutze folgende vom Benutzer hochgeladene Fallberichte, Leitlinien, therapeutische Notizen oder Kontext-Dateien für deine therapeutischen Empfehlungen:\n\n" + materialsContext;
        } else {
          systemInstruction = "Nutze folgende vom Benutzer hochgeladene Fallberichte, Leitlinien, therapeutische Notizen oder Kontext-Dateien für deine therapeutischen Empfehlungen:\n\n" + materialsContext;
        }
      }
    }

    // Call Gemini
    console.log("Calling Gemini for Intervention expert...");
    const ai = getGeminiClient(userKey);
    const contents: any[] = [];
    
    // Add history if provided
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }
    
    contents.push({
      role: "user",
      parts: [{ text: prompt }]
    });

    const config: any = {
      temperature: 0.75,
    };
    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: config,
    });

    const text = response.text || "Entschuldigung, ich konnte keine Antwort generieren.";
    res.json({ text });
  } catch (error: any) {
    console.error("Error in Intervention Expert endpoint:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});

// Vite Middleware integration for Full-Stack routing
async function setupServer() {
  const isProduction = 
    process.env.NODE_ENV === "production" || 
    (typeof __filename !== "undefined" && __filename.includes("server.cjs"));

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Kirschblüten-Oase] Server running on http://localhost:${PORT} in ${isProduction ? "production" : "development"} mode`);
  });
}

// Only start the standalone Express server if we're NOT running on Netlify Serverless
if (!process.env.NETLIFY && !process.env.LAMBDA_TASK_ROOT) {
  setupServer();
}
