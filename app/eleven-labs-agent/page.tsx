"use client";

import { useState, useCallback } from "react";
import { useConversation } from "@elevenlabs/react";
import { Orb } from "@/components/ui/orb";
import { Button } from "@/components/ui/button";

export default function ElevenLabsAgentPage() {
    const [inputValue, setInputValue] = useState("");
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const conversation = useConversation({
        onConnect: () => {
            console.log("Connected to ElevenLabs agent");
            setIsConnecting(false);
            setError(null);
        },
        onDisconnect: () => {
            console.log("Disconnected from ElevenLabs agent");
        },
        onError: (error) => {
            console.error("ElevenLabs error:", error);
            setError("Connection error occurred");
            setIsConnecting(false);
        },
        onModeChange: (mode) => {
            console.log("Mode changed:", mode);
        },
    });

    const isCallActive = conversation.status === "connected";
    const isSpeaking = conversation.isSpeaking;

    const getAgentState = () => {
        if (!isCallActive) return null;
        if (isSpeaking) return "talking" as const;
        return "listening" as const;
    };

    const handleStartCall = useCallback(async () => {
        setIsConnecting(true);
        setError(null);

        try {
            // Request microphone access first
            await navigator.mediaDevices.getUserMedia({ audio: true });

            // Fetch signed URL from our API route
            const response = await fetch("/api/eleven-labs/signed-url");
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to get signed URL");
            }

            const { signedUrl } = data;

            // Start the conversation session
            await conversation.startSession({
                signedUrl,
            });
        } catch (err) {
            console.error("Failed to start call:", err);
            setError(err instanceof Error ? err.message : "Failed to connect");
            setIsConnecting(false);
        }
    }, [conversation]);

    const handleEndCall = useCallback(async () => {
        await conversation.endSession();
    }, [conversation]);

    const handleSend = useCallback(() => {
        if (inputValue.trim() && isCallActive) {
            conversation.sendUserMessage(inputValue);
            setInputValue("");
        }
    }, [inputValue, isCallActive, conversation]);

    return (
        <div className="h-screen pt-14 flex flex-col items-center justify-center bg-black text-white overflow-hidden">
            {error && (
                <div className="absolute top-20 left-4 z-40 bg-red-900/30 text-red-400 px-4 py-2 rounded-lg text-sm border border-red-800">
                    {error}
                </div>
            )}

            {isCallActive ? (
                <div className="flex w-full flex-col items-center justify-between pt-4 sm:pt-8 pb-4 px-4" style={{ height: 'calc(100dvh - 3.5rem)', paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
                    {/* Orb container - takes remaining space but can shrink */}
                    <div className="flex-1 flex items-center justify-center w-full relative min-h-0">
                        <div className="relative h-[180px] w-[180px] sm:h-[280px] sm:w-[280px] md:h-[350px] md:w-[350px] flex items-center justify-center">
                            <Orb
                                colors={["#9333ea", "#f472b6"]}
                                agentState={getAgentState()}
                            />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="bg-zinc-900/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium shadow-sm border border-zinc-700">
                                    {isSpeaking ? "Agent speaking..." : "Talk to interrupt"}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Controls container - never shrinks, always visible */}
                    <div className="w-full max-w-2xl flex flex-col gap-3 flex-shrink-0">
                        <p className="text-center text-sm text-zinc-400">ElevenLabs Conversational AI</p>
                        <div className="bg-zinc-900 rounded-3xl border border-zinc-700 p-3 sm:p-4 shadow-sm">
                            <input
                                type="text"
                                placeholder="Send a message..."
                                className="w-full bg-transparent border-none outline-none text-base sm:text-lg placeholder:text-zinc-400 mb-4 sm:mb-6 px-2"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        handleSend();
                                    }
                                }}
                            />
                            <div className="flex items-center justify-between">
                                <button
                                    onClick={handleEndCall}
                                    className="flex items-center gap-2 text-red-500 hover:text-red-600 transition-colors px-2 font-medium text-sm sm:text-base"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" />
                                        <line x1="22" y1="2" x2="2" y2="22" />
                                    </svg>
                                    End call
                                </button>
                                <Button
                                    onClick={handleSend}
                                    className="rounded-full px-4 bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 shadow-none border-none text-sm sm:text-base"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                                        <path d="M2 10v3" /><path d="M6 6v11" /><path d="M10 3v18" /><path d="M14 8v7" /><path d="M18 5v13" /><path d="M22 10v4" />
                                    </svg>
                                    Send
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center gap-6 sm:gap-8 px-4">
                    <div className="relative flex h-48 w-48 sm:h-64 sm:w-64 items-center justify-center">
                        {/* Abstract visualizer background - Different colors for ElevenLabs */}
                        <div className={`absolute inset-0 rounded-full bg-gradient-to-tr from-purple-400 to-pink-300 opacity-80 blur-2xl transition-all duration-1000 ${isConnecting ? "scale-110 animate-pulse" : "scale-90"}`} />

                        {/* Main circle */}
                        <div className="relative h-full w-full overflow-hidden rounded-full shadow-xl">
                            <Orb
                                colors={["#9333ea", "#f472b6"]}
                                agentState={isConnecting ? "thinking" : null}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <button
                                    onClick={handleStartCall}
                                    disabled={isConnecting}
                                    className="z-10 flex items-center gap-2 rounded-full bg-white/90 px-4 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-black shadow-lg backdrop-blur-sm transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isConnecting ? (
                                        <>
                                            <span className="relative flex h-3 w-3">
                                                <span className="animate-spin absolute inline-flex h-full w-full rounded-full border-2 border-purple-500 border-t-transparent"></span>
                                            </span>
                                            Connecting...
                                        </>
                                    ) : (
                                        <>
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="20"
                                                height="20"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                            </svg>
                                            Call Agent
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    <p className="text-sm text-zinc-400">
                        {isConnecting ? "Connecting..." : "ElevenLabs Conversational AI"}
                    </p>
                </div>
            )}
        </div>
    );
}
