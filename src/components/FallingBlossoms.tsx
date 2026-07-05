import { useEffect, useState } from "react";
import { motion } from "motion/react";

interface Petal {
  id: number;
  x: number; // initial horizontal position (%)
  delay: number; // animation delay (s)
  duration: number; // animation duration (s)
  size: number; // size in px
  rotation: number; // rotation angle (deg)
}

export default function FallingBlossoms() {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    // Generate 45 cherry blossom petals
    const newPetals = Array.from({ length: 45 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100, // 0 to 100%
      delay: Math.random() * 12,
      duration: 8 + Math.random() * 12, // 8s to 20s
      size: 8 + Math.random() * 16, // 8px to 24px
      rotation: Math.random() * 360,
    }));
    setPetals(newPetals);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 w-full h-full">
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{
            y: -50,
            x: `${petal.x}%`,
            rotate: petal.rotation,
            opacity: 0,
          }}
          animate={{
            y: "105vh",
            x: [`${petal.x}%`, `${petal.x + (Math.sin(petal.id) * 10)}%`, `${petal.x - (Math.cos(petal.id) * 8)}%`, `${petal.x + (Math.sin(petal.id * 1.5) * 5)}%`],
            rotate: petal.rotation + 360,
            opacity: [0, 0.8, 0.8, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute"
          style={{
            width: petal.size,
            height: petal.size,
          }}
        >
          {/* Elegant hand-drawn-like cherry blossom petal */}
          <svg
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full drop-shadow-sm"
          >
            <path
              d="M50 15C50 15 75 35 75 55C75 75 50 85 50 85C50 85 25 75 25 55C25 35 50 15 50 15Z"
              fill="url(#cherryGradient)"
            />
            <path
              d="M50 15C52 30 65 45 70 55"
              stroke="#FFF"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.3"
            />
            <defs>
              <linearGradient id="cherryGradient" x1="50" y1="15" x2="50" y2="85" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF0F5" />
                <stop offset="50%" stopColor="#FFB7C5" />
                <stop offset="100%" stopColor="#FF8DA1" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
