"use client";

import { useState } from "react";
import { Orb } from "@/components/ui/orb";
import { WavyBackground } from "@/components/ui/wavy-background";
import { usePageTransition } from "@/lib/page-transition";

const agents = [
  {
    id: "pulse",
    name: "Auralis · Pulse",
    description: "The emotional core of Auralis. Deeply understands human affect through tone, cadence, and context for emotionally aligned responses.",
    href: "/hume-agent",
    colors: ["#2563eb", "#2dd4bf"] as [string, string],
  },
  {
    id: "forge",
    name: "Auralis · Forge",
    description: "Built for precision and control. Highly customizable, professional-grade voices optimized for enterprise reliability.",
    href: "/eleven-labs-agent",
    colors: ["#9333ea", "#f472b6"] as [string, string],
  },
  {
    id: "muse",
    name: "Auralis · Muse",
    description: "The expressive engine of Auralis. Rich, dynamic speech with warmth, creativity, and personality for immersive experiences.",
    href: "/sesame-agent",
    colors: ["#f97316", "#fbbf24"] as [string, string],
  },
];

export default function Home() {
  const [hoveredAgent, setHoveredAgent] = useState<string | null>(null);
  const { startTransition } = usePageTransition();

  const handleAgentClick = (e: React.MouseEvent, agent: typeof agents[0]) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    // Use black color for the transition
    startTransition(agent.href, { x, y }, "#000000");
  };

  return (
    <WavyBackground
      className="max-w-6xl mx-auto"
      containerClassName="h-screen pt-14"
      colors={["#2563eb", "#9333ea", "#2dd4bf", "#f472b6", "#22d3ee"]}
      waveOpacity={0.3}
      blur={15}
      speed="slow"
    >
      <div className="flex flex-col items-center justify-center text-white px-4">
        {/* Centered Title */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight mb-2 sm:mb-3">Auralis</h1>
          <p className="text-zinc-300 text-sm sm:text-base md:text-lg px-4">
            Somatic Voice Intelligence — Tap an agent to connect.
          </p>
        </div>

        {/* Orbs Container */}
        <div className="flex items-center justify-center gap-8 sm:gap-16 md:gap-24">
          {agents.map((agent) => {
            const isHovered = hoveredAgent === agent.id;

            return (
              <div
                key={agent.id}
                className="relative flex flex-col items-center"
                onMouseEnter={() => setHoveredAgent(agent.id)}
                onMouseLeave={() => setHoveredAgent(null)}
              >
                {/* Hover Info Card - hidden on mobile, shown on hover for desktop */}
                <div
                  className={`hidden sm:block absolute -top-4 left-1/2 -translate-x-1/2 -translate-y-full w-56 md:w-64 p-3 md:p-4 rounded-2xl border border-zinc-700 bg-zinc-900/90 backdrop-blur-sm shadow-xl transition-all duration-300 pointer-events-none ${isHovered
                    ? "opacity-100 translate-y-[-100%] scale-100"
                    : "opacity-0 translate-y-[-80%] scale-95"
                    }`}
                >
                  <h3 className="font-semibold text-lg mb-1 text-white">{agent.name}</h3>
                  <p className="text-sm text-zinc-400">
                    {agent.description}
                  </p>
                  <div className="mt-3 flex items-center text-sm font-medium" style={{ color: agent.colors[0] }}>
                    Click to connect
                    <svg
                      className="ml-2 h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </div>
                  {/* Arrow pointing down */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full">
                    <div className="w-3 h-3 bg-zinc-900/90 border-r border-b border-zinc-700 rotate-45 -translate-y-1.5"></div>
                  </div>
                </div>

                {/* Orb with glow effect - now uses click handler instead of Link */}
                <button
                  onClick={(e) => handleAgentClick(e, agent)}
                  className="block group cursor-pointer"
                >
                  <div className="relative">
                    {/* Glow effect on hover */}
                    <div
                      className={`absolute inset-0 rounded-full blur-2xl transition-all duration-500 ${isHovered ? "opacity-60 scale-110" : "opacity-30 scale-90"
                        }`}
                      style={{
                        background: `linear-gradient(135deg, ${agent.colors[0]}, ${agent.colors[1]})`,
                      }}
                    />

                    {/* Orb container */}
                    <div
                      className={`relative h-28 w-28 sm:h-40 sm:w-40 md:h-52 md:w-52 overflow-hidden rounded-full shadow-xl transition-all duration-300 ${isHovered ? "scale-105" : "scale-100"
                        }`}
                    >
                      <div className="absolute inset-1 rounded-full bg-zinc-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.5)]">
                        <div className="h-full w-full overflow-hidden rounded-full bg-zinc-900 shadow-[inset_0_0_12px_rgba(0,0,0,0.3)]">
                          <Orb
                            colors={agent.colors}
                            seed={agent.id === "pulse" ? 1000 : 2000}
                            agentState={isHovered ? "listening" : null}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </button>

                {/* Agent name below orb */}
                <p
                  className={`mt-3 sm:mt-4 text-xs sm:text-sm font-medium transition-colors duration-300 ${isHovered ? "text-white" : "text-zinc-400"
                    }`}
                >
                  {agent.name}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </WavyBackground>
  );
}

