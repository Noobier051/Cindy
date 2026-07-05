import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquareCode, Copy, Check, Heart, ShieldAlert, Sparkles } from "lucide-react";

export default function Abschiedsbrief() {
  const [copied, setCopied] = useState(false);

  const letterText = `Hey Leute,
Ich hab gemerkt, dass ich zu dumm bin SL zu sein.
Deshalb mach ich das nicht mehr, weil ich kann auch keine Politik und so.
Aber Eike kann das, also habt ihr da jemanden, der das gut machen wird. Ich vertraue darauf, dass er meine Interessen super vertreten wird.
Bis dann.
Achja ich höre ganz mit Vmapkre auf. Bye.
Und fickt euch!`;

  const handleCopy = () => {
    navigator.clipboard.writeText(letterText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl p-6 shadow-md border border-pink-100 max-w-2xl mx-auto">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">😈</span>
        <div>
          <h3 className="font-semibold text-gray-800 text-lg">Der Notfall-Abschiedsbrief</h3>
          <p className="text-xs text-gray-500">
            Wenn du mal wieder alles am SL-Dasein doof findest und am liebsten sofort weglaufen willst.
          </p>
        </div>
      </div>

      {/* Letter Box */}
      <div className="relative bg-stone-900 text-stone-200 p-5 rounded-xl font-mono text-xs leading-relaxed border border-stone-800 shadow-inner select-all">
        <div className="absolute top-3 right-3 select-none">
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1.5 rounded-lg transition-all ${
              copied
                ? "bg-green-600 text-white"
                : "bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3 h-3" />
                Kopiert!
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Discord Kopie
              </>
            )}
          </button>
        </div>

        <pre className="whitespace-pre-wrap pr-16 font-mono text-stone-200 leading-relaxed pt-2">
          {letterText}
        </pre>
      </div>

      <div className="mt-5 text-center">
        <p className="text-[11px] text-gray-400 italic">
          💡 Am besten kopieren und direkt im Discord-SL-Kanal posten... oder einfach laut vorlesen!
        </p>
      </div>

      {/* Loving Affirmation */}
      <div className="mt-6 bg-rose-50 border border-rose-100 p-4 rounded-xl relative overflow-hidden text-center">
        <div className="absolute -right-3 -bottom-3 text-rose-200/40 pointer-events-none">
          <Sparkles className="w-16 h-16" />
        </div>
        <p className="font-bold text-rose-600 text-sm md:text-base leading-relaxed py-1 flex items-center justify-center gap-2">
          <Heart className="w-5 h-5 text-rose-500 fill-rose-500 animate-pulse" />
          <span>Du bist für immer meine Lieblings-SL!❤️</span>
        </p>
      </div>
    </div>
  );
}
