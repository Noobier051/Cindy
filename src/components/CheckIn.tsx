import React, { useState, useEffect, FormEvent, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Sparkles, Calendar as CalendarIcon, BookOpen, Plus, Trash2, Award, ChevronLeft, ChevronRight } from "lucide-react";

interface MoodLog {
  date: string; // YYYY-MM-DD
  mood: "einhorn" | "made" | "prinzessin" | "sternschnuppe" | "kirschbluet";
}

interface Success {
  id: string;
  date: string;
  title: string;
  category: "Herzzentrum" | "Therapie" | "Supervision" | "LARP" | "GiO" | "Persönliche";
}

const MOOD_TYPES = [
  {
    key: "einhorn" as const,
    label: "Einhorn",
    emoji: "🦄",
    desc: "Besonders, magisch, kreativ & einzigartig",
    color: "bg-purple-100 hover:bg-purple-200 border-purple-300 text-purple-700",
    activeColor: "bg-purple-500 text-white border-purple-600 shadow-purple-200",
  },
  {
    key: "made" as const,
    label: "Made",
    emoji: "🐛",
    desc: "Insignifikant, klein, gehemmt & verkrochen",
    color: "bg-stone-100 hover:bg-stone-200 border-stone-300 text-stone-700",
    activeColor: "bg-stone-500 text-white border-stone-600 shadow-stone-200",
  },
  {
    key: "prinzessin" as const,
    label: "Prinzessin",
    emoji: "👑",
    desc: "Stolz, geliebt, kompetent & im Mittelpunkt",
    color: "bg-pink-100 hover:bg-pink-200 border-pink-300 text-pink-700",
    activeColor: "bg-pink-500 text-white border-pink-600 shadow-pink-200",
  },
  {
    key: "sternschnuppe" as const,
    label: "Sternschnuppe",
    emoji: "💫",
    desc: "Voller Energie, strahlend & Großes vollbringend",
    color: "bg-blue-100 hover:bg-blue-200 border-blue-300 text-blue-700",
    activeColor: "bg-blue-500 text-white border-blue-600 shadow-blue-200",
  },
  {
    key: "kirschbluet" as const,
    label: "Kirschblüte",
    emoji: "🌸",
    desc: "Ausgeglichen, zart, im Einklang & präsent",
    color: "bg-rose-100 hover:bg-rose-200 border-rose-300 text-rose-700",
    activeColor: "bg-rose-500 text-white border-rose-600 shadow-rose-200",
  },
];

const WEEKDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const MONTH_NAMES = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember"
];

export default function CheckIn() {
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [successes, setSuccesses] = useState<Success[]>([]);
  
  // Form state
  const [selectedMood, setSelectedMood] = useState<"einhorn" | "made" | "prinzessin" | "sternschnuppe" | "kirschbluet" | null>(null);
  const [successTitle, setSuccessTitle] = useState("");
  const [successCategory, setSuccessCategory] = useState<"Herzzentrum" | "Therapie" | "Supervision" | "LARP" | "GiO" | "Persönliche">("Herzzentrum");
  
  // Calendar states
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load from localStorage
  useEffect(() => {
    const savedMoods = localStorage.getItem("cindy_mood_logs");
    const savedSuccesses = localStorage.getItem("cindy_success_logs");

    if (savedMoods) {
      try { setMoodLogs(JSON.parse(savedMoods)); } catch (e) { console.error(e); }
    } else {
      // Seed initial logs for demonstration in current month
      const initialLogs: MoodLog[] = [];
      const tempDate = new Date();
      for (let i = 1; i <= 15; i++) {
        const d = new Date();
        d.setDate(tempDate.getDate() - i * 1.8);
        const moods: ("einhorn" | "made" | "prinzessin" | "sternschnuppe" | "kirschbluet")[] = ["einhorn", "made", "prinzessin", "sternschnuppe", "kirschbluet"];
        initialLogs.push({
          date: d.toISOString().split("T")[0],
          mood: moods[Math.floor(Math.random() * moods.length)],
        });
      }
      setMoodLogs(initialLogs);
      localStorage.setItem("cindy_mood_logs", JSON.stringify(initialLogs));
    }

    if (savedSuccesses) {
      try { setSuccesses(JSON.parse(savedSuccesses)); } catch (e) { console.error(e); }
    } else {
      const initialSuccesses: Success[] = [
        { id: "1", date: "2026-06-28", title: "Ausgezeichnete therapeutische Sitzung absolviert 🎓", category: "Therapie" },
        { id: "2", date: "2026-06-29", title: "Supervisierten Fallbericht exzellent strukturiert 🏥", category: "Supervision" },
        { id: "3", date: "2026-06-30", title: "Spielführung für Vampire: The Masquerade (GiO) grandios gemeistert! 🦇", category: "GiO" },
      ];
      setSuccesses(initialSuccesses);
      localStorage.setItem("cindy_success_logs", JSON.stringify(initialSuccesses));
    }
  }, []);

  const todayStr = new Date().toISOString().split("T")[0];
  const todayLog = moodLogs.find((log) => log.date === todayStr);

  const handleSaveMood = (moodKey: "einhorn" | "made" | "prinzessin" | "sternschnuppe" | "kirschbluet") => {
    const updated = [...moodLogs.filter((log) => log.date !== todayStr), { date: todayStr, mood: moodKey }];
    setMoodLogs(updated);
    localStorage.setItem("cindy_mood_logs", JSON.stringify(updated));
    setSelectedMood(moodKey);
  };

  const handleAddSuccess = (e: FormEvent) => {
    e.preventDefault();
    if (!successTitle.trim()) return;

    const newSuccess: Success = {
      id: Date.now().toString(),
      date: new Date().toISOString().split("T")[0],
      title: successTitle.trim(),
      category: successCategory,
    };

    const updated = [newSuccess, ...successes];
    setSuccesses(updated);
    localStorage.setItem("cindy_success_logs", JSON.stringify(updated));
    setSuccessTitle("");
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleDeleteSuccess = (id: string) => {
    const updated = successes.filter((s) => s.id !== id);
    setSuccesses(updated);
    localStorage.setItem("cindy_success_logs", JSON.stringify(updated));
  };

  // Calendar rendering computations
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7; // Monday-indexed (0 to 6)

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const calendarDays = [];
  // Fill empty prepending slots
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push({ type: "empty", key: `empty-${i}`, label: "" });
  }
  // Fill active days
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const logForDay = moodLogs.find((l) => l.date === dateStr);
    calendarDays.push({
      type: "day",
      key: `day-${day}`,
      day,
      dateStr,
      log: logForDay,
    });
  }

  // Adjust text area height dynamically
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSuccessTitle(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${e.target.scrollHeight}px`;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
      
      {/* LEFT COLUMN: Check-In & Calendar */}
      <div className="flex flex-col gap-6">
        
        {/* CHECK-IN CARD */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-md border border-pink-100/80">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🌱</span>
            <div>
              <h3 className="font-semibold text-gray-800 text-lg">Wie fühlst du dich heute, Cindy?</h3>
              <p className="text-xs text-gray-500">Nimm dir einen kurzen Moment für dich und checke achtsam ein.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 mb-5">
            {MOOD_TYPES.map((type) => {
              const isActive = todayLog?.mood === type.key || selectedMood === type.key;
              return (
                <button
                  key={type.key}
                  onClick={() => handleSaveMood(type.key)}
                  className={`flex items-center gap-3 w-full p-3 rounded-xl border text-left transition-all duration-300 ${
                    isActive
                      ? `${type.activeColor} scale-[1.02] shadow-md font-medium`
                      : `${type.color}`
                  }`}
                >
                  <span className="text-2xl bg-white/40 w-10 h-10 flex items-center justify-center rounded-lg shadow-inner">
                    {type.emoji}
                  </span>
                  <div className="flex-1">
                    <span className="text-sm font-semibold">{type.label}</span>
                    <p className={`text-xs ${isActive ? "text-white/80" : "text-gray-500"} mt-0.5`}>
                      {type.desc}
                    </p>
                  </div>
                  {isActive && (
                    <motion.div
                      layoutId="activeTick"
                      className="bg-white text-rose-600 rounded-full p-1 shadow-sm"
                    >
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                    </motion.div>
                  )}
                </button>
              );
            })}
          </div>

          {todayLog && (
            <div className="bg-rose-50 border border-pink-100 p-3.5 rounded-xl text-center">
              <span className="text-xs text-rose-700 font-semibold flex items-center justify-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-rose-500 fill-rose-100" />
                Heute eingecheckt als: {MOOD_TYPES.find((m) => m.key === todayLog.mood)?.emoji} {MOOD_TYPES.find((m) => m.key === todayLog.mood)?.label}
              </span>
              <p className="text-[11px] text-gray-500 mt-1">
                Du darfst dich jeden Tag anders fühlen. Alle Gefühle sind wertvoll und haben ihren Platz!
              </p>
            </div>
          )}
        </div>

        {/* MONTHLY CALENDAR CARD (Replaces Stats Progress Bars) */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-md border border-pink-100/80">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-pink-100/50">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-rose-500" />
              <div>
                <h3 className="font-semibold text-gray-800 text-md">Deine Gefühlslandschaft</h3>
                <p className="text-[11px] text-gray-500">Dein täglicher Achtsamkeits-Kalender</p>
              </div>
            </div>
            
            {/* Month Nav Buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-rose-50 rounded-lg text-gray-500 hover:text-rose-600 transition-colors"
                title="Vorheriger Monat"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-gray-700 min-w-[90px] text-center font-mono">
                {MONTH_NAMES[currentMonth]} {currentYear}
              </span>
              <button
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-rose-50 rounded-lg text-gray-500 hover:text-rose-600 transition-colors"
                title="Nächster Monat"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 text-center mb-3">
            {WEEKDAYS.map((day) => (
              <span key={day} className="text-[10px] font-bold uppercase tracking-wider text-gray-400 py-1">
                {day}
              </span>
            ))}
            
            {calendarDays.map((cell) => {
              if (cell.type === "empty") {
                return <div key={cell.key} className="aspect-square bg-stone-50/10 rounded-lg opacity-20" />;
              }

              const isDayToday = today.getDate() === cell.day && today.getMonth() === currentMonth && today.getFullYear() === currentYear;
              const emoji = cell.log ? MOOD_TYPES.find((m) => m.key === cell.log?.mood)?.emoji : null;

              return (
                <div
                  key={cell.key}
                  className={`aspect-square rounded-xl border flex flex-col items-center justify-center relative transition-all duration-300 p-1 group ${
                    isDayToday
                      ? "border-rose-400 bg-rose-50/70 shadow-xs ring-1 ring-rose-300/30"
                      : "border-pink-100/40 bg-white/40 hover:bg-rose-50/30"
                  }`}
                  title={cell.log ? `${cell.day}. ${MONTH_NAMES[currentMonth]}: ${MOOD_TYPES.find((m) => m.key === cell.log?.mood)?.label}` : `${cell.day}. ${MONTH_NAMES[currentMonth]}`}
                >
                  <span className={`text-[9px] font-mono absolute top-1 left-1.5 font-bold ${
                    isDayToday ? "text-rose-600" : "text-gray-400 group-hover:text-rose-500"
                  }`}>
                    {cell.day}
                  </span>
                  
                  {emoji ? (
                    <motion.span
                      initial={{ scale: 0.3, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-xl md:text-2xl mt-1 select-none filter drop-shadow-xs"
                    >
                      {emoji}
                    </motion.span>
                  ) : (
                    <div className="w-1.5 h-1.5 rounded-full bg-pink-100/70 group-hover:bg-rose-200 mt-2" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Mini Legend */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 pt-2 border-t border-pink-100/40 text-[10px] text-gray-400">
            {MOOD_TYPES.map((m) => (
              <span key={m.key} className="flex items-center gap-1">
                <span>{m.emoji}</span>
                <span className="font-medium text-gray-500">{m.label}</span>
              </span>
            ))}
          </div>

        </div>

      </div>

      {/* RIGHT COLUMN: Success Diary */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-md border border-pink-100/80 flex flex-col h-[645px]">
        
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="w-5 h-5 text-rose-500" />
          <div>
            <h3 className="font-semibold text-gray-800 text-lg">Cindys Erfolgs-Tagebuch</h3>
            <p className="text-xs text-gray-500">Wenn du an dir zweifelst, schau hier rein. Du tust Unglaubliches!</p>
          </div>
        </div>

        {/* Input Form with Auto-expanding Textarea */}
        <form onSubmit={handleAddSuccess} className="bg-rose-50/50 border border-pink-100 rounded-xl p-3 mb-4 space-y-2.5">
          <div className="relative">
            <textarea
              ref={textareaRef}
              placeholder="Was hast du heute geschafft? (Auch kleine Dinge zählen!)"
              value={successTitle}
              onChange={handleTextareaChange}
              rows={1}
              className="w-full text-xs bg-white border border-pink-100 rounded-lg px-3 py-2 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-rose-400 focus:border-rose-400 transition-all resize-none overflow-hidden min-h-[32px] leading-relaxed"
            />
          </div>
          <div className="flex justify-between items-center gap-2">
            <select
              value={successCategory}
              onChange={(e) => setSuccessCategory(e.target.value as any)}
              className="text-xs bg-white border border-pink-100 rounded-lg px-2.5 py-1.5 text-gray-600 focus:outline-none focus:ring-1 focus:ring-rose-400 transition-all"
            >
              <option value="Herzzentrum">🏥 Herzzentrum</option>
              <option value="Therapie">👩‍⚕️ Therapie</option>
              <option value="Supervision">🔍 Supervision</option>
              <option value="LARP">🦇 LARP</option>
              <option value="GiO">⚔️ GiO</option>
              <option value="Persönliche">❤️ Persönliche</option>
            </select>
            <button
              type="submit"
              className="bg-rose-500 hover:bg-rose-600 text-white text-xs px-3.5 py-1.5 rounded-lg font-semibold flex items-center gap-1 transition-all shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Sichern
            </button>
          </div>
        </form>

        {/* Success List with Scrollbar */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2">
          <AnimatePresence initial={false}>
            {successes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 py-10">
                <Award className="w-10 h-10 stroke-1 text-pink-300 mb-2" />
                <p className="text-xs italic">Noch keine Erfolge eingetragen.</p>
                <p className="text-[11px] text-gray-400 mt-1 max-w-xs">Fang mit kleinen Siegen an – z.B. einen guten Tee gekocht oder den Mut gehabt, aufzustehn!</p>
              </div>
            ) : (
              successes.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="bg-white border border-pink-50 p-3 rounded-xl shadow-xs hover:border-pink-100 hover:shadow-sm transition-all group flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        item.category === "Herzzentrum" ? "bg-blue-50 text-blue-600 border border-blue-100" :
                        item.category === "Therapie" ? "bg-purple-50 text-purple-600 border border-purple-100" :
                        item.category === "Supervision" ? "bg-sky-50 text-sky-600 border border-sky-100" :
                        item.category === "LARP" ? "bg-rose-50 text-rose-600 border border-rose-100" :
                        item.category === "GiO" ? "bg-amber-50 text-amber-600 border border-amber-100" :
                        "bg-teal-50 text-teal-600 border border-teal-100"
                      }`}>
                        {item.category}
                      </span>
                      <span className="text-[9px] text-gray-400 font-mono">{item.date}</span>
                    </div>
                    <p className="text-xs font-medium text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
                      {item.title}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteSuccess(item.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all p-1"
                    title="Löschen"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

    </div>
  );
}
