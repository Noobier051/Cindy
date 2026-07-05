import { FileText, Shield, Sparkles, TrendingUp, Heart, CheckSquare } from "lucide-react";

export default function DigaPlan() {
  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-md border border-pink-100 max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex items-start gap-3 border-b border-pink-100 pb-4">
        <div className="bg-rose-100 text-rose-600 p-2.5 rounded-xl">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800 text-lg">DiGA-Entwicklungsplan (Digitale Gesundheitsanwendung)</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Konzipiert nach den strengen Qualitätskriterien des Bundesinstituts für Arzneimittel und Medizinprodukte (BfArM) für digitale Therapeutika – maßgeschneidert als private Instanz für Cindy.
          </p>
        </div>
      </div>

      {/* Grid containing Clinical Model, Security & Engagement */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Card 1: Clinical Model */}
        <div className="bg-pink-50/40 border border-pink-100/60 p-4 rounded-xl space-y-2">
          <div className="flex items-center gap-1.5 text-rose-700">
            <Heart className="w-4 h-4 fill-rose-100" />
            <h4 className="font-bold text-xs uppercase tracking-wider">Klinische Rationale</h4>
          </div>
          <p className="text-[11px] text-gray-600 leading-relaxed">
            Integration von <strong>KVT-Exposition</strong>, <strong>ACT-Wertbindung</strong> (Vermeidung von Vermeidungsverhalten) und <strong>Humortherapie</strong> zur Linderung von Sozialphobie-Symptomen und Leistungsdruck.
          </p>
        </div>

        {/* Card 2: Privacy */}
        <div className="bg-blue-50/30 border border-blue-100/50 p-4 rounded-xl space-y-2">
          <div className="flex items-center gap-1.5 text-blue-700">
            <Shield className="w-4 h-4" />
            <h4 className="font-bold text-xs uppercase tracking-wider">Datenschutz & DSGVO</h4>
          </div>
          <p className="text-[11px] text-gray-600 leading-relaxed">
            Als DiGA-Äquivalent arbeitet die App mit <strong>100% lokalem Client-Storage (Local Storage)</strong> für persönliche Logbücher. Es erfolgt kein Tracking oder unautorisierter Datenexport.
          </p>
        </div>

        {/* Card 3: Metrics */}
        <div className="bg-purple-50/40 border border-purple-100/60 p-4 rounded-xl space-y-2">
          <div className="flex items-center gap-1.5 text-purple-700">
            <TrendingUp className="w-4 h-4" />
            <h4 className="font-bold text-xs uppercase tracking-wider">Erfolgs-Metriken</h4>
          </div>
          <p className="text-[11px] text-gray-600 leading-relaxed">
            Achtsamkeits-Check-In und Erfolgs-Sicherungen dienen der <strong>Selbstwirksamkeitserwartung (SWE)</strong> nach Bandura. Reduktion kognitiver Verzerrungen.
          </p>
        </div>

      </div>

      {/* Main roadmap stages */}
      <div className="space-y-4">
        <h4 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-rose-500" />
          Phasen der technischen & therapeutischen Umsetzung
        </h4>

        <div className="relative border-l-2 border-pink-100 ml-3.5 pl-5 space-y-5 text-xs">
          
          {/* Phase 1 */}
          <div className="relative">
            <div className="absolute -left-[27px] top-0.5 bg-rose-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[9px] font-bold">
              1
            </div>
            <strong className="text-gray-800 font-semibold block text-xs">Phase 1: Anforderungsanalyse & Coping-Strategien</strong>
            <p className="text-gray-500 text-[11px] mt-0.5 leading-relaxed">
              Erfassung von Cindys individuellen Triggern (z.B. Leistungsangst in der Charité, Versagensangst als Spielleiterin). Verankerung der „Lagerfeuer-Methode“ als visueller Safe Space zur emotionalen Deeskalation.
            </p>
          </div>

          {/* Phase 2 */}
          <div className="relative">
            <div className="absolute -left-[27px] top-0.5 bg-rose-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[9px] font-bold">
              2
            </div>
            <strong className="text-gray-800 font-semibold block text-xs">Phase 2: UI/UX & Neuro-Inspiratives Design (Cherry Blossom Theme)</strong>
            <p className="text-gray-500 text-[11px] mt-0.5 leading-relaxed">
              Auswahl beruhigender, angstreduzierender Farbtöne (zartes Sakura-Rosa kombiniert mit klarem Himmelblau). Verwendung weicher Konturen und sanfter Übergänge zur Förderung des parasympathischen Nervensystems bei Stresszuständen.
            </p>
          </div>

          {/* Phase 3 */}
          <div className="relative">
            <div className="absolute -left-[27px] top-0.5 bg-rose-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[9px] font-bold">
              3
            </div>
            <strong className="text-gray-800 font-semibold block text-xs">Phase 3: Integration der AI-Wissensdatenbanken (RAG-Fütterung)</strong>
            <p className="text-gray-500 text-[11px] mt-0.5 leading-relaxed">
              Zusammenführung klinischer Therapieleitfäden mit den Spielregelwerken von „Vampire: The Masquerade (V5)“. System-Prompting zur Simulation eines kollegialen, stärkenden Supervisors, der fachliche Brillanz bestätigt statt Fehler zu suchen.
            </p>
          </div>

          {/* Phase 4 */}
          <div className="relative">
            <div className="absolute -left-[27px] top-0.5 bg-rose-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[9px] font-bold">
              4
            </div>
            <strong className="text-gray-800 font-semibold block text-xs">Phase 4: Evaluation & Gamifiziertes Empowerment</strong>
            <p className="text-gray-500 text-[11px] mt-0.5 leading-relaxed">
              Implementierung des täglichen Achtsamkeits-Rasters (Einhorn, Made, Prinzessin, Sternschnuppe, Kirschblüte). Visualisierung des monatlichen emotionalen Verlaufs, um das Bewusstsein für die eigene emotionale Variabilität (Gefühlsschwankungen als normales menschliches Erleben) zu stärken.
            </p>
          </div>

        </div>
      </div>

      {/* Clinical validation checklist */}
      <div className="bg-stone-50 border border-stone-150 p-4 rounded-xl">
        <h4 className="font-bold text-stone-800 text-xs uppercase tracking-wide mb-3 flex items-center gap-1.5">
          <CheckSquare className="w-4 h-4 text-stone-600" />
          Medizinischer Qualitäts-Check (DiGA-Compliance)
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-stone-600">
          <div className="flex items-center gap-1.5">
            <span className="text-green-600 font-bold">✓</span> Evidenzbasierte Psychokardiologie
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-green-600 font-bold">✓</span> Stärkung der Selbstwirksamkeit (SWE)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-green-600 font-bold">✓</span> Kognitive Umstrukturierung (Wut-Ecke)
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-green-600 font-bold">✓</span> Stressreduktion durch Naturmotive
          </div>
        </div>
      </div>

    </div>
  );
}
