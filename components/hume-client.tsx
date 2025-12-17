"use client";

import { useState, useEffect } from "react";
import { Orb } from "@/components/ui/orb";
import { Button } from "@/components/ui/button";
import { VoiceProvider, useVoice, VoiceReadyState } from "@humeai/voice-react";
import { SplineScene } from "@/components/ui/splite";
import { Spotlight } from "@/components/ui/spotlight";
import { useVolume } from "@/lib/volume-context";

export default function HumeClient({ accessToken, systemPrompt, configId }: { accessToken: string; systemPrompt?: string; configId?: string }) {
    return (
        <VoiceProvider>
            <HumeClientContent accessToken={accessToken} initialSystemPrompt={systemPrompt} configId={configId} />
        </VoiceProvider>
    );
}

function HumeClientContent({ accessToken, initialSystemPrompt, configId }: { accessToken: string; initialSystemPrompt?: string; configId?: string }) {
    const { connect, disconnect, readyState, sendUserInput, messages, setVolume: setVoiceVolume } = useVoice();
    const [inputValue, setInputValue] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Configuration state
    const [voice, setVoice] = useState("Kora");
    const [model, setModel] = useState("GPT 5 Mini");
    const [temperature, setTemperature] = useState(1);
    const [systemPrompt, setSystemPrompt] = useState(initialSystemPrompt || "You are a somatic AI voice agent designed to calm a high-stress executive in real time");

    // Volume control
    const { volume, isMuted } = useVolume();

    const isCallActive = readyState === VoiceReadyState.OPEN;

    // Apply volume changes to the Hume voice
    useEffect(() => {
        if (isCallActive && setVoiceVolume) {
            const effectiveVolume = isMuted ? 0 : volume;
            setVoiceVolume(effectiveVolume);
        }
    }, [volume, isMuted, isCallActive, setVoiceVolume]);

    // Find the latest user message
    const lastUserMessage = messages
        .filter((msg) => msg.type === "user_message")
        .slice(-1)[0];

    const handleStartCall = () => {
        connect({
            auth: { type: "accessToken", value: accessToken },
            ...(configId && { configId }),
        })
            .then(() => {
                console.log("Connected with config:", configId || "default");
            })
            .catch((e) => {
                console.error("Failed to connect", e);
            });
    };

    const handleEndCall = () => {
        disconnect();
    };

    const handleSend = () => {
        if (inputValue.trim()) {
            sendUserInput(inputValue);
            setInputValue("");
        }
    };

    return (
        <div className="h-screen pt-14 flex bg-black text-white overflow-hidden relative">
            {/* 3D Spline Background */}
            <Spotlight
                className="-top-40 left-0 md:left-60 md:-top-20" size={400}
            />
            <div className="absolute inset-0 z-0 hidden md:block">
                <div className="absolute right-0 top-0 w-1/2 h-full">
                    <SplineScene
                        scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                        className="w-full h-full"
                    />
                </div>
            </div>

            {/* Sidebar Toggle */}
            <div className="absolute top-4 right-4 z-40">
                <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="rounded-full bg-zinc-900 p-2 text-zinc-400 shadow-sm transition-colors hover:bg-zinc-800 border border-zinc-700"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                        <circle cx="12" cy="12" r="3" />
                    </svg>
                </button>
            </div>

            {/* Configuration Sidebar */}
            <div className={`absolute right-0 top-0 h-full w-80 bg-zinc-900 border-l border-zinc-700 shadow-xl transform transition-transform duration-300 ease-in-out z-40 overflow-y-auto ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="p-6 space-y-6 pt-20">
                    <div>
                        <h3 className="text-sm font-medium text-zinc-400 mb-2">EVI configurations</h3>
                        <div className="p-3 bg-zinc-800/50 rounded-lg border border-zinc-700">
                            <div className="text-xs text-zinc-400">Last saved 14 Dec 2025, 21:08</div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium text-zinc-400 mb-2">EVI version</h3>
                        <select className="w-full p-2 rounded-md border border-zinc-700 bg-zinc-800 text-sm">
                            <option>EVI 3</option>
                            <option>EVI 2</option>
                        </select>
                        <p className="text-xs text-zinc-400 mt-1">Flagship expressive voice model with highest fidelity.</p>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium text-zinc-400 mb-2">Voice</h3>
                        <div className="p-3 rounded-lg border border-zinc-700 bg-zinc-800">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                                    </div>
                                    <span className="font-medium">{voice}</span>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="text-xs px-3 py-1 rounded-full border border-zinc-700 hover:bg-zinc-700">Change</button>
                                <button className="text-xs px-3 py-1 rounded-full border border-zinc-700 hover:bg-zinc-700 text-red-500">Remove</button>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-medium text-zinc-400 mb-2">Language model</h3>
                        <div className="flex items-center gap-2 p-2 rounded-md border border-zinc-700 bg-zinc-800">
                            <span className="text-sm flex-1">{model}</span>
                            <span className="text-xs bg-green-900/50 text-green-400 px-2 py-0.5 rounded-full">Priority</span>
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between mb-2">
                            <h3 className="text-sm font-medium text-zinc-400">Temperature</h3>
                            <span className="text-sm">{temperature}</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="2"
                            step="0.1"
                            value={temperature}
                            onChange={(e) => setTemperature(parseFloat(e.target.value))}
                            className="w-full accent-white"
                        />
                    </div>

                    <div>
                        <h3 className="text-sm font-medium text-zinc-400 mb-2">System prompt</h3>
                        <textarea
                            value={systemPrompt}
                            onChange={(e) => setSystemPrompt(e.target.value)}
                            className="w-full h-32 p-3 rounded-md border border-zinc-700 bg-zinc-800 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-zinc-500"
                        />
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className={`flex-1 flex flex-col items-center justify-center transition-all duration-300 ${isSidebarOpen ? 'mr-80' : ''}`}>
                {isCallActive ? (
                    <div className="relative w-full flex-1 flex flex-col">
                        {/* Orb and message container - centered with bottom padding for fixed controls */}
                        <div className="flex-1 flex flex-col items-center justify-center w-full pb-52 gap-4">
                            <div className="relative h-[160px] w-[160px] sm:h-[250px] sm:w-[250px] flex items-center justify-center">
                                <Orb
                                    colors={["#2563eb", "#2dd4bf"]}
                                    agentState="listening"
                                />
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="bg-zinc-900/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium shadow-sm border border-zinc-700">
                                        Listening...
                                    </div>
                                </div>
                            </div>

                            {/* User Message Display */}
                            {lastUserMessage && (
                                <div className="w-full max-w-2xl px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="bg-zinc-900 rounded-2xl border border-zinc-700 p-4 shadow-sm max-h-[150px] overflow-y-auto">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-sm font-medium text-zinc-500">User</span>
                                            <span className="text-xs text-zinc-400">Just now</span>
                                        </div>
                                        <p className="text-base mb-3">{lastUserMessage.message.content}</p>

                                        {/* Emotion Scores */}
                                        <div className="flex gap-4 border-t border-zinc-700 pt-3">
                                            {lastUserMessage.models?.prosody?.scores ? (
                                                Object.entries(lastUserMessage.models.prosody.scores)
                                                    .sort(([, a], [, b]) => (b as number) - (a as number))
                                                    .slice(0, 3)
                                                    .map(([emotion, score]) => (
                                                        <div key={emotion} className="flex flex-col gap-1">
                                                            <div className="flex justify-between text-xs">
                                                                <span className="font-medium capitalize">{emotion}</span>
                                                                <span className="text-zinc-400">{(score as number).toFixed(2)}</span>
                                                            </div>
                                                            <div className="h-1 w-20 bg-zinc-800 rounded-full overflow-hidden">
                                                                <div
                                                                    className="h-full bg-indigo-500/50 rounded-full"
                                                                    style={{ width: `${(score as number) * 100}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    ))
                                            ) : (
                                                <div className="text-xs text-zinc-400 italic">No emotion data available</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Fixed bottom controls - always visible */}
                        <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-md border-t border-zinc-800 px-4 pt-3 pb-6 z-50" style={{ paddingBottom: 'max(24px, calc(env(safe-area-inset-bottom, 0px) + 12px))' }}>
                            <p className="text-center text-xs text-zinc-400 mb-2">Hume EVI</p>
                            <div className="max-w-2xl mx-auto bg-zinc-900 rounded-2xl border border-zinc-700 p-3 shadow-sm">
                                <input
                                    type="text"
                                    placeholder="Send a message..."
                                    className="w-full bg-transparent border-none outline-none text-base placeholder:text-zinc-400 mb-3 px-2"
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
                                        className="flex items-center gap-2 text-red-500 hover:text-red-600 transition-colors px-2 py-2 font-medium text-sm"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" />
                                            <line x1="22" y1="2" x2="2" y2="22" />
                                        </svg>
                                        End call
                                    </button>
                                    <Button
                                        onClick={handleSend}
                                        className="rounded-full px-4 py-2 bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 shadow-none border-none text-sm"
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
                    <div className="flex flex-col items-center gap-8">
                        <div className="relative flex h-64 w-64 items-center justify-center">
                            {/* Abstract visualizer background */}
                            <div className={`absolute inset-0 rounded-full bg-gradient-to-tr from-blue-400 to-teal-300 opacity-80 blur-2xl transition-all duration-1000 ${readyState === VoiceReadyState.CONNECTING ? "scale-110 animate-pulse" : "scale-90"}`} />

                            {/* Main circle */}
                            <div className="relative h-full w-full overflow-hidden rounded-full shadow-xl">
                                <Orb
                                    colors={["#2563eb", "#2dd4bf"]}
                                    agentState={readyState === VoiceReadyState.CONNECTING ? "thinking" : null}
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <button
                                        onClick={handleStartCall}
                                        disabled={readyState === VoiceReadyState.CONNECTING}
                                        className="z-10 flex items-center gap-2 rounded-full bg-white/90 px-6 py-3 text-sm font-semibold text-black shadow-lg backdrop-blur-sm transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {readyState === VoiceReadyState.CONNECTING ? (
                                            <>
                                                <span className="relative flex h-3 w-3">
                                                    <span className="animate-spin absolute inline-flex h-full w-full rounded-full border-2 border-blue-500 border-t-transparent"></span>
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
                                                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                                                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                                    <line x1="12" x2="12" y1="19" y2="22" />
                                                </svg>
                                                Call Agent
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <p className="text-sm text-zinc-500 dark:text-zinc-400">
                            {readyState === VoiceReadyState.CONNECTING ? "Connecting..." : "Hume EVI"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
