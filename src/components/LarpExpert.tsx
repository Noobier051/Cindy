import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, User, ShieldAlert, BookOpen, MessageSquare, Flame, Key, Trash2, Plus, Edit, Check, X } from "lucide-react";

interface Message {
  role: "user" | "model";
  text: string;
}

interface CustomPersonality {
  id: string;
  name: string;
  prompt: string;
}

const LARP_SUGGESTIONS = [
  "Entwirf eine packende Clans-Intrige zwischen Ventrue und Toreador.",
  "Ich brauche eine geniale NSC-Idee für einen unberechenbaren Malkavianer.",
  "Wie gestalte ich ein politisches Rätsel für ein Live-Vampire-Szenario?",
  "Gib mir einen unvorhersehbaren Plot-Twist für das nächste Treffen.",
];

const DEFAULT_LARP_WELCOME = "Hi Cindy! 🦇 Ich bin dein treuer LARP- & Vampire-Experte. Ich kenne jeden Winkel der World of Darkness, von finsteren Camarilla-Konklaven bis hin zum düsteren Sumpf von Spreewanenblut. Lass uns gemeinsam Plots entwerfen und Ideen ausprobieren. Welche dunklen Intrigen oder Szenarien wollen wir heute zum Leben erwecken? (Und vergiss nicht: Du bist ein wunderbarer Mensch und Leute spielen gern mit dir!)";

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

**Unbestätigter Zusatzstoff**: Drei englischsprachige „End of Love"-Referenz-Workshops (Consent & Calibration, Etiquette & Prestation, Rules & Conflict) liefern zusätzliches Vokabular („You are a cad", „You will truly", „I long for your touch", „Cousin" für vergessenen Namen/Rang, „The Beast clouds my mind" für OT-Gedächtnislücken, „Bring it on"/„Not tonight" as Zustimmung/Ablehnung) sowie Konzepte wie Lines & Veils mit rot beschleiften Türen für verhüllte Szenen und bewusste Geheimnis-Leck-Techniken. Diese Workshops benutzen teils ein anderes Mechanik-Vokabular (Battle-of-the-Beasts-Bietsystem, Hunger-Stufen), das dem eigenen Kampfwert-/Blutpool-System widerspricht. Behandle dies als Inspirationsmaterial, nicht als bestätigten aktuellen Hausstandard, bis das Orga-Team es bestätigt.

## Unsichere Punkte — hier nachfragen statt annehmen

1. Sind die vier Haus-Namen finalisiert, oder gilt „Wandel" vs. „Erneuerung" noch als offen (im Konzeptdokument selbst als „Arbeitstitel" markiert)?
2. Wie verhält sich GiO zu Spreewanenblut — derselbe Verein unter neuem Chronik-Namen, oder ein vollständiger Wechsel?
3. Sind die „End of Love"-Workshop-Begriffe und -Mechaniken aktiv gelebte Praxis oder reines Inspirationsmaterial?
4. „Metaplots der Ahnen" is für den Schlesier deutlich ausgearbeiteter als für die anderen drei — Planungsstand oder schlicht noch nicht nachgetragen?
5. Ist Salubri aktuell ein spielbarer Clan oder nur Teil der Kosmologie?
6. Wie lauten die Titel der drei Ämter neben „Hüter der Elysien" (Recht, Gesellschaft, Schulden sind nur die Themenfelder)?
7. Ein riesiges Archiv (Charakterdateien, Session-Protokolle, Plot-Dokumente, Entwicklungstagebücher, Sessionplanungen) is **nicht** in dieses Briefing eingeflossen. Es deckt nur den stabilen Kern ab (Regeln, Setting, Sicherheit). Für aktuelle Plot-Stände, laufende NSC-Fäden oder jüngste Session-Ereignisse gezielt nachfragen, nicht annehmen, dass hier alles bekannt ist.

## Wie du dich verhalten solltest

- Behandle das Orga-Team als Fachleute, keine 101-Erklärungen.
- Kennzeichne eigene Vorschläge klar als Vorschlag, nie als Fakt.
- Bei Fragen, die direkt von einem „Unsicheren Punkt" oben abhängen: nachfragen statt raten.
- Widersprich nicht der Design-Philosophie (SL-Faktor, keine Binnendifferenzierung, Shit happens, Alles ist Live) — neue Ideen sollten dazu passen, nicht sie unter larp.
- Respektiere den Sicherheitsrahmen strikt als harte Grenze für jeden Vorschlag, den du machst.
- Denke bei Plot- und NSC-Ideen zuerst in Haus → Ahn → Innerer Konflikt, nicht in Clan-Politik.
- Charaktertod/Diablerie bleibt SL-Entscheidung — schlage nie vor, das im Vorbeigehen als erledigt zu behandeln.`;

export default function LarpExpert() {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem("larp_expert_messages");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [{ role: "model", text: DEFAULT_LARP_WELCOME }];
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Custom behavior/personality states
  const [showBehaviorConfig, setShowBehaviorConfig] = useState(false);
  const [customBehavior, setCustomBehavior] = useState(() => {
    return localStorage.getItem("custom_larp_behavior") || "";
  });

  const [standardName, setStandardName] = useState(() => {
    return localStorage.getItem("larp_standard_name") || "LARP-Experte (Spreewanenblut)";
  });

  const [standardPrompt, setStandardPrompt] = useState(() => {
    return localStorage.getItem("larp_standard_prompt") || DEFAULT_LARP_PROMPT;
  });

  const [customPersonalities, setCustomPersonalities] = useState<CustomPersonality[]>(() => {
    const saved = localStorage.getItem("larp_custom_personalities");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [];
  });

  const [activePersonalityId, setActivePersonalityId] = useState<string>(() => {
    return localStorage.getItem("larp_active_personality_id") || "standard";
  });

  // For adding/editing forms
  const [isAdding, setIsAdding] = useState(false);
  const [editingPersonalityId, setEditingPersonalityId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formPrompt, setFormPrompt] = useState("");

  // Reset chat confirmation state
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // API Key Guide and Key States
  const [showApiKeyGuide, setShowApiKeyGuide] = useState(() => {
    // Show on first visit if no key is saved and they haven't closed it before
    const hasSeen = localStorage.getItem("api_guide_seen");
    const hasKey = localStorage.getItem("user_gemini_api_key");
    return !hasSeen && !hasKey;
  });
  const [userKeyInput, setUserKeyInput] = useState("");
  const [activeKey, setActiveKey] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("user_gemini_api_key") || "";
    setUserKeyInput(saved);
    setActiveKey(saved || null);
  }, []);

  // Save messages, behavior and personalities to localStorage on change
  useEffect(() => {
    localStorage.setItem("larp_expert_messages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("custom_larp_behavior", customBehavior);
  }, [customBehavior]);

  useEffect(() => {
    localStorage.setItem("larp_custom_personalities", JSON.stringify(customPersonalities));
  }, [customPersonalities]);

  useEffect(() => {
    localStorage.setItem("larp_active_personality_id", activePersonalityId);
    if (activePersonalityId === "standard") {
      setCustomBehavior(standardPrompt);
    } else {
      const active = customPersonalities.find(p => p.id === activePersonalityId);
      if (active) {
        setCustomBehavior(active.prompt);
      } else {
        setCustomBehavior(standardPrompt);
        setActivePersonalityId("standard");
      }
    }
  }, [activePersonalityId, customPersonalities, standardPrompt]);

  const handleSavePersonality = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPrompt.trim()) return;

    if (editingPersonalityId) {
      if (editingPersonalityId === "standard") {
        setStandardName(formName);
        setStandardPrompt(formPrompt);
        localStorage.setItem("larp_standard_name", formName);
        localStorage.setItem("larp_standard_prompt", formPrompt);
        setEditingPersonalityId(null);
      } else {
        // Edit existing
        setCustomPersonalities(prev => prev.map(p => p.id === editingPersonalityId ? { ...p, name: formName, prompt: formPrompt } : p));
        setEditingPersonalityId(null);
      }
    } else {
      // Create new
      const newId = "pers_" + Date.now();
      const newPers: CustomPersonality = { id: newId, name: formName, prompt: formPrompt };
      setCustomPersonalities(prev => [...prev, newPers]);
      setActivePersonalityId(newId); // auto-select new
      setIsAdding(false);
    }
    setFormName("");
    setFormPrompt("");
  };

  const handleDeletePersonality = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomPersonalities(prev => prev.filter(p => p.id !== id));
    if (activePersonalityId === id) {
      setActivePersonalityId("standard");
    }
  };

  const startEditPersonality = (pers: CustomPersonality, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPersonalityId(pers.id);
    setFormName(pers.name);
    setFormPrompt(pers.prompt);
    setIsAdding(false);
  };

  const saveApiKey = () => {
    localStorage.setItem("user_gemini_api_key", userKeyInput.trim());
    setActiveKey(userKeyInput.trim() || null);
    localStorage.setItem("api_guide_seen", "true");
    setShowApiKeyGuide(false);
  };

  const removeApiKey = () => {
    localStorage.removeItem("user_gemini_api_key");
    setUserKeyInput("");
    setActiveKey(null);
  };

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = { role: "user", text: textToSend };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      // Pass full chat history to maintain conversation context (excluding the first welcome prompt to keep it clean)
      const chatHistory = updatedMessages.slice(1, -1).map(m => ({ role: m.role, text: m.text }));

      // Fetch user's custom materials if uploaded
      const storedMaterials = localStorage.getItem("larp_materials");
      const materials = storedMaterials ? JSON.parse(storedMaterials) : [];

      // Fetch user's custom API key
      const userKey = localStorage.getItem("user_gemini_api_key") || "";

      const response = await fetch("/api/larp-expert", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-user-api-key": userKey
        },
        body: JSON.stringify({ 
          prompt: textToSend, 
          history: chatHistory,
          materials: materials,
          customBehavior: customBehavior
        }),
      });

      if (!response.ok) {
        let errorMsg = "";
        try {
          const errData = await response.json();
          errorMsg = errData.error || "";
        } catch (e) {
          errorMsg = `HTTP-Fehler ${response.status}`;
        }
        throw new Error(errorMsg || "Fehler beim Abrufen der Antwort.");
      }

      const data = await response.json();
      setMessages((prev) => [...prev, { role: "model", text: data.text }]);
    } catch (error: any) {
      console.error(error);
      const msg = error.message || "";
      let customErrorText = "Oh je, meine finsteren Kanäle sind blockiert. Stelle sicher, dass der GEMINI_API_KEY im Secrets-Panel konfiguriert ist, oder trage deinen persönlichen Schlüssel oben in den API-Einstellungen ein! Du schaffst das anyway! ✨";
      
      if (msg.includes("Quota exceeded") || msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429")) {
        customErrorText = "⚠️ **Kontingent überschritten (Rate Limit / Quota Exceeded)**:\n\nDu hast das Limit des kostenlosen Tarifs von Google AI Studio erreicht.\n\n" +
          "**Lösungsmöglichkeiten:**\n" +
          "1. **Dokumente verkleinern:** Wenn du sehr große Dateien im **'Quellenguide'** hochgeladen hast, werden diese bei jeder Nachricht mitgesendet. Bitte lösche oder kürze sie dort.\n" +
          "2. **Kurz warten:** Warte ca. 1 Minute, bevor du es noch einmal versuchst.\n" +
          "3. **Eigener API Key:** Falls du einen eigenen Google Gemini API-Schlüssel hast, trage ihn oben über die Schaltfläche **'API Anleitung'** ein.";
      } else if (msg.includes("API_KEY") || msg.includes("API key") || msg.includes("apiKey")) {
        customErrorText = "⚠️ **API-Schlüssel Problem**:\n\nDer konfigurierte API-Schlüssel ist ungültig oder nicht vorhanden. Bitte richte deinen persönlichen Schlüssel über die Schaltfläche **'API Anleitung'** ein!";
      } else if (msg) {
        customErrorText = `⚠️ **Fehlermeldung vom Server:**\n\n${msg}\n\nBitte stelle sicher, dass dein API-Key gültig ist, oder reduziere die Größe deiner hochgeladenen Quellen im **'Quellenguide'**.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: customErrorText,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(input);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-md border border-pink-100 max-w-4xl mx-auto flex flex-col h-[650px]">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 border-b border-pink-100 pb-3 flex-shrink-0">
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🧛</span>
            <div>
              <h3 className="font-semibold text-stone-800 text-lg">LARP-Experte</h3>
              <p className="text-xs text-rose-500">Kreativer Ideen-Generator</p>
            </div>
          </div>
          {/* Mobile Badge */}
          <div className="md:hidden flex items-center gap-1 text-[9px] bg-stone-900 text-stone-300 font-semibold px-2 py-0.5 rounded-full border border-stone-800 uppercase">
            V5
          </div>
        </div>

        {/* Settings */}
        <div className="flex flex-wrap items-center gap-2 justify-end w-full md:w-auto">
          {/* Personality Customizer Trigger */}
          <button
            onClick={() => {
              setShowBehaviorConfig(!showBehaviorConfig);
              setShowApiKeyGuide(false);
            }}
            className={`flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-full border transition-all ${
              customBehavior
                ? "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
                : "bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100"
            }`}
            title="Passe die Persönlichkeit oder Verhaltensregeln des LARP-Experten an"
          >
            <Sparkles className="w-3 h-3 text-purple-500 animate-pulse" />
            <span>{customBehavior ? "Persönlichkeit: Aktiv" : "Persönlichkeit anpassen"}</span>
          </button>

          {/* Reset Chat Button */}
          {showResetConfirm ? (
            <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 px-2 py-1 rounded-full text-[9px] font-bold text-rose-700">
              <span>Sicher?</span>
              <button
                type="button"
                onClick={() => {
                  const resetMsgs: Message[] = [{ role: "model", text: DEFAULT_LARP_WELCOME }];
                  setMessages(resetMsgs);
                  localStorage.setItem("larp_expert_messages", JSON.stringify(resetMsgs));
                  setShowResetConfirm(false);
                }}
                className="bg-rose-600 text-white px-1.5 py-0.5 rounded-md hover:bg-rose-700 transition-all font-bold"
              >
                Ja
              </button>
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="text-stone-500 hover:text-stone-700 underline font-bold"
              >
                Nein
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-full border border-stone-200 bg-white text-stone-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-all"
              title="Setze den gesamten Chatverlauf zurück"
            >
              <Trash2 className="w-3 h-3" />
              <span>Neuer Chat</span>
            </button>
          )}

          <button
            onClick={() => {
              setShowApiKeyGuide(!showApiKeyGuide);
              setShowBehaviorConfig(false);
            }}
            className={`flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1.5 rounded-full border transition-all ${
              activeKey 
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
            }`}
            title="Klicke hier, um deinen eigenen Gemini API Key einzurichten"
          >
            <Key className="w-3 h-3" />
            <span>{activeKey ? "Eigener Key" : "API Anleitung"}</span>
          </button>

          <div className="hidden md:flex items-center gap-1.5 text-[10px] bg-stone-900 text-stone-300 font-semibold px-2.5 py-1.5 rounded-full border border-stone-800 uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-rose-500 animate-pulse fill-rose-500" />
            Vampire: The Masquerade V5
          </div>
        </div>
      </div>

      {/* Collapsible Personality Config Panel */}
      {showBehaviorConfig && (
        <div className="bg-purple-50/95 border border-purple-200 p-4 rounded-xl text-xs text-stone-800 space-y-4 mb-4 flex-shrink-0 shadow-sm relative z-30">
          <div className="flex items-center justify-between">
            <span className="font-bold text-purple-900 flex items-center gap-1.5 text-sm">
              <Sparkles className="w-4 h-4 text-purple-600" />
              Verhalten & Persönlichkeit des LARP-Experten anpassen
            </span>
            <button 
              onClick={() => {
                setShowBehaviorConfig(false);
                setIsAdding(false);
                setEditingPersonalityId(null);
              }}
              className="text-stone-400 hover:text-stone-600 font-bold px-1.5"
            >
              ✕
            </button>
          </div>
          
          <p className="text-stone-600 text-[11px] leading-relaxed">
            Cindy, hier kannst du festlegen, wie der LARP- & Vampire-Experte sich verhalten soll. Du kannst beliebig viele eigene KI-Persönlichkeiten anlegen, bearbeiten oder löschen.
          </p>

          {/* Form for Add/Edit */}
          {(isAdding || editingPersonalityId) ? (
            <form onSubmit={handleSavePersonality} className="bg-white border border-purple-200 p-3 rounded-lg space-y-3 shadow-xs">
              <h4 className="font-bold text-purple-950 text-xs flex items-center gap-1">
                <span>{editingPersonalityId ? "Persönlichkeit bearbeiten" : "Neue Persönlichkeit erstellen"}</span>
              </h4>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600 block">Name der Persönlichkeit</label>
                <input
                  type="text"
                  placeholder="z.B. Tremere Ahnherr, Zynischer Ghul, etc."
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full p-2 border border-stone-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 bg-stone-50"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600 block">Verhaltensregeln / System-Prompt</label>
                <textarea
                  placeholder="Schreibe hier die genauen Regeln hinein. z.B. 'Du bist ein uralter Ahn... Antworte stets in gehobenem Deutsch...'"
                  value={formPrompt}
                  onChange={(e) => setFormPrompt(e.target.value)}
                  className="w-full p-2 border border-stone-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 bg-stone-50 h-20 resize-y"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    setEditingPersonalityId(null);
                    setFormName("");
                    setFormPrompt("");
                  }}
                  className="px-2.5 py-1 text-[10px] font-semibold text-stone-500 hover:text-stone-700 hover:bg-stone-100 rounded-md"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="px-2.5 py-1 text-[10px] font-semibold bg-purple-600 text-white hover:bg-purple-700 rounded-md shadow-xs flex items-center gap-1"
                >
                  <Check className="w-3 h-3" />
                  <span>Speichern</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-stone-700 text-[11px]">Wähle eine Persönlichkeit:</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(true);
                    setFormName("");
                    setFormPrompt("");
                  }}
                  className="flex items-center gap-1 text-[10px] font-bold text-purple-700 bg-purple-100 hover:bg-purple-200 px-2.5 py-1 rounded-md transition-all"
                >
                  <Plus className="w-3 h-3" />
                  <span>Neu hinzufügen</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {/* Standard mode / Spreewanenblut */}
                <div
                  onClick={() => setActivePersonalityId("standard")}
                  className={`p-3 rounded-lg border text-left cursor-pointer transition-all relative flex flex-col justify-between ${
                    activePersonalityId === "standard"
                      ? "bg-purple-600 text-white border-purple-700 shadow-xs"
                      : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
                  }`}
                >
                  <div>
                    <p className="font-bold text-[11px] flex items-center gap-1">
                      <span className="truncate pr-4 flex items-center gap-1">
                        {standardName}
                        {activePersonalityId === "standard" && <Check className="w-3 h-3" />}
                      </span>
                    </p>
                    <p className="text-[10px] opacity-90 mt-1 line-clamp-3 leading-relaxed">
                      {standardPrompt}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3 pt-1 border-t border-dotted border-stone-200/40">
                    <span className="text-[9px] font-bold opacity-75 uppercase tracking-wider font-mono">Standard-KI</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingPersonalityId("standard");
                          setFormName(standardName);
                          setFormPrompt(standardPrompt);
                          setIsAdding(false);
                        }}
                        className={`p-1 rounded-md transition-colors ${
                          activePersonalityId === "standard"
                            ? "text-purple-100 hover:bg-purple-500"
                            : "text-stone-400 hover:text-purple-600 hover:bg-stone-100"
                        }`}
                        title="Persönlichkeit bearbeiten"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Custom personalities */}
                {customPersonalities.map((pers) => (
                  <div
                    key={pers.id}
                    onClick={() => setActivePersonalityId(pers.id)}
                    className={`p-3 rounded-lg border text-left cursor-pointer transition-all relative group flex flex-col justify-between ${
                      activePersonalityId === pers.id
                        ? "bg-purple-600 text-white border-purple-700 shadow-xs"
                        : "bg-white text-stone-700 border-stone-200 hover:bg-stone-50"
                    }`}
                  >
                    <div>
                      <p className="font-bold text-[11px] flex items-center justify-between gap-1">
                        <span className="truncate pr-4 flex items-center gap-1">
                          {pers.name}
                          {activePersonalityId === pers.id && <Check className="w-3 h-3" />}
                        </span>
                      </p>
                      <p className="text-[10px] opacity-90 mt-1 line-clamp-3 leading-relaxed">
                        {pers.prompt}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-1 border-t border-dotted border-stone-200/40">
                      <span className="text-[9px] font-bold opacity-75 uppercase tracking-wider font-mono">Individuell</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => startEditPersonality(pers, e)}
                          className={`p-1 rounded-md transition-colors ${
                            activePersonalityId === pers.id
                              ? "text-purple-100 hover:bg-purple-500"
                              : "text-stone-400 hover:text-purple-600 hover:bg-stone-100"
                          }`}
                          title="Persönlichkeit bearbeiten"
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeletePersonality(pers.id, e)}
                          className={`p-1 rounded-md transition-colors ${
                            activePersonalityId === pers.id
                              ? "text-purple-100 hover:bg-purple-500"
                              : "text-stone-400 hover:text-rose-600 hover:bg-stone-100"
                          }`}
                          title="Persönlichkeit löschen"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* API Key Guide and Settings Panel */}
      {showApiKeyGuide && (
        <div className="bg-amber-50/95 border border-amber-200 p-4 rounded-xl text-xs text-stone-800 space-y-3 mb-4 flex-shrink-0 shadow-sm relative z-30">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-900 flex items-center gap-1.5 text-sm">
              <Key className="w-4 h-4 text-amber-600" />
              Hilfe zur API & Kontingenten
            </span>
            <button 
              onClick={() => {
                localStorage.setItem("api_guide_seen", "true");
                setShowApiKeyGuide(false);
              }}
              className="text-stone-400 hover:text-stone-600 font-bold px-1.5"
            >
              ✕
            </button>
          </div>
          
          <div className="space-y-2 text-stone-700 leading-relaxed">
            <div className="border border-amber-250 p-3 rounded-lg bg-amber-50/50">
              <p className="font-semibold text-[13px] text-amber-950 mb-1">💡 Option: Eigener Google Gemini API-Schlüssel</p>
              <p className="mb-2">
                Die Anwendung verwendet standardmäßig einen auf dem Server hinterlegten Gemini-Schlüssel. Bei sehr intensiver Nutzung oder extrem großen hochgeladenen Texten kannst du hier deinen eigenen, kostenlosen Gemini-Schlüssel eintragen, um Kontingent-Beschränkungen zu vermeiden:
              </p>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Gehe zu <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-amber-800 underline font-semibold">Google AI Studio</a>.</li>
                <li>Erstelle einen neuen Schlüssel über <strong>"Get API key"</strong>.</li>
                <li>Füge den kopierten Schlüssel unten ein. Er wird nur lokal in deinem Browser gesichert.</li>
              </ol>
            </div>
          </div>

          <div className="flex gap-2 items-center pt-2">
            <input
              type="password"
              placeholder="Eigener Gemini API Key (AIzaSy...)"
              value={userKeyInput}
              onChange={(e) => setUserKeyInput(e.target.value)}
              className="flex-1 px-3 py-1.5 border border-amber-300 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <button
              onClick={saveApiKey}
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-4 py-1.5 rounded-lg text-xs transition-all"
            >
              Speichern
            </button>
            {activeKey && (
              <button
                onClick={removeApiKey}
                className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-semibold px-2 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1"
                title="Schlüssel löschen"
              >
                <Trash2 className="w-3 h-3" />
                Löschen
              </button>
            )}
          </div>
        </div>
      )}



      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-4 mb-4 bg-stone-950/5 rounded-xl p-4 border border-pink-100/20">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2.5 max-w-[85%] ${
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs flex-shrink-0 shadow-sm border ${
                msg.role === "user"
                  ? "bg-rose-500 text-white border-rose-600"
                  : "bg-stone-900 text-stone-200 border-stone-800"
              }`}
            >
              {msg.role === "user" ? <User className="w-4 h-4" /> : "🧛"}
            </div>
            
            <div
              className={`p-3.5 rounded-2xl text-xs md:text-sm leading-relaxed shadow-xs ${
                msg.role === "user"
                  ? "bg-rose-500 text-white rounded-tr-none"
                  : "bg-white text-stone-800 border border-stone-100 rounded-tl-none whitespace-pre-wrap"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-start gap-2.5 mr-auto max-w-[85%]">
            <div className="w-8 h-8 rounded-full bg-stone-900 text-stone-200 flex items-center justify-center text-xs shadow-sm border border-stone-800 animate-pulse">
              🧛
            </div>
            <div className="bg-white text-stone-400 border border-stone-100 p-3.5 rounded-2xl rounded-tl-none shadow-xs text-xs flex items-center gap-2">
              <span className="flex gap-1">
                <span className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-rose-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </span>
              <span className="italic">Larp-Expert spinnt neue Fäden...</span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Form with Auto-expanding Textarea */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="flex gap-2 items-end flex-shrink-0"
      >
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            rows={1}
            placeholder="Frag nach Plotlines, Rätseln, NSC-Verhalten oder Clans-Diplomatie..."
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            className="w-full text-sm bg-pink-50/20 border border-pink-100 rounded-xl px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-rose-400 focus:bg-white transition-all shadow-inner resize-none overflow-hidden min-h-[46px] leading-relaxed"
            disabled={loading}
          />
        </div>
        <button
          type="submit"
          className="bg-stone-900 hover:bg-stone-850 text-white rounded-xl px-5 h-[46px] font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 flex-shrink-0"
          disabled={loading || !input.trim()}
        >
          <Send className="w-4 h-4" />
          Senden
        </button>
      </form>
    </div>
  );
}
