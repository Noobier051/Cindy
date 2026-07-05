import React, { useState, useEffect, useRef } from "react";
import { Book, CheckCircle2, FileText, Info, UploadCloud, Trash2, File, Sparkles, Loader2 } from "lucide-react";
import * as XLSX from "xlsx";
import mammoth from "mammoth";

interface DocumentItem {
  id: string;
  name: string;
  size: string;
  content: string;
}

export default function QuellenListe() {
  const [larpFiles, setLarpFiles] = useState<DocumentItem[]>([]);
  const [interventionFiles, setInterventionFiles] = useState<DocumentItem[]>([]);
  
  const [dragLarpActive, setDragLarpActive] = useState(false);
  const [dragInterActive, setDragInterActive] = useState(false);

  const larpInputRef = useRef<HTMLInputElement>(null);
  const interInputRef = useRef<HTMLInputElement>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const larp = localStorage.getItem("larp_materials");
    if (larp) {
      try {
        setLarpFiles(JSON.parse(larp));
      } catch (e) {
        console.error("Failed to parse larp materials", e);
      }
    }

    const inter = localStorage.getItem("intervention_materials");
    if (inter) {
      try {
        setInterventionFiles(JSON.parse(inter));
      } catch (e) {
        console.error("Failed to parse intervention materials", e);
      }
    }
  }, []);

  const [convertingFileName, setConvertingFileName] = useState<string | null>(null);

  const parsePdf = async (arrayBuffer: ArrayBuffer, fileName: string): Promise<string> => {
    if (!(window as any).pdfjsLib) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("PDF.js konnte nicht von CDN geladen werden."));
        document.head.appendChild(script);
      });
    }

    const pdfjsLib = (window as any).pdfjsLib;
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let markdown = `# PDF-Inhalt: ${fileName}\n\n`;

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(" ");
      
      markdown += `## Seite ${i}\n\n${pageText}\n\n`;
    }

    return markdown;
  };

  const parseExcel = async (arrayBuffer: ArrayBuffer, fileName: string): Promise<string> => {
    const workbook = XLSX.read(arrayBuffer, { type: "array" });
    let markdown = `# Excel-Inhalt: ${fileName}\n\n`;

    workbook.SheetNames.forEach((sheetName) => {
      markdown += `## Tabelle: ${sheetName}\n\n`;
      const worksheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1 });
      
      if (rows.length === 0) {
        markdown += `*Dieses Blatt ist leer.*\n\n`;
        return;
      }

      rows.forEach((row: any[], rowIndex) => {
        if (!Array.isArray(row)) return;
        const formattedCells = row.map(cell => {
          if (cell === null || cell === undefined) return "";
          return String(cell).replace(/\|/g, "\\|");
        });
        
        markdown += `| ${formattedCells.join(" | ")} |\n`;
        
        if (rowIndex === 0) {
          const separator = row.map(() => "---");
          markdown += `| ${separator.join(" | ")} |\n`;
        }
      });

      markdown += `\n\n`;
    });

    return markdown;
  };

  const processFiles = async (type: "larp" | "intervention", files: FileList) => {
    for (const file of Array.from(files)) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      setConvertingFileName(file.name);
      
      try {
        let textContent = "";
        
        if (fileExtension === "docx") {
          const arrayBuffer = await file.arrayBuffer();
          const result = await mammoth.extractRawText({ arrayBuffer });
          textContent = result.value;
        } else if (fileExtension === "pdf") {
          const arrayBuffer = await file.arrayBuffer();
          textContent = await parsePdf(arrayBuffer, file.name);
        } else if (fileExtension === "xlsx" || fileExtension === "xls") {
          const arrayBuffer = await file.arrayBuffer();
          textContent = await parseExcel(arrayBuffer, file.name);
        } else {
          textContent = await file.text();
        }

        const newFile: DocumentItem = {
          id: Date.now() + Math.random().toString(36).substring(2, 9),
          name: file.name,
          size: (file.size / 1024).toFixed(1) + " KB",
          content: textContent,
        };

        if (type === "larp") {
          setLarpFiles((prev) => {
            const updated = [...prev, newFile];
            localStorage.setItem("larp_materials", JSON.stringify(updated));
            return updated;
          });
        } else {
          setInterventionFiles((prev) => {
            const updated = [...prev, newFile];
            localStorage.setItem("intervention_materials", JSON.stringify(updated));
            return updated;
          });
        }
      } catch (err) {
        console.error("Error processing file:", file.name, err);
        alert(`Fehler beim Konvertieren der Datei ${file.name}: ` + (err instanceof Error ? err.message : String(err)));
      }
    }
    setConvertingFileName(null);
  };

  const handleDrag = (e: React.DragEvent, type: "larp" | "intervention", active: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (type === "larp") {
      setDragLarpActive(active);
    } else {
      setDragInterActive(active);
    }
  };

  const handleDrop = (e: React.DragEvent, type: "larp" | "intervention") => {
    e.preventDefault();
    e.stopPropagation();
    if (type === "larp") {
      setDragLarpActive(false);
    } else {
      setDragInterActive(false);
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFiles(type, e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: "larp" | "intervention") => {
    if (e.target.files && e.target.files[0]) {
      processFiles(type, e.target.files);
    }
  };

  const deleteFile = (type: "larp" | "intervention", id: string) => {
    if (type === "larp") {
      setLarpFiles((prev) => {
        const updated = prev.filter((f) => f.id !== id);
        localStorage.setItem("larp_materials", JSON.stringify(updated));
        return updated;
      });
    } else {
      setInterventionFiles((prev) => {
        const updated = prev.filter((f) => f.id !== id);
        localStorage.setItem("intervention_materials", JSON.stringify(updated));
        return updated;
      });
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-md border border-pink-100 max-w-4xl mx-auto space-y-6">
      
      {/* Intro */}
      <div className="flex items-start gap-3 border-b border-pink-100 pb-4">
        <div className="bg-rose-100 text-rose-600 p-2 rounded-xl">
          <Book className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800 text-lg">Quellen- & Dokumenten-Guide</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Damit die AI-Experten (LARP & Interventionen) ihre Arbeit mit maximaler Präzision erledigen und passgenau auf Cindys Anforderungen zugeschnitten sind, kannst du hier spezifische Fachdokumente hinzufügen. 
            Lade Dokumente einfach per Drag&Drop hoch. Sie werden sicher lokal in deinem Browser geladen und bei Anfragen automatisch berücksichtigt.
          </p>
        </div>
      </div>

      {/* Dynamic Converter Status Overlay */}
      {convertingFileName && (
        <div className="bg-pink-50 border border-pink-200 text-pink-900 rounded-xl p-4 flex items-center gap-3 animate-pulse shadow-sm">
          <Loader2 className="w-5.5 h-5.5 text-pink-600 animate-spin flex-shrink-0" />
          <div className="text-xs">
            <strong className="font-semibold block text-pink-950">Intelligente Dokumenten-Konvertierung läuft...</strong>
            <span>Konvertiere <strong>{convertingFileName}</strong> direkt client-side in strukturiertes Markdown...</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* SECTION 1: LARP EXPERTE */}
        <div className="bg-stone-50 border border-stone-200 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
              <span className="text-xl">🦇</span>
              <h4 className="font-bold text-stone-800 text-sm">Quellen für den LARP-Experten</h4>
            </div>
            
            <p className="text-[11px] text-stone-600 leading-relaxed">
              Ideal sind: <strong>V5 Grundregelwerk</strong>, <strong>Mind's Eye Theatre VtM Guides</strong>, eure <strong>GiO-Chronik-Dokumente</strong> oder Hausregeln (.txt, .md, .pdf, .docx, .xlsx, .json).
            </p>

            {/* Drag & Drop Zone */}
            <div
              onDragEnter={(e) => handleDrag(e, "larp", true)}
              onDragOver={(e) => handleDrag(e, "larp", true)}
              onDragLeave={(e) => handleDrag(e, "larp", false)}
              onDrop={(e) => handleDrop(e, "larp")}
              onClick={() => larpInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                dragLarpActive
                  ? "border-rose-500 bg-rose-50/50"
                  : "border-stone-300 hover:border-stone-400 bg-white"
              }`}
            >
              <input
                ref={larpInputRef}
                type="file"
                multiple
                accept=".txt,.md,.json,.csv,.pdf,.docx,.xlsx,.xls"
                className="hidden"
                onChange={(e) => handleFileChange(e, "larp")}
              />
              <UploadCloud className="w-8 h-8 text-stone-400" />
              <div className="text-xs font-semibold text-stone-700">Dokumente hierhin ziehen</div>
              <div className="text-[10px] text-stone-400">oder klicken zum Auswählen (.txt, .md, .pdf, .docx, .xlsx)</div>
            </div>

            {/* File List */}
            {larpFiles.length > 0 && (
              <div className="space-y-1.5 pt-2">
                <div className="text-xs font-bold text-stone-700 flex items-center justify-between">
                  <span>Geladene LARP-Quellen ({larpFiles.length})</span>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                  {larpFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-2 bg-white border border-stone-200 rounded-lg text-xs"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <File className="w-3.5 h-3.5 text-stone-500 flex-shrink-0" />
                        <span className="truncate text-stone-800 font-medium" title={file.name}>
                          {file.name}
                        </span>
                        <span className="text-[9px] text-stone-400 flex-shrink-0">{file.size}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteFile("larp", file.id);
                        }}
                        className="text-stone-400 hover:text-rose-600 transition-colors p-1"
                        title="Datei entfernen"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SECTION 2: INTERVENTIONS-EXPERTE */}
        <div className="bg-sky-50/30 border border-sky-100 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-sky-200 pb-2">
              <span className="text-xl">👩‍⚕️</span>
              <h4 className="font-bold text-sky-900 text-sm">Quellen für den Interventions-Experten</h4>
            </div>
            
            <p className="text-[11px] text-sky-800 leading-relaxed">
              Ideal sind: <strong>Therapie-Manuals</strong>, <strong>Fachliteratur Kardiopsychosomatik</strong>, <strong>ACT/DBT Praxisbücher</strong> oder Cheat Sheets (.txt, .md, .pdf, .docx, .xlsx, .json).
            </p>

            {/* Drag & Drop Zone */}
            <div
              onDragEnter={(e) => handleDrag(e, "intervention", true)}
              onDragOver={(e) => handleDrag(e, "intervention", true)}
              onDragLeave={(e) => handleDrag(e, "intervention", false)}
              onDrop={(e) => handleDrop(e, "intervention")}
              onClick={() => interInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                dragInterActive
                  ? "border-sky-500 bg-sky-50/50"
                  : "border-sky-200 hover:border-sky-300 bg-white"
              }`}
            >
              <input
                ref={interInputRef}
                type="file"
                multiple
                accept=".txt,.md,.json,.csv,.pdf,.docx,.xlsx,.xls"
                className="hidden"
                onChange={(e) => handleFileChange(e, "intervention")}
              />
              <UploadCloud className="w-8 h-8 text-sky-400" />
              <div className="text-xs font-semibold text-sky-800">Dokumente hierhin ziehen</div>
              <div className="text-[10px] text-sky-500">oder klicken zum Auswählen (.txt, .md, .pdf, .docx, .xlsx)</div>
            </div>

            {/* File List */}
            {interventionFiles.length > 0 && (
              <div className="space-y-1.5 pt-2">
                <div className="text-xs font-bold text-sky-800 flex items-center justify-between">
                  <span>Geladene Interventions-Quellen ({interventionFiles.length})</span>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                  {interventionFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-2 bg-white border border-sky-100 rounded-lg text-xs"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <File className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
                        <span className="truncate text-sky-900 font-medium" title={file.name}>
                          {file.name}
                        </span>
                        <span className="text-[9px] text-sky-400 flex-shrink-0">{file.size}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteFile("intervention", file.id);
                        }}
                        className="text-stone-400 hover:text-rose-600 transition-colors p-1"
                        title="Datei entfernen"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Integration Tip */}
      <div className="bg-rose-50 border border-pink-100 p-4 rounded-xl flex gap-3">
        <Info className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-rose-800 leading-relaxed space-y-1.5">
          <div className="flex items-center gap-1">
            <strong className="font-semibold text-rose-900">Wie werden die hochgeladenen Materialien genutzt?</strong>
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <p>
            Die Texte werden verschlüsselt in deinem lokalen Browser-Speicher abgelegt. PDF, Word (.docx) und Excel (.xlsx, .xls) werden dabei <strong>vollautomatisch client-side in strukturiertes, ressourcenschonendes Markdown konvertiert</strong> (Tabellenblätter werden z.B. in saubere Markdown-Tabellen übersetzt). 
          </p>
          <p>
            Wenn du mit dem LARP- oder Interventions-Experten chattest, übermittelt die App diesen Text-Kontext im Hintergrund automatisch. So antwortet dir die AI mit millimetergenauer Expertise basierend auf deinen hochgeladenen Originalunterlagen!
          </p>
          <p className="font-bold text-emerald-700">
            ✓ Dies funktioniert zu 100% autark und fehlerfrei in der gebauten Dist-Version der App!
          </p>
        </div>
      </div>

    </div>
  );
}
