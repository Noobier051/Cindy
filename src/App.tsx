import { useState, useRef } from "react";
import FallingBlossoms from "./components/FallingBlossoms";
import CheckIn from "./components/CheckIn";
import WutEcke from "./components/WutEcke";
import Lagerfeuer from "./components/Lagerfeuer";
import Abschiedsbrief from "./components/Abschiedsbrief";
import LarpExpert from "./components/LarpExpert";
import InterventionsExpert from "./components/InterventionsExpert";
import QuellenListe from "./components/QuellenListe";
import { 
  Heart, 
  Sparkles, 
  Smile, 
  Flame, 
  Trash2, 
  FileText, 
  Compass, 
  ShieldAlert, 
  BookOpen, 
  Brain,
  Award,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

type Tab = 
  | "oase" 
  | "wut" 
  | "lagerfeuer" 
  | "abschiedsbrief" 
  | "larp" 
  | "intervention" 
  | "quellen";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("oase");
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -180 : 180;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-sky-200 via-pink-50 to-rose-100 font-sans pb-12 overflow-x-hidden selection:bg-rose-200 selection:text-rose-900">
      
      {/* Interactive Floating Cherry Blossoms (The cherry blossoms in the user's image inspire the design) */}
      <FallingBlossoms />

      {/* Decorative top-right blossom branches visual hint */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops)) from-rose-200/40 via-transparent to-transparent pointer-events-none z-10" />

      {/* Hero Header Area */}
      <header className="relative z-10 pt-8 pb-4 px-4 text-center max-w-4xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-1.5 bg-white/60 backdrop-blur-md px-3 py-1 rounded-full border border-pink-100 text-[11px] font-bold text-rose-600 uppercase tracking-widest shadow-xs">
          <Sparkles className="w-3.5 h-3.5 animate-spin" />
          Exklusiv für Cindy designed
        </div>
        
        {/* Branch Frame around Title */}
        <div className="relative max-w-xl mx-auto p-5 md:p-7 rounded-3xl border-2 border-amber-800/20 bg-white/50 backdrop-blur-sm shadow-sm overflow-hidden">
          {/* Decorative Corner Branches with Cherry Blossoms */}
          {/* Top-left branch decoration */}
          <div className="absolute top-1 left-1 w-12 h-12 pointer-events-none text-rose-400 opacity-80">
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full rotate-90">
              <path d="M10 90 Q 30 70 50 80 T 90 90" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
              <path d="M10 90 Q 20 40 40 30" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
              {/* Little blossoms */}
              <circle cx="40" cy="30" r="8" fill="#FFB7C5" />
              <circle cx="40" cy="30" r="4" fill="#FF1493" />
              <circle cx="50" cy="80" r="7" fill="#FFB7C5" />
              <circle cx="50" cy="80" r="3" fill="#FF1493" />
              <circle cx="25" cy="60" r="9" fill="#FFA07A" />
              <circle cx="25" cy="60" r="4" fill="#FF69B4" />
            </svg>
          </div>
          {/* Top-right branch decoration */}
          <div className="absolute top-1 right-1 w-12 h-12 pointer-events-none text-rose-400 opacity-80">
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full -rotate-90">
              <path d="M10 90 Q 30 70 50 80 T 90 90" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
              <path d="M10 90 Q 20 40 40 30" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
              <circle cx="40" cy="30" r="8" fill="#FFB7C5" />
              <circle cx="40" cy="30" r="4" fill="#FF1493" />
              <circle cx="50" cy="80" r="7" fill="#FFB7C5" />
              <circle cx="50" cy="80" r="3" fill="#FF1493" />
              <circle cx="25" cy="60" r="9" fill="#FFA07A" />
              <circle cx="25" cy="60" r="4" fill="#FF69B4" />
            </svg>
          </div>
          {/* Bottom-left branch decoration */}
          <div className="absolute bottom-1 left-1 w-12 h-12 pointer-events-none text-rose-400 opacity-80">
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full rotate-180">
              <path d="M10 90 Q 30 70 50 80 T 90 90" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
              <path d="M10 90 Q 20 40 40 30" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
              <circle cx="40" cy="30" r="8" fill="#FFB7C5" />
              <circle cx="40" cy="30" r="4" fill="#FF1493" />
              <circle cx="50" cy="80" r="7" fill="#FFB7C5" />
              <circle cx="50" cy="80" r="3" fill="#FF1493" />
              <circle cx="25" cy="60" r="9" fill="#FFA07A" />
              <circle cx="25" cy="60" r="4" fill="#FF69B4" />
            </svg>
          </div>
          {/* Bottom-right branch decoration */}
          <div className="absolute bottom-1 right-1 w-12 h-12 pointer-events-none text-rose-400 opacity-80">
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
              <path d="M10 90 Q 30 70 50 80 T 90 90" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
              <path d="M10 90 Q 20 40 40 30" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
              <circle cx="40" cy="30" r="8" fill="#FFB7C5" />
              <circle cx="40" cy="30" r="4" fill="#FF1493" />
              <circle cx="50" cy="80" r="7" fill="#FFB7C5" />
              <circle cx="50" cy="80" r="3" fill="#FF1493" />
              <circle cx="25" cy="60" r="9" fill="#FFA07A" />
              <circle cx="25" cy="60" r="4" fill="#FF69B4" />
            </svg>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-rose-500 to-indigo-600 drop-shadow-xs relative z-10 px-4">
            Cindys Kirschblüten-Oase
          </h1>
        </div>

        {/* Dynamic Welcome Message */}
        <div className="pt-2">
          <p className="text-sm text-gray-700 italic font-medium">
            "Du musst nicht perfekt sein, um geliebt und bedeutend zu sein. Du bist es bereits!" ❤️
          </p>
        </div>
      </header>

      {/* Main Tab Navigation */}
      <main className="relative z-20 max-w-6xl mx-auto px-4 mt-6">
        
        {/* Navigation bar with scrolling support on small devices and indicator arrows */}
        <div className="relative flex items-center mb-6">
          {/* Scroll Left indicator/button */}
          <button 
            onClick={() => handleScroll("left")}
            className="absolute left-0 z-30 p-1.5 rounded-full bg-white/90 hover:bg-white border border-pink-200/60 shadow-sm text-rose-500 hover:text-rose-600 transition-all -translate-x-2 md:-translate-x-4 flex items-center justify-center cursor-pointer active:scale-95"
            title="Nach links scrollen"
          >
            <ChevronLeft className="w-4 h-4 stroke-[3]" />
          </button>

          {/* Navigation container */}
          <div 
            ref={scrollRef}
            className="flex-1 flex overflow-x-auto gap-2 p-1.5 bg-white/70 backdrop-blur-md rounded-2xl border border-pink-100/60 shadow-sm scrollbar-none mx-6 select-none"
          >
            
            <button
              onClick={() => setActiveTab("oase")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all flex-shrink-0 ${
                activeTab === "oase"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-gray-600 hover:bg-rose-50 hover:text-rose-600"
              }`}
            >
              🌸 Oase & Check-in
            </button>

            <button
              onClick={() => setActiveTab("wut")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all flex-shrink-0 ${
                activeTab === "wut"
                  ? "bg-stone-800 text-white shadow-sm"
                  : "text-gray-600 hover:bg-stone-100 hover:text-stone-800"
              }`}
            >
              💥 Zweifel-Zerschmetterer
            </button>

            <button
              onClick={() => setActiveTab("lagerfeuer")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all flex-shrink-0 ${
                activeTab === "lagerfeuer"
                  ? "bg-indigo-900 text-white shadow-sm"
                  : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-900"
              }`}
            >
              🏕️ Am Lagerfeuer
            </button>

            <button
              onClick={() => setActiveTab("abschiedsbrief")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all flex-shrink-0 ${
                activeTab === "abschiedsbrief"
                  ? "bg-amber-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-amber-50 hover:text-amber-700"
              }`}
            >
              😈 Abschiedsbrief
            </button>

            <button
              onClick={() => setActiveTab("larp")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all flex-shrink-0 ${
                activeTab === "larp"
                  ? "bg-stone-900 text-stone-100 shadow-sm"
                  : "text-gray-600 hover:bg-stone-100 hover:text-stone-900"
              }`}
            >
              🧛 LARP-Experte
            </button>

            <button
              onClick={() => setActiveTab("intervention")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all flex-shrink-0 ${
                activeTab === "intervention"
                  ? "bg-sky-950 text-sky-200 shadow-sm"
                  : "text-gray-600 hover:bg-sky-50 hover:text-sky-950"
              }`}
            >
              🧠 Interventions-Experte
            </button>

            <button
              onClick={() => setActiveTab("quellen")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all flex-shrink-0 ${
                activeTab === "quellen"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-gray-600 hover:bg-purple-50 hover:text-purple-600"
              }`}
            >
              📚 Quellen-Guide
            </button>

          </div>

          {/* Scroll Right indicator/button */}
          <button 
            onClick={() => handleScroll("right")}
            className="absolute right-0 z-30 p-1.5 rounded-full bg-white/90 hover:bg-white border border-pink-200/60 shadow-sm text-rose-500 hover:text-rose-600 transition-all translate-x-2 md:-translate-x-4 flex items-center justify-center cursor-pointer active:scale-95"
            title="Nach rechts scrollen"
          >
            <ChevronRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>

        {/* Tab Content Renderer */}
        <div className="transition-all duration-300">
          {activeTab === "oase" && <CheckIn />}
          {activeTab === "wut" && <WutEcke />}
          {activeTab === "lagerfeuer" && <Lagerfeuer />}
          {activeTab === "abschiedsbrief" && <Abschiedsbrief />}
          
          <div className={activeTab === "larp" ? "block" : "hidden"}>
            <LarpExpert />
          </div>
          
          <div className={activeTab === "intervention" ? "block" : "hidden"}>
            <InterventionsExpert />
          </div>
          
          {activeTab === "quellen" && <QuellenListe />}
        </div>

      </main>

      {/* Page Footer */}
      <footer className="relative z-10 text-center mt-12 pt-6 border-t border-pink-100/50 max-w-3xl mx-auto px-4">
        <p className="text-[10px] text-gray-400">
          Entworfen mit ganz viel Liebe für die wunderbare, kluge und kreative Cindy.
        </p>
        <p className="text-[9px] text-gray-400 mt-0.5">
          © 2026 Kirschblüten-Oase • Ausschließlich für den privaten Gebrauch bestimmt.
        </p>
      </footer>

    </div>
  );
}
