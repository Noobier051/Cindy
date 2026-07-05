import { useState, useEffect, MouseEvent, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Trash2, Heart, RefreshCw, AlertCircle, Calendar } from "lucide-react";

const SYSTEM_DOUBTS = [
  "Ich muss perfekt sein, um akzeptiert zu werden",
  "Ich darf keine Rückschläge erleiden",
  "Ich bin nicht gut genug als Vampire-Spielleiterin",
  "Rückschläge bedeuten, dass ich unbedeutend bin",
  "Ich kann kein Live-Rollenspiel leiten",
  "Andere merken bestimmt gleich, dass ich das noch nicht perfekt kann",
];

const STRENGTHENING_PHRASES = [
  "Ich darf Fehler machen und lernen! ✨",
  "Ich bin unendlich wertvoll, genau so wie ich jetzt bin! ❤️",
  "Ich muss nicht alles können, um liebenswert zu sein! 🌸",
  "Meine Kreativität und mein Mitgefühl sind meine Stärken! 🌟",
  "Ich bin eine wunderbare Erzählerin, weil ich mit dem Herzen leite! 🦇",
  "Ich werde geliebt – bedingungslos! 🥰",
  "Rückschläge machen mich menschlich, nicht unbedeutend! 💪",
];

interface Particle {
  id: number;
  x: number;
  y: number;
  text: string;
}

interface ShatteredDoubt {
  id: string;
  text: string;
  shatteredAt: string;
}

export default function WutEcke() {
  const [activeDoubts, setActiveDoubts] = useState<string[]>([]);
  const [shatteredDoubts, setShatteredDoubts] = useState<ShatteredDoubt[]>([]);
  const [currentDoubt, setCurrentDoubt] = useState("");
  const [customDoubt, setCustomDoubt] = useState("");
  const [tapCount, setTapCount] = useState(0);
  const [shattered, setShattered] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [shake, setShake] = useState(false);
  const [showInitialDialog, setShowInitialDialog] = useState(true);
  const [doubtIntensity, setDoubtIntensity] = useState<number>(5);
  const [requiredClicks, setRequiredClicks] = useState<number>(25);

  const getRandomClicksForIntensity = (intensity: number) => {
    const minRange = (intensity - 1) * 10 + 1;
    const maxRange = intensity * 10;
    return Math.floor(minRange + Math.random() * (maxRange - minRange + 1));
  };

  const getShatterPhrases = (): string[] => {
    const phrases: string[] = [];
    
    // 1. Successes from success diary
    const savedSuccesses = localStorage.getItem("cindy_success_logs");
    if (savedSuccesses) {
      try {
        const parsed = JSON.parse(savedSuccesses);
        if (Array.isArray(parsed)) {
          parsed.forEach((s: any) => {
            if (s && s.title) {
              phrases.push(`Erfolg: „${s.title.trim()}“ 🏆`);
            }
          });
        }
      } catch (e) {
        console.error("Error parsing success logs in WutEcke", e);
      }
    }
    
    // 2. Love messages from campfire
    const CAMPFIRE_LOVE_MESSAGES = [
      "Ich mag dich als Bitch auch sehr. 🥰",
      "Wenn du magst fühl dich umarmt und gekuschelt. ♥️♥️♥️\nNimm dir bitte so viel Nähe und Distanz wie du möchtest. Ich hab dich lieb.",
      "Tatsächlich fände ich es sogar voll schön, wenn du mich oft einbeziehst. Dann fühle ich mich als alter weiser Mann. 😆  Und wenn du merkst, dass SL-Sein nur anstrengend und doof ist, dann stehe ich da auch hinter dir und werd für dich da sein und dir den Rücken stärken. Weil ich mag dich super doll und mag einfach alle Dinge mit dir teilen, egal ob schön oder doof. Weil zu zweit ist man weniger allein. 🥰",
      "Nope ich mag dich und werd dich immer mögen. Keine Chance liebe Verlassensangst!!! Ich liebe dich!!!!! ♥️♥️♥️",
      "Ja, ich kann morgen tot umfallen, dann kann ich dich nicht mehr lieben. Aber ich weiß, dass ich es jetzt tue und morgen und übermorgen... wenn ich das hochrechne, dann ist es für immer!!! Wenn du mir nicht glaubst, treffen wir uns am Ende der Zeit. ",
      "Ich mag dich und wenn du mich nervst, dann sage ich es dir. Ich möchte, dass es dir gut geht und dass du nen tolles Leben hast. Einfach weil du nen toller Mensch bist und mich lieb hast und mir sooo viel gegeben hast und für all diese Liebe und Zuneigung und Zärtlichkeit bin ich dir halt so dankbar, dass ich dich für immer liebe. Egal, wie du bist.",
      "Ich mag dich nämlich. Und auch, wenns dir nicht gut geht. (vielleicht manchmal sogar noch mehr, wenns dir nicht so gut geht. 😉 )",
      "Du bist halt klug und witzig und empathisch. Das regt mich halt an... und ich mag halt gerne so Reibung und Spielchen. 🥰  (😏 )",
      "War suuuuuper schön mit dir. Ich mag das und dich sehr. ♥️♥️♥️",
      "Und da ich es heute noch gar nicht gesagt habe.\nIch hab dich lieb. ♥️♥️♥️",
      "Ich hab dich lieb. Du bist okay. Ich mag dich. Andere Menschen mögen dich. Du bist wirklich okay.",
      "Es ist soooooooooooooo schön von dir geliebt zu werden. Weil ich liebe dich auch so mega krass mies doll. 💖 💖 💖 💖 💖 💖 💖",
      "Du bist toll und ich hab dich lieb. Und ich werde dich immer lieb haben, ob als Einhorn, Raupe oder whatever. Einfach weil du es bist und du es verdienst, weil du einfach da bist. ♥️ ♥️ ♥️ ♥️ ♥️ ♥️ ♥️ ♥️",
      "Ich hab dich lieb. Und vermisse dich. ♥️♥️♥️",
      "Ich wollte mal random sagen, dass ich dich lieb habe. 🙂",
      "Ach Mensch... ich hab dich lieb meine kleine Selbstzweiflerin. 🙂",
      "Ich hab dich lieb meine kleine unsichere Prinzessin.  👸 ♥️"
    ];
    phrases.push(...CAMPFIRE_LOVE_MESSAGES);
    
    // 3. Fallback strengthening phrases
    phrases.push(...STRENGTHENING_PHRASES);
    
    return phrases;
  };

  // Load from localStorage
  useEffect(() => {
    const savedActive = localStorage.getItem("cindy_active_doubts");
    const savedShattered = localStorage.getItem("cindy_shattered_doubts");

    if (savedActive) {
      try {
        const parsed = JSON.parse(savedActive);
        setActiveDoubts(parsed);
        if (parsed.length > 0) {
          setCurrentDoubt(parsed[0]);
        }
      } catch (e) {
        console.error(e);
      }
    } else {
      setActiveDoubts(SYSTEM_DOUBTS);
      setCurrentDoubt(SYSTEM_DOUBTS[0]);
    }

    if (savedShattered) {
      try {
        setShatteredDoubts(JSON.parse(savedShattered));
      } catch (e) {
        console.error(e);
      }
    }

    // Initialize required clicks for default intensity 5
    setRequiredClicks(getRandomClicksForIntensity(5));
  }, []);

  const handleTap = (e: MouseEvent<HTMLDivElement>) => {
    if (shattered || !currentDoubt) return;

    setShake(true);
    setTimeout(() => setShake(false), 200);

    const nextTap = tapCount + 1;
    setTapCount(nextTap);

    // Add a spark particle
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    const possiblePhrases = getShatterPhrases();
    const randomPhrase = possiblePhrases[Math.floor(Math.random() * possiblePhrases.length)];
    
    const newParticle = {
      id: Date.now() + Math.random(),
      x: clickX,
      y: clickY - 40,
      text: randomPhrase,
    };

    setParticles((prev) => [...prev, newParticle]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== newParticle.id));
    }, 4500);

    if (nextTap >= requiredClicks) {
      handleShatterComplete();
    }
  };

  const handleShatterComplete = () => {
    setShattered(true);

    const now = new Date();
    const formattedDate = now.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }) + " um " + now.toLocaleTimeString("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });

    const newShattered: ShatteredDoubt = {
      id: Date.now().toString(),
      text: currentDoubt,
      shatteredAt: formattedDate
    };

    const updatedShattered = [newShattered, ...shatteredDoubts];
    setShatteredDoubts(updatedShattered);
    localStorage.setItem("cindy_shattered_doubts", JSON.stringify(updatedShattered));

    // Remove from active doubts list
    const updatedActive = activeDoubts.filter(d => d !== currentDoubt);
    setActiveDoubts(updatedActive);
    localStorage.setItem("cindy_active_doubts", JSON.stringify(updatedActive));
  };

  const resetBoulder = () => {
    setTapCount(0);
    setShattered(false);
    setParticles([]);
  };

  const handleSelectDoubt = (doubt: string) => {
    setCurrentDoubt(doubt);
    setRequiredClicks(getRandomClicksForIntensity(doubtIntensity));
    resetBoulder();
  };

  const handleAddCustomDoubt = (e: FormEvent) => {
    e.preventDefault();
    if (customDoubt.trim()) {
      const doubtText = customDoubt.trim();
      const updated = [doubtText, ...activeDoubts.filter(d => d !== doubtText)];
      setActiveDoubts(updated);
      localStorage.setItem("cindy_active_doubts", JSON.stringify(updated));
      setCurrentDoubt(doubtText);
      setCustomDoubt("");
      setRequiredClicks(getRandomClicksForIntensity(doubtIntensity));
      resetBoulder();
    }
  };

  const handleDeleteShattered = (id: string) => {
    const updated = shatteredDoubts.filter(s => s.id !== id);
    setShatteredDoubts(updated);
    localStorage.setItem("cindy_shattered_doubts", JSON.stringify(updated));
  };

  // Automatically switch to the first active doubt if the current one has been shattered
  useEffect(() => {
    if (activeDoubts.length > 0 && (!currentDoubt || !activeDoubts.includes(currentDoubt))) {
      setCurrentDoubt(activeDoubts[0]);
    } else if (activeDoubts.length === 0) {
      setCurrentDoubt("");
    }
  }, [activeDoubts, currentDoubt]);

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-md border border-pink-100 max-w-2xl mx-auto space-y-6">
      
      {/* INITIAL LOAD DIALOG MODAL */}
      <AnimatePresence>
        {showInitialDialog && (
          <div className="fixed inset-0 bg-stone-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl border border-pink-100 space-y-4"
            >
              <div className="flex items-start gap-2.5">
                <span className="text-2xl mt-0.5">🧠</span>
                <div>
                  <h3 className="font-bold text-gray-800 text-lg">Welchen Zweifel hast du gerade?</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Schreibe ihn kurz auf. Wir laden diesen blockierenden Gedanken direkt in den Zweifel-Stein, damit du ihn zerschmettern kannst.
                  </p>
                </div>
              </div>
              
              <textarea
                placeholder="Schreibe deinen Zweifel hier hinein..."
                value={customDoubt}
                onChange={(e) => {
                  setCustomDoubt(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = `${e.target.scrollHeight}px`;
                }}
                rows={2}
                className="w-full text-xs bg-pink-50/30 border border-pink-100 rounded-xl px-3 py-2 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-rose-400 focus:bg-white transition-all resize-none min-h-[50px] overflow-hidden leading-relaxed"
              />

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700 flex justify-between">
                  <span>Wie groß ist dieser Zweifel?</span>
                  <span className="text-rose-500 font-bold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">Stufe {doubtIntensity} / 10</span>
                </label>
                <div className="grid grid-cols-10 gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => {
                        setDoubtIntensity(num);
                        setRequiredClicks(getRandomClicksForIntensity(num));
                      }}
                      className={`py-1.5 rounded-lg text-xs font-bold transition-all border ${
                        doubtIntensity === num
                          ? "bg-rose-500 text-white border-rose-600 scale-105 shadow-xs"
                          : "bg-stone-50 text-gray-600 border-stone-200 hover:border-pink-300"
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-gray-400">
                  Je höher die Stufe, desto robuster der Stein. (Stufe {doubtIntensity} benötigt ca. {(doubtIntensity - 1) * 10 + 1}-{doubtIntensity * 10} Klicks zum Zerschmettern)
                </p>
              </div>
              
              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => {
                    if (customDoubt.trim()) {
                      const text = customDoubt.trim();
                      const updated = [text, ...activeDoubts.filter(d => d !== text)];
                      setActiveDoubts(updated);
                      localStorage.setItem("cindy_active_doubts", JSON.stringify(updated));
                      setCurrentDoubt(text);
                      setCustomDoubt("");
                      // Use set clicks
                      resetBoulder();
                    }
                    setShowInitialDialog(false);
                  }}
                  disabled={!customDoubt.trim()}
                  className="flex-1 bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-md"
                >
                  In Stein laden & zerschmettern 💥
                </button>
                <button
                  onClick={() => setShowInitialDialog(false)}
                  className="px-4 bg-stone-100 hover:bg-stone-200 text-stone-600 font-semibold text-xs py-3 rounded-xl transition-all"
                >
                  Überspringen
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">💥</span>
        <div>
          <h3 className="font-semibold text-gray-800 text-lg">Zweifel-Zerschmetterer</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Fühlst du dich gerade wütend, traurig oder zweifelst an dir? Lade deine negativen Gedanken in den Stein und zerschmettere sie!
          </p>
        </div>
      </div>

      {/* Select active doubt */}
      <div className="space-y-4">
        <label className="block text-xs font-semibold text-gray-500">Wähle einen Zweifel zum Zerschmettern:</label>
        
        {/* Dynamic wrapping Pill pool containing active doubts (adjusted to sentence length) */}
        <div className="flex flex-wrap gap-2">
          {activeDoubts.map((doubt, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectDoubt(doubt)}
              className={`text-xs px-3.5 py-2 rounded-full transition-all border text-left whitespace-normal break-words max-w-full leading-relaxed shadow-xs ${
                currentDoubt === doubt
                  ? "bg-rose-500 text-white border-rose-600 font-semibold scale-[1.02]"
                  : "bg-pink-50/50 text-rose-700 border-pink-100 hover:bg-pink-100/70"
              }`}
            >
              {doubt}
            </button>
          ))}
          {activeDoubts.length === 0 && (
            <div className="text-xs italic text-green-600 bg-green-50 p-3 rounded-xl border border-green-100 w-full text-center">
              🎉 Wahnsinn! Du hast alle Zweifel erfolgreich zerschmettert. Füge unten einen neuen hinzu, wenn du magst!
            </div>
          )}
        </div>

        {/* Input to enter a new doubt */}
        <form onSubmit={handleAddCustomDoubt} className="flex gap-2 items-end bg-rose-50/20 p-3 rounded-xl border border-pink-100/40">
          <div className="flex-1">
            <textarea
              placeholder="Eigener Zweifel (z.B. 'Warum bin ich so gehemmt?')"
              value={customDoubt}
              onChange={(e) => {
                setCustomDoubt(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              rows={1}
              className="w-full text-xs bg-white border border-pink-100 rounded-lg px-3 py-2 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-rose-400 focus:bg-white transition-all resize-none overflow-hidden min-h-[34px] leading-relaxed"
            />
          </div>
          <button
            type="submit"
            className="bg-rose-500 hover:bg-rose-600 text-white text-xs px-4 py-2.5 rounded-lg font-semibold transition-all shadow-sm h-[34px] flex items-center justify-center flex-shrink-0"
          >
            zweifeln
          </button>
        </form>

        {/* Dynamic Scale rating bar */}
        {currentDoubt && !shattered && (
          <div className="bg-rose-50/30 p-4 rounded-xl border border-pink-100/65 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                📊 Wie groß ist dieser Zweifel?
              </span>
              <span className="text-xs font-bold text-rose-500 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                Stufe {doubtIntensity} / 10
              </span>
            </div>
            
            <div className="grid grid-cols-10 gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    setDoubtIntensity(num);
                    setRequiredClicks(getRandomClicksForIntensity(num));
                    setTapCount(0); // Reset progress on intensity change
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold transition-all border ${
                    doubtIntensity === num
                      ? "bg-rose-500 text-white border-rose-600 scale-105 shadow-xs"
                      : "bg-white text-gray-600 border-gray-200 hover:border-pink-300 hover:bg-pink-50/20"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-gray-400 leading-normal">
              Je größer der Zweifel, desto robuster der Stein. Stufe {doubtIntensity} benötigt ca. <strong>{(doubtIntensity - 1) * 10 + 1} bis {doubtIntensity * 10} Klicks</strong> zum Zerschmettern.
            </p>
          </div>
        )}
      </div>

      {/* Interactive Boulder Field */}
      <div className="relative bg-gradient-to-b from-stone-900 to-stone-950 rounded-xl h-80 flex flex-col items-center justify-center overflow-hidden border border-stone-800 shadow-inner select-none">
        
        {/* Helper instruction */}
        {!shattered && currentDoubt && (
          <div className="absolute top-3 text-center pointer-events-none px-4 z-10">
            <p className="text-xs text-stone-400 uppercase tracking-wider font-semibold animate-pulse">
              {tapCount === 0 ? "Klicke wiederholt auf den Zweifel-Stein, um ihn zu zerstören!" : `Noch ${requiredClicks - tapCount}x treffen!`}
            </p>
            {tapCount > 0 && (
              <div className="w-32 bg-stone-800 h-1 rounded-full mx-auto mt-2 overflow-hidden">
                <div
                  className="bg-rose-500 h-full transition-all duration-300"
                  style={{ width: `${(tapCount / requiredClicks) * 100}%` }}
                />
              </div>
            )}
          </div>
        )}

        {/* Particles flying out on taps */}
        <AnimatePresence>
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, scale: 0.7, y: p.y, x: p.x }}
              animate={{ 
                opacity: [0, 1, 1, 1, 0], 
                scale: [0.7, 1, 1, 1.05, 0.95],
                y: p.y - 150, 
                x: p.x + (Math.random() * 120 - 60) 
              }}
              transition={{ 
                duration: 4.5, 
                times: [0, 0.05, 0.6, 0.85, 1],
                ease: "easeInOut"
              }}
              className="absolute pointer-events-none font-semibold text-[11px] text-rose-200 bg-stone-950/95 border border-rose-500/40 shadow-[0_4px_12px_rgba(244,63,94,0.15)] px-3 py-2 rounded-xl whitespace-normal break-words max-w-[260px] z-30 leading-relaxed text-center"
            >
              {p.text}
            </motion.div>
          ))}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {!shattered ? (
            currentDoubt ? (
              <motion.div
                key="stone-active"
                animate={shake ? { x: [-10, 10, -10, 10, -5, 5, 0] } : {}}
                transition={{ duration: 0.2 }}
                onClick={handleTap}
                className="cursor-pointer relative group flex items-center justify-center p-8 z-0"
              >
                {/* Outer crack glow */}
                <div className="absolute inset-0 bg-rose-500/5 rounded-full blur-2xl group-hover:bg-rose-500/10 transition-all pointer-events-none" />

                {/* The Stone representation */}
                <div className="relative w-52 h-52 flex items-center justify-center transition-transform active:scale-95 duration-75">
                  
                  {/* SVG Faceted Stone rendering with procedural cracks based on tapCount */}
                  <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)]">
                    <defs>
                      <radialGradient id="rockGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    
                    {/* Glowing background when hit */}
                    {tapCount > 0 && (
                      <circle cx="52" cy="50" r="45" fill="url(#rockGlow)" className="animate-pulse" />
                    )}

                    {/* Facet 1 (Top-Left, lit) */}
                    <path d="M 50 8 L 12 38 L 52 50 Z" fill="#57534e" stroke="#78716c" strokeWidth="0.5" />
                    {/* Facet 2 (Left, mid) */}
                    <path d="M 12 38 L 15 82 L 52 50 Z" fill="#44403c" stroke="#57534e" strokeWidth="0.5" />
                    {/* Facet 3 (Bottom, dark) */}
                    <path d="M 15 82 L 55 92 L 52 50 Z" fill="#292524" stroke="#44403c" strokeWidth="0.5" />
                    {/* Facet 4 (Bottom-Right, darkest) */}
                    <path d="M 55 92 L 90 65 L 52 50 Z" fill="#1c1917" stroke="#292524" strokeWidth="0.5" />
                    {/* Facet 5 (Right, shadow) */}
                    <path d="M 90 65 L 85 25 L 52 50 Z" fill="#292524" stroke="#44403c" strokeWidth="0.5" />
                    {/* Facet 6 (Top-Right, mid) */}
                    <path d="M 85 25 L 50 8 L 52 50 Z" fill="#44403c" stroke="#57534e" strokeWidth="0.5" />

                    {/* Edge highlights to make it pop like a real gemstone/ore */}
                    <polyline points="50,8 52,50 15,82" stroke="#78716c" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
                    <polyline points="12,38 52,50 90,65" stroke="#78716c" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
                    <polyline points="85,25 52,50 55,92" stroke="#57534e" strokeWidth="1" strokeLinecap="round" opacity="0.5" />

                    {/* Outer border highlight */}
                    <path d="M 50 8 L 85 25 L 90 65 L 55 92 L 15 82 L 12 38 Z" fill="none" stroke="#292524" strokeWidth="2.5" strokeLinejoin="round" />

                    {/* Crack 1: Subtle line starting at progress >= 0.15 */}
                    {tapCount / requiredClicks >= 0.15 && (
                      <path d="M 50 8 Q 45 25 35 32 T 25 45" stroke="#1c1917" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    )}

                    {/* Crack 2: Progress >= 0.35 */}
                    {tapCount / requiredClicks >= 0.35 && (
                      <path d="M 85 25 Q 70 35 60 45 T 52 50" stroke="#1c1917" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    )}

                    {/* Crack 3: Progress >= 0.55 */}
                    {tapCount / requiredClicks >= 0.55 && (
                      <path d="M 15 82 Q 35 70 52 50" stroke="#1c1917" strokeWidth="2" fill="none" strokeLinecap="round" />
                    )}

                    {/* Crack 4: Magma Glowing Hot (progress >= 0.75) */}
                    {tapCount / requiredClicks >= 0.75 && (
                      <>
                        <path d="M 52 50 Q 55 70 55 92" stroke="#f43f5e" strokeWidth="2.5" fill="none" strokeLinecap="round" className="animate-pulse" />
                        <path d="M 12 38 Q 30 45 52 50" stroke="#f43f5e" strokeWidth="2" fill="none" strokeLinecap="round" className="animate-pulse" />
                      </>
                    )}

                    {/* Crack 5: Heavily damaged, glowing bright pink/yellow and ready to burst (progress >= 0.9) */}
                    {tapCount / requiredClicks >= 0.9 && (
                      <>
                        <path d="M 50 8 L 52 50 L 90 65" stroke="#f43f5e" strokeWidth="3" fill="none" strokeLinecap="round" />
                        <path d="M 85 25 L 52 50 L 15 82" stroke="#fbbf24" strokeWidth="2" fill="none" strokeLinecap="round" />
                      </>
                    )}
                  </svg>

                  {/* Text centered inside the doubt-stone */}
                  <div className="absolute inset-0 flex items-center justify-center p-6 text-center select-none pointer-events-none">
                    <p className="text-stone-100 font-semibold text-xs md:text-sm drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-tight leading-normal max-w-[150px] break-words">
                      {currentDoubt}
                    </p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div key="stone-empty" className="text-center text-stone-500 text-xs px-6">
                Füge oben einen Zweifel hinzu, um ihn im Stein zu manifestieren!
              </div>
            )
          ) : (
            // Shattered state - revealing the beautiful golden core
            <motion.div
              key="stone-shattered"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center px-6 max-w-md"
            >
              <div className="flex justify-center mb-4">
                <div className="relative">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 bg-pink-400/20 rounded-full blur-xl scale-125"
                  />
                  <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center border-2 border-rose-300 relative z-10">
                    <Heart className="w-10 h-10 text-rose-500 fill-rose-500 animate-bounce" />
                  </div>
                  <Sparkles className="absolute -top-1 -right-1 text-yellow-400 w-6 h-6 animate-pulse" />
                </div>
              </div>

              <h4 className="text-rose-400 font-bold text-lg mb-2">Zweifel erfolgreich zerschmettert!</h4>
              <p className="text-stone-300 text-sm mb-6 leading-relaxed">
                Der negative Gedanke <span className="text-white italic">"{currentDoubt}"</span> hat sich in wertlose Steinsplitter aufgelöst. 
                Du musst nicht perfekt sein. Du bist bereits herrlich, so wie du bist! 🌸
              </p>

              <button
                onClick={resetBoulder}
                className="inline-flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs px-4 py-2.5 rounded-full transition-all shadow-md active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Anderen Zweifel zerschmettern
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* SHATTERED DOUBTS LIST (With exact date and time when they were shattered) */}
      {shatteredDoubts.length > 0 && (
        <div className="border-t border-pink-100 pt-5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-stone-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-rose-500" />
              Zerschmetterte Zweifel ({shatteredDoubts.length})
            </h4>
            <span className="text-[10px] text-gray-400 italic">Erfolgreich aufgelöst</span>
          </div>

          <div className="grid grid-cols-1 gap-2 max-h-[220px] overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {shatteredDoubts.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-stone-50 border border-stone-150 p-3 rounded-xl flex items-start justify-between gap-3 group"
                >
                  <div className="flex-1 space-y-1">
                    <p className="text-xs font-semibold text-stone-700 leading-relaxed whitespace-pre-wrap">
                      <s>{item.text}</s>
                    </p>
                    <p className="text-[10px] text-rose-500 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Zerschmettert am {item.shatteredAt}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteShattered(item.id)}
                    className="opacity-0 group-hover:opacity-100 text-stone-300 hover:text-red-500 transition-all p-1 mt-0.5"
                    title="Löschen"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

    </div>
  );
}
