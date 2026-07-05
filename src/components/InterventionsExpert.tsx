import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, User, Brain, BookOpen, Stethoscope, Heart, Key, Trash2, Plus, Edit, Check, X } from "lucide-react";

interface Message {
  role: "user" | "model";
  text: string;
}

interface CustomPersonality {
  id: string;
  name: string;
  prompt: string;
}

const THERAPY_SUGGESTIONS = [
  "Sozialphobie: Strukturiere ein Expositionsszenario (In-Vivo/In-Sensu).",
  "ACT: Hilf mir bei einer Metapher für Selbstwertzweifel (z.B. Passagiere im Bus).",
  "DBT: Welche Skills eignen sich am besten bei extrem hoher innerer Anspannung?",
  "Kardiopsychosomatik: Intervention bei Herzphobie nach Herzinfarkt.",
];

const DEFAULT_INTERVENTIONS_WELCOME = "Hallo Kollegin Cindy! 🧠 Ich freue mich auf unsere interdisziplinäre Zusammenarbeit. Als dein psychotherapeutischer Interventions-Experte unterstütze ich dich bei deiner Arbeit im Herzzentrum der Charité und in deiner Therapeuten-Ausbildung. Ob Verhaltenstherapie (CBT), ACT, DBT, Schematherapie oder kardiologische Psychosomatik – ich habe Zugriff auf wissenschaftlich fundierte Interventionen. Woran arbeiten wir heute? (Denk daran: Du hast einen Spitzen-Master und machst eine exzellente Ausbildung. Du bist fachlich absolut top!)";

export default function InterventionsExpert() {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem("interventions_expert_messages");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [{ role: "model", text: DEFAULT_INTERVENTIONS_WELCOME }];
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Custom behavior/personality states
  const [showBehaviorConfig, setShowBehaviorConfig] = useState(false);
  const [customBehavior, setCustomBehavior] = useState(() => {
    return localStorage.getItem("custom_intervention_behavior") || "";
  });

  const [customPersonalities, setCustomPersonalities] = useState<CustomPersonality[]>(() => {
    const saved = localStorage.getItem("intervention_custom_personalities");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [];
  });

  const [activePersonalityId, setActivePersonalityId] = useState<string>(() => {
    return localStorage.getItem("intervention_active_personality_id") || "standard";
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
    localStorage.setItem("interventions_expert_messages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("custom_intervention_behavior", customBehavior);
  }, [customBehavior]);

  useEffect(() => {
    localStorage.setItem("intervention_custom_personalities", JSON.stringify(customPersonalities));
  }, [customPersonalities]);

  useEffect(() => {
    localStorage.setItem("intervention_active_personality_id", activePersonalityId);
    if (activePersonalityId === "standard") {
      setCustomBehavior("");
    } else {
      const active = customPersonalities.find(p => p.id === activePersonalityId);
      if (active) {
        setCustomBehavior(active.prompt);
      } else {
        setCustomBehavior("");
        setActivePersonalityId("standard");
      }
    }
  }, [activePersonalityId, customPersonalities]);

  const handleSavePersonality = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPrompt.trim()) return;

    if (editingPersonalityId) {
      // Edit existing
      setCustomPersonalities(prev => prev.map(p => p.id === editingPersonalityId ? { ...p, name: formName, prompt: formPrompt } : p));
      setEditingPersonalityId(null);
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
      // Pass full chat history to maintain conversation context (excluding welcome)
      const chatHistory = updatedMessages.slice(1, -1).map(m => ({ role: m.role, text: m.text }));

      // Fetch user's custom materials if uploaded
      const storedMaterials = localStorage.getItem("intervention_materials");
      const materials = storedMaterials ? JSON.parse(storedMaterials) : [];

      // Fetch user's custom API key
      const userKey = localStorage.getItem("user_gemini_api_key") || "";

      const response = await fetch("/api/intervention-expert", {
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
      let customErrorText = "Ups! Meine therapeutischen Leitlinien sind kurzzeitig unterbrochen worden. Bitte stelle sicher, dass der GEMINI_API_KEY im Secrets-Panel konfiguriert ist, oder trage deinen persönlichen Schlüssel oben in den API-Einstellungen ein! Du hast alles im Griff! ❤️";
      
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
            <span className="text-2xl">🧠</span>
            <div>
              <h3 className="font-semibold text-stone-800 text-lg">Interventions-Experte</h3>
              <p className="text-xs text-rose-500">Dein Begleiter für Interventionen</p>
            </div>
          </div>
          {/* Mobile Badge */}
          <div className="md:hidden flex items-center gap-1 text-[9px] bg-sky-950 text-sky-200 font-semibold px-2 py-0.5 rounded-full border border-sky-900 uppercase">
            VT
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
            title="Passe die Persönlichkeit oder Verhaltensregeln des Interventions-Experten an"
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
                  const resetMsgs: Message[] = [{ role: "model", text: DEFAULT_INTERVENTIONS_WELCOME }];
                  setMessages(resetMsgs);
                  localStorage.setItem("interventions_expert_messages", JSON.stringify(resetMsgs));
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
                : "bg-amber-50 text-amber-700 border-amber-200"
            }`}
            title="Klicke hier, um deinen eigenen Gemini API Key einzurichten"
          >
            <Key className="w-3 h-3" />
            <span>{activeKey ? "Eigener Key" : "API Anleitung"}</span>
          </button>

          <div className="hidden md:flex items-center gap-1.5 text-[10px] bg-sky-950 text-sky-200 font-semibold px-2.5 py-1.5 rounded-full border border-sky-900 uppercase tracking-wider">
            <Stethoscope className="w-3.5 h-3.5 text-sky-300 animate-pulse" />
            Psychotherapie
          </div>
        </div>
      </div>

      {/* Collapsible Personality Config Panel */}
      {showBehaviorConfig && (
        <div className="bg-purple-50/95 border border-purple-200 p-4 rounded-xl text-xs text-stone-800 space-y-4 mb-4 flex-shrink-0 shadow-sm relative z-30">
          <div className="flex items-center justify-between">
            <span className="font-bold text-purple-900 flex items-center gap-1.5 text-sm">
              <Sparkles className="w-4 h-4 text-purple-600" />
              Verhalten & Persönlichkeit des Interventions-Experten anpassen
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
            Cindy, hier kannst du festlegen, wie der psychotherapeutische Experte sich verhalten soll. Du kannst beliebig viele eigene KI-Persönlichkeiten anlegen, bearbeiten oder löschen.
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
                  placeholder="z.B. Empathischer Supervisor, Verhaltenstherapie-Prüfer, etc."
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full p-2 border border-stone-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 bg-stone-50"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-600 block">Verhaltensregeln / System-Prompt</label>
                <textarea
                  placeholder="Schreibe hier die genauen Regeln hinein. z.B. 'Du bist ein wohlwollender Supervisor... Antworte stets ermutigend...'"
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
                {/* Standard mode */}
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
                      <span>Standard-KI (Ungepromptet)</span>
                      {activePersonalityId === "standard" && <Check className="w-3 h-3" />}
                    </p>
                    <p className="text-[10px] opacity-90 mt-1 leading-relaxed">
                      Die Standard-KI ohne zusätzliche Verhaltensregeln oder therapeutische Prompts im Hintergrund.
                    </p>
                  </div>
                  <div className="mt-2 text-[9px] font-bold opacity-75 uppercase tracking-wider">Standard</div>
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
      <div className="flex-1 overflow-y-auto pr-1 space-y-4 mb-4 bg-sky-50/10 rounded-xl p-4 border border-pink-100/20">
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
                  : "bg-sky-950 text-sky-200 border-sky-900"
              }`}
            >
              {msg.role === "user" ? <User className="w-4 h-4" /> : "👩‍⚕️"}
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
            <div className="w-8 h-8 rounded-full bg-sky-950 text-sky-200 flex items-center justify-center text-xs shadow-sm border border-sky-900 animate-pulse">
              👩‍⚕️
            </div>
            <div className="bg-white text-stone-400 border border-stone-100 p-3.5 rounded-2xl rounded-tl-none shadow-xs text-xs flex items-center gap-2">
              <span className="flex gap-1">
                <span className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </span>
              <span className="italic">Klinischer Assistent gleicht Leitlinien ab...</span>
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
            placeholder="Frag nach Kognitiver Verhaltenstherapie, ACT, DBT, Schematherapie, Formulierungshilfen..."
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            className="w-full text-sm bg-sky-50/10 border border-sky-100 rounded-xl px-4 py-3 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-sky-400 focus:bg-white transition-all shadow-inner resize-none overflow-hidden min-h-[46px] leading-relaxed"
            disabled={loading}
          />
        </div>
        <button
          type="submit"
          className="bg-sky-950 hover:bg-sky-900 text-white rounded-xl px-5 h-[46px] font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 flex-shrink-0"
          disabled={loading || !input.trim()}
        >
          <Send className="w-4 h-4" />
          Senden
        </button>
      </form>
    </div>
  );
}
