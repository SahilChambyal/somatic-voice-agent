"use client";

import { useState } from "react";
import Link from "next/link";
import { Orb } from "@/components/ui/orb";

const agents = [
  {
    id: "hume",
    name: "Hume EVI",
    description: "Empathetic Voice Interface with emotional intelligence. Understands your emotions and responds with empathy.",
    href: "/hume-agent",
    colors: ["#2563eb", "#2dd4bf"] as [string, string],
  },
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    description: "High-quality voice synthesis agent. Natural conversations with state-of-the-art voice technology.",
    href: "/eleven-labs-agent",
    colors: ["#9333ea", "#f472b6"] as [string, string],
  },
];

export default function Home() {
  const [hoveredAgent, setHoveredAgent] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-50">
      {/* Centered Title */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Somatic Voice Agents</h1>
        <p className="text-zinc-500 dark:text-zinc-400">
          Hover over an agent to learn more. Click to start a conversation.
        </p>
      </div>

      {/* Orbs Container */}
      <div className="flex items-center justify-center gap-16 md:gap-24">
        {agents.map((agent) => {
          const isHovered = hoveredAgent === agent.id;

          return (
            <div
              key={agent.id}
              className="relative flex flex-col items-center"
              onMouseEnter={() => setHoveredAgent(agent.id)}
              onMouseLeave={() => setHoveredAgent(null)}
            >
              {/* Hover Info Card */}
              <div
                className={`absolute -top-4 left-1/2 -translate-x-1/2 -translate-y-full w-64 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl transition-all duration-300 pointer-events-none ${isHovered
                    ? "opacity-100 translate-y-[-100%] scale-100"
                    : "opacity-0 translate-y-[-80%] scale-95"
                  }`}
              >
                <h3 className="font-semibold text-lg mb-1">{agent.name}</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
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
                  <div className="w-3 h-3 bg-white dark:bg-zinc-900 border-r border-b border-zinc-200 dark:border-zinc-800 rotate-45 -translate-y-1.5"></div>
                </div>
              </div>

              {/* Orb with glow effect */}
              <Link href={agent.href} className="block group">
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
                    className={`relative h-40 w-40 md:h-52 md:w-52 overflow-hidden rounded-full shadow-xl transition-all duration-300 ${isHovered ? "scale-105" : "scale-100"
                      }`}
                  >
                    <div className="absolute inset-1 rounded-full bg-zinc-100 dark:bg-zinc-800 shadow-[inset_0_2px_8px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_2px_8px_rgba(0,0,0,0.5)]">
                      <div className="h-full w-full overflow-hidden rounded-full bg-white dark:bg-zinc-900 shadow-[inset_0_0_12px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_12px_rgba(0,0,0,0.3)]">
                        <Orb
                          colors={agent.colors}
                          seed={agent.id === "hume" ? 1000 : 2000}
                          agentState={isHovered ? "listening" : null}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>

              {/* Agent name below orb */}
              <p
                className={`mt-4 text-sm font-medium transition-colors duration-300 ${isHovered ? "text-zinc-900 dark:text-zinc-50" : "text-zinc-500 dark:text-zinc-400"
                  }`}
              >
                {agent.name}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
