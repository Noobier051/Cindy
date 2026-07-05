import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Flame, Heart, Sparkles, Moon } from "lucide-react";

interface Particle {
  id: number;
  x: number;
  y: number;
  scale: number;
  delay: number;
}

const LOVE_MESSAGES = [
  "Ich mag dich als Bitch auch sehr. 🥰 ",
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

export default function Lagerfeuer() {
  const [roastLevel, setRoastLevel] = useState<number>(0); // 0: raw, 1: warm, 2: golden, 3: crispy brown, 4: burnt
  const [isRoasting, setIsRoasting] = useState<boolean>(false);
  const [embers, setEmbers] = useState<Particle[]>([]);
  const [currentLoveMessage, setCurrentLoveMessage] = useState<string>("");

  useEffect(() => {
    const randomMsg = LOVE_MESSAGES[Math.floor(Math.random() * LOVE_MESSAGES.length)];
    setCurrentLoveMessage(randomMsg);
  }, []);

  // Generate fire embers
  useEffect(() => {
    const newEmbers = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      x: 35 + Math.random() * 30, // center clustered
      y: 60 + Math.random() * 10,
      scale: 0.5 + Math.random() * 1,
      delay: Math.random() * 3,
    }));
    setEmbers(newEmbers);
  }, []);

  // Roasting progress loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRoasting && roastLevel < 4) {
      timer = setTimeout(() => {
        setRoastLevel((prev) => prev + 1);
      }, 3500); // changes roast level every 3.5 seconds
    } else {
      setIsRoasting(false);
    }
    return () => clearTimeout(timer);
  }, [isRoasting, roastLevel]);

  const getRoastStatus = () => {
    switch (roastLevel) {
      case 0:
        return {
          title: "Kalt & Weiß",
          desc: "Ein unberührter, frischer Marshmallow. Bereit, gewärmt zu werden.",
          color: "bg-white border-stone-200",
          shadow: "shadow-sm",
        };
      case 1:
        return {
          title: "Leicht Erwärmt",
          desc: "Ganz sanft angetaut. Der Kern beginnt weich zu werden.",
          color: "bg-amber-50 border-amber-100",
          shadow: "shadow-[0_0_10px_rgba(254,243,199,0.8)]",
        };
      case 2:
        return {
          title: "Goldgelb",
          desc: "Herrlich karamellisiert, warm und unglaublich klebrig-süß! Genau so, wie ein perfekter Moment sein soll.",
          color: "bg-amber-200 border-amber-300",
          shadow: "shadow-[0_0_20px_rgba(251,191,36,0.9)]",
        };
      case 3:
        return {
          title: "Knusprig Dunkelbraun",
          desc: "Eine würzige, rauchige Kruste mit flüssigem, süßem Kern. Abenteuerlich!",
          color: "bg-amber-800 border-amber-900",
          shadow: "shadow-[0_0_25px_rgba(180,83,9,0.9)]",
        };
      case 4:
      default:
        return {
          title: "Marshmallow-Feuer",
          desc: "Huch, kurz nicht aufgepasst und er steht in Flammen! Naja, manchmal muss man einfach mal was anzünden!",
          color: "bg-stone-800 border-stone-900",
          shadow: "shadow-[0_0_30px_rgba(239,68,68,1)]",
        };
    }
  };

  const status = getRoastStatus();

  return (
    <div className="bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-xl border border-indigo-900/40 max-w-2xl mx-auto relative overflow-hidden">
      {/* Decorative Moon */}
      <div className="absolute top-4 right-4 text-indigo-200/20 pointer-events-none">
        <Moon className="w-12 h-12 fill-indigo-200/10" />
      </div>

      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏕️</span>
          <div>
            <h3 className="font-semibold text-rose-200 text-lg">Lagerfeuer</h3>
            <p className="text-xs text-indigo-300">Ich warte hier mit Marshmallows auf dich!</p>
          </div>
        </div>
      </div>

      {/* Interactive Campfire Stage */}
      <div className="relative h-64 bg-slate-950/40 rounded-xl overflow-hidden border border-indigo-950 flex flex-col items-center justify-end pb-8">
        
        {/* Background stars */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/20 via-transparent to-transparent pointer-events-none" />

        {/* Floating Ember Particles */}
        {embers.map((ember) => (
          <motion.div
            key={ember.id}
            initial={{
              x: `${ember.x}%`,
              y: 200,
              opacity: 0,
              scale: ember.scale,
            }}
            animate={{
              y: [200, 50, -20],
              opacity: [0, 0.8, 0.4, 0],
              x: [
                `${ember.x}%`,
                `${ember.x + (Math.sin(ember.id) * 8)}%`,
                `${ember.x - (Math.cos(ember.id) * 6)}%`,
              ],
            }}
            transition={{
              duration: 4 + Math.random() * 3,
              delay: ember.delay,
              repeat: Infinity,
              ease: "easeOut",
            }}
            className="absolute w-2 h-2 bg-amber-500 rounded-full blur-xs pointer-events-none"
          />
        ))}

        {/* Campfire Graphics */}
        <div className="relative flex flex-col items-center select-none pb-4">
          {/* Flame SVG */}
          <div className="relative w-24 h-24 flex items-end justify-center">
            {/* Soft background glow */}
            <div className="absolute w-24 h-24 bg-orange-600/30 rounded-full blur-xl animate-pulse" />
            
            {/* Outer flame */}
            <motion.div
              animate={{ scale: [1, 1.1, 0.95, 1.05, 1], y: [0, -4, 2, -2, 0] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="absolute text-orange-600"
            >
              <Flame className="w-20 h-20 fill-orange-500/80" />
            </motion.div>

            {/* Inner warm flame */}
            <motion.div
              animate={{ scale: [1, 1.15, 0.9, 1.1, 1], y: [0, -2, 1, -1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
              className="absolute text-yellow-500 pb-1"
            >
              <Flame className="w-14 h-14 fill-yellow-400" />
            </motion.div>

            {/* Bright core flame */}
            <motion.div
              animate={{ scale: [0.95, 1.08, 0.93, 1.04, 0.95] }}
              transition={{ duration: 0.5, repeat: Infinity, delay: 0.4 }}
              className="absolute text-white pb-2"
            >
              <Flame className="w-8 h-8 fill-white" />
            </motion.div>
          </div>

          {/* Wooden logs */}
          <div className="relative -mt-3 z-10">
            <svg viewBox="0 0 100 20" className="w-28 h-6">
              {/* Log 1 */}
              <rect x="20" y="5" width="55" height="10" rx="3" fill="#5c4033" transform="rotate(-10 47 10)" />
              {/* Log 2 */}
              <rect x="25" y="6" width="55" height="10" rx="3" fill="#4a3319" transform="rotate(10 52 11)" />
            </svg>
          </div>
        </div>

        {/* Dynamic Stick & Marshmallow physically holding into fire animation */}
        {/* We animate the origin and rotation of the stick. When NOT roasting, the stick is held further right & back. When roasting, it moves over the fire! */}
        <motion.div
          animate={
            isRoasting
              ? { x: "-50%", y: 20, rotate: -4 }  // Positioned directly inside/above the flame
              : { x: "10%", y: 45, rotate: 15 }   // Pulled back and resting outside the fire zone
          }
          transition={{ type: "spring", stiffness: 50, damping: 15 }}
          className="absolute left-1/2 bottom-12 flex flex-col items-center pointer-events-none origin-bottom z-20"
          style={{ height: "180px", width: "40px" }}
        >
          {/* Marshmallow Stick */}
          <div className="relative h-full w-1 flex justify-center">
            {/* Wooden Stick */}
            <div 
              className={`absolute top-0 bottom-0 w-1.5 rounded-full shadow-md transition-colors duration-1000 ${
                roastLevel === 4 
                  ? "bg-gradient-to-b from-stone-950 via-stone-900 to-amber-900 shadow-[inset_0_0_4px_rgba(239,68,68,0.5)]" 
                  : "bg-amber-800/80"
              }`} 
            />

            {/* Climbing flames along the stick if burnt */}
            {roastLevel === 4 && (
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-4 h-24 pointer-events-none">
                {/* Flame 1 (high) */}
                <motion.div
                  animate={{ scale: [1, 1.2, 0.9, 1.1, 1], y: [-2, 2, -1, 1, -2] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="absolute -top-1 left-1/2 -translate-x-1/2 text-orange-500"
                >
                  <Flame className="w-4 h-4 fill-orange-500" />
                </motion.div>
                {/* Flame 2 (mid) */}
                <motion.div
                  animate={{ scale: [1, 1.1, 0.85, 1.15, 1], y: [-1, 1, -2, 0, -1] }}
                  transition={{ duration: 0.7, repeat: Infinity, delay: 0.1 }}
                  className="absolute top-4 left-1/2 -translate-x-1/2 text-orange-600"
                >
                  <Flame className="w-3.5 h-3.5 fill-orange-500" />
                </motion.div>
                {/* Flame 3 (low) */}
                <motion.div
                  animate={{ scale: [1, 1.25, 0.8, 1.1, 1], y: [0, -1, 1, -2, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.25 }}
                  className="absolute top-9 left-1/2 -translate-x-1/2 text-yellow-500"
                >
                  <Flame className="w-3 h-3 fill-yellow-400" />
                </motion.div>
                {/* Flame 4 (lowest) */}
                <motion.div
                  animate={{ scale: [1, 1.15, 0.9, 1.2, 1], y: [1, -2, 0, -1, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                  className="absolute top-15 left-1/2 -translate-x-1/2 text-rose-500"
                >
                  <Flame className="w-2.5 h-2.5 fill-rose-500" />
                </motion.div>
              </div>
            )}
            
            {/* The Marshmallow on top of the stick */}
            <motion.div
              animate={isRoasting ? { y: [0, -1.5, 1.5, -0.7, 0], scale: [1, 1.04, 0.96, 1.02, 1] } : {}}
              transition={{ duration: 0.5, repeat: Infinity }}
              className={`absolute -top-7 w-8 h-9 rounded-lg border-2 flex items-center justify-center transition-all duration-700 ${status.color} ${status.shadow}`}
            >
              {/* Internal grill marks or skewer hole */}
              <div className="w-1.5 h-1.5 bg-stone-900/10 rounded-full border border-stone-400/30 border-dashed" />
              
              {/* Little flame overlay if burnt */}
              {roastLevel === 4 && (
                <motion.div
                  animate={{ scale: [1, 1.3, 0.9, 1.2, 1], y: -5 }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                  className="absolute -top-4 text-orange-500"
                >
                  <Flame className="w-5 h-5 fill-orange-400" />
                </motion.div>
              )}
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Controls & Roasting Feedback */}
      <div className="mt-5 p-4 bg-slate-950/60 rounded-xl border border-indigo-950 text-center">
        <h4 className="font-bold text-sm text-amber-200 uppercase tracking-wide mb-1">
          {status.title}
        </h4>
        <p className="text-xs text-indigo-200 min-h-8 mb-4 leading-relaxed">
          {status.desc}
        </p>

        <div className="flex justify-center gap-3">
          {roastLevel < 4 ? (
            <button
              onClick={() => setIsRoasting(!isRoasting)}
              className={`text-xs px-4 py-2.5 rounded-full font-semibold transition-all shadow-sm ${
                isRoasting
                  ? "bg-yellow-500 hover:bg-yellow-600 text-slate-900 animate-pulse"
                  : "bg-orange-500 hover:bg-orange-600 text-white"
              }`}
            >
              {isRoasting ? "Dich ans Feuer kuscheln (Röstet...)" : "Marshmallow ans Feuer halten 🪵"}
            </button>
          ) : null}

          <button
            onClick={() => {
              setRoastLevel(0);
              setIsRoasting(false);
            }}
            className="bg-indigo-950 hover:bg-indigo-900 text-indigo-300 text-xs px-4 py-2.5 rounded-full font-medium transition-all border border-indigo-800"
          >
            Neuer Spieß
          </button>
        </div>
      </div>

      {/* The Loving Marshmallow Letter */}
      <div className="mt-6 bg-rose-50/5 backdrop-blur-xs border border-rose-300/20 p-5 rounded-xl">
        <div className="flex items-center gap-2 mb-3">
          <Heart className="w-5 h-5 text-rose-400 fill-rose-400/30" />
          <h4 className="font-semibold text-rose-200 text-sm">Liebesbotschaft am Lagerfeuer</h4>
        </div>
        <p className="text-xs md:text-sm text-rose-100 leading-relaxed italic whitespace-pre-wrap">
          "{currentLoveMessage}"
        </p>
        <div className="flex justify-between items-center mt-4 border-t border-rose-300/10 pt-3">
          <button
            onClick={() => {
              const randomMsg = LOVE_MESSAGES[Math.floor(Math.random() * LOVE_MESSAGES.length)];
              setCurrentLoveMessage(randomMsg);
            }}
            className="text-[10px] text-rose-300 hover:text-white transition-all bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 rounded-lg border border-rose-400/20 flex items-center gap-1 font-semibold"
          >
            <span>Nächste Botschaft</span>
            <Sparkles className="w-3 h-3 text-rose-300" />
          </button>
          <span className="text-xs text-rose-300 font-semibold">— Dein Lieblingsmensch</span>
        </div>
      </div>
    </div>
  );
}
