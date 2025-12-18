"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useConversation } from "@elevenlabs/react";
import { Orb } from "@/components/ui/orb";
import { Button } from "@/components/ui/button";
import { SplineScene } from "@/components/ui/splite";
import { Spotlight } from "@/components/ui/spotlight";
import { useVolume } from "@/lib/volume-context";

// Voice options configuration - 6 voices from ElevenLabs agent
const voiceOptions = [
    { id: "default", name: "Veda (Default)" },  // Uses the agent's default voice
    { id: "8quEMRkSpwEaWBzHvTLv", name: "Veda" },
    { id: "ROMJ9yK1NAMuu1ggrjDW", name: "Rachel" },
    { id: "1wGbFxmAM3Fgw63G1zZJ", name: "Allison" },
    { id: "ZqvIIuD5aI9JFejebHiH", name: "Mira" },
    { id: "du9lwz8ZPYY8gsZt7QO5", name: "Sophia" },
    { id: "4tRn1lSkEn13EVTuqb0g", name: "Serafina" },
];

// Web Speech API types for TypeScript
interface SpeechRecognitionEvent extends Event {
    results: SpeechRecognitionResultList;
    resultIndex: number;
}

interface SpeechRecognitionResultList {
    length: number;
    [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
    isFinal: boolean;
    [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
    transcript: string;
    confidence: number;
}

interface SpeechRecognitionInstance extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult: ((event: SpeechRecognitionEvent) => void) | null;
    onerror: ((event: Event) => void) | null;
    onend: (() => void) | null;
    start(): void;
    stop(): void;
    abort(): void;
}

declare global {
    interface Window {
        SpeechRecognition: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition: new () => SpeechRecognitionInstance;
    }
}

export default function ElevenLabsAgentPage() {
    const [inputValue, setInputValue] = useState("");
    const [isConnecting, setIsConnecting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [userTranscript, setUserTranscript] = useState<string>("");
    const [interimTranscript, setInterimTranscript] = useState<string>("");
    const [selectedVoice, setSelectedVoice] = useState(voiceOptions[0]);

    const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
    const isCallActiveRef = useRef(false);

    // Volume control
    const { volume, isMuted } = useVolume();

    const conversation = useConversation({
        onConnect: () => {
            console.log("Connected to ElevenLabs agent");
            setIsConnecting(false);
            setError(null);
        },
        onDisconnect: () => {
            console.log("Disconnected from ElevenLabs agent");
            setUserTranscript("");
            setInterimTranscript("");
        },
        onError: (error) => {
            console.error("ElevenLabs error:", error);
            setError("Connection error occurred");
            setIsConnecting(false);
        },
        onModeChange: (mode) => {
            console.log("Mode changed:", mode);
        },
        onMessage: (message) => {
            console.log("ElevenLabs message:", message);
            // Fallback: capture transcript from ElevenLabs if Web Speech API fails
            const msg = message as unknown as { source?: string; message?: string };
            if (msg.source === "user" && msg.message) {
                // Only use this if we don't have interim transcripts
                if (!interimTranscript && !userTranscript) {
                    setUserTranscript(msg.message);
                }
            }
        },
    });

    const isCallActive = conversation.status === "connected";
    const isSpeaking = conversation.isSpeaking;

    // Keep ref in sync
    useEffect(() => {
        isCallActiveRef.current = isCallActive;
    }, [isCallActive]);

    // Initialize Speech Recognition
    const startSpeechRecognition = useCallback(() => {
        const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognitionAPI) {
            console.warn("Speech Recognition not supported in this browser");
            return;
        }

        const recognition = new SpeechRecognitionAPI();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            let interim = "";
            let final = "";

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    final = transcript;
                } else {
                    interim = transcript;
                }
            }

            if (final) {
                setUserTranscript(final);
                setInterimTranscript("");
            } else if (interim) {
                setInterimTranscript(interim);
            }
        };

        recognition.onerror = (event: Event) => {
            const errorEvent = event as Event & { error?: string };
            // 'no-speech' and 'aborted' are expected events, not errors
            if (errorEvent.error === 'no-speech' || errorEvent.error === 'aborted') {
                console.log("Speech recognition:", errorEvent.error);
                return;
            }
            console.error("Speech recognition error:", errorEvent.error);
            console.log("Restarting recognition after error...");
        };

        recognition.onend = () => {
            console.log("Speech recognition ended, isCallActive:", isCallActiveRef.current);
            // Restart if call is still active
            if (isCallActiveRef.current && recognitionRef.current) {
                console.log("Restarting speech recognition...");
                setTimeout(() => {
                    try {
                        if (isCallActiveRef.current && recognitionRef.current) {
                            recognitionRef.current.start();
                        }
                    } catch (e) {
                        console.log("Could not restart recognition:", e);
                    }
                }, 100);
            }
        };

        recognitionRef.current = recognition;

        try {
            recognition.start();
            console.log("Speech recognition started");
        } catch (e) {
            console.error("Failed to start speech recognition:", e);
        }
    }, []);

    const stopSpeechRecognition = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.abort();
            recognitionRef.current = null;
        }
        setUserTranscript("");
        setInterimTranscript("");
    }, []);

    // Apply volume changes to the conversation
    useEffect(() => {
        if (isCallActive && conversation.setVolume) {
            const effectiveVolume = isMuted ? 0 : volume;
            conversation.setVolume({ volume: effectiveVolume });
        }
    }, [volume, isMuted, isCallActive, conversation]);

    const getAgentState = () => {
        if (!isCallActive) return null;
        if (isSpeaking) return "talking" as const;
        return "listening" as const;
    };

    const handleStartCall = useCallback(async () => {
        setIsConnecting(true);
        setError(null);
        setUserTranscript("");
        setInterimTranscript("");

        try {
            // Request microphone access first
            await navigator.mediaDevices.getUserMedia({ audio: true });

            // Start speech recognition for real-time transcription
            startSpeechRecognition();

            // Fetch signed URL from our API route with voice ID (only if not default)
            const voiceParam = selectedVoice.id !== "default" ? `?voiceId=${selectedVoice.id}` : "";
            const response = await fetch(`/api/eleven-labs/signed-url${voiceParam}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to get signed URL");
            }

            const { signedUrl, voiceId } = data;

            // Start the conversation session with voice override if provided
            if (voiceId && voiceId !== "default") {
                await conversation.startSession({
                    signedUrl,
                    overrides: {
                        tts: {
                            voiceId: voiceId,
                        },
                    },
                });
            } else {
                // Use default agent voice
                await conversation.startSession({ signedUrl });
            }
        } catch (err) {
            console.error("Failed to start call:", err);
            setError(err instanceof Error ? err.message : "Failed to connect");
            setIsConnecting(false);
            stopSpeechRecognition();
        }
    }, [conversation, startSpeechRecognition, stopSpeechRecognition, selectedVoice.id]);

    const handleEndCall = useCallback(async () => {
        stopSpeechRecognition();
        await conversation.endSession();
    }, [conversation, stopSpeechRecognition]);

    const handleSend = useCallback(() => {
        if (inputValue.trim() && isCallActive) {
            conversation.sendUserMessage(inputValue);
            setInputValue("");
        }
    }, [inputValue, isCallActive, conversation]);

    return (
        <div className="h-screen pt-16 flex flex-col items-center justify-center bg-black text-white overflow-hidden relative">
            {/* 3D Spline Background */}
            <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" size={400} />
            <div className="absolute inset-0 z-0 hidden md:block">
                <div className="absolute right-0 top-0 w-1/2 h-full">
                    <SplineScene
                        scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
                        className="w-full h-full"
                    />
                </div>
            </div>

            {error && (
                <div className="absolute top-20 left-4 z-40 bg-red-900/30 text-red-400 px-4 py-2 rounded-lg text-sm border border-red-800">
                    {error}
                </div>
            )}

            {isCallActive ? (
                <div className="relative w-full flex-1 flex">
                    {/* Left side - User transcript */}
                    <div className="absolute left-4 sm:left-8 md:left-16 lg:left-24 top-20 sm:top-24 max-w-[40%] lg:max-w-md z-10">
                        {(userTranscript || interimTranscript) && (
                            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                                <p className="text-2xl sm:text-3xl md:text-4xl text-white/90 font-light leading-relaxed">
                                    "{userTranscript || interimTranscript}"
                                    {interimTranscript && !userTranscript && (
                                        <span className="inline-block w-2 h-6 ml-1 bg-purple-500 animate-pulse" />
                                    )}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Center - Orb */}
                    <div className="flex-1 flex items-center justify-center w-full pb-48">
                        <div className="relative h-[160px] w-[160px] sm:h-[250px] sm:w-[250px] md:h-[320px] md:w-[320px] flex items-center justify-center">
                            <Orb
                                colors={["#9333ea", "#f472b6"]}
                                agentState={getAgentState()}
                            />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="bg-zinc-900/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium shadow-sm border border-zinc-700">
                                    {isSpeaking ? `${selectedVoice.name} speaking...` : "Listening..."}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Fixed bottom controls - always visible */}
                    <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-md border-t border-zinc-800 px-4 pt-3 pb-6 z-50" style={{ paddingBottom: 'max(24px, calc(env(safe-area-inset-bottom, 0px) + 12px))' }}>
                        <p className="text-center text-xs text-zinc-400 mb-2">ElevenLabs · {selectedVoice.name}</p>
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
                <div className="flex flex-col items-center gap-6 sm:gap-8 px-4 relative z-10">
                    {/* Voice Selector Dropdown - Above the Orb */}
                    <div className="relative">
                        <select
                            value={selectedVoice.id}
                            onChange={(e) => {
                                const voice = voiceOptions.find(v => v.id === e.target.value);
                                if (voice) setSelectedVoice(voice);
                            }}
                            disabled={isConnecting}
                            className="appearance-none bg-zinc-900 text-white border border-zinc-700 rounded-full px-6 py-2.5 pr-10 text-sm font-medium cursor-pointer hover:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {voiceOptions.map((voice) => (
                                <option key={voice.id} value={voice.id}>
                                    {voice.name}
                                </option>
                            ))}
                        </select>
                        {/* Custom dropdown arrow */}
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400">
                                <path d="m6 9 6 6 6-6" />
                            </svg>
                        </div>
                    </div>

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
                                            Call {selectedVoice.name}
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    <p className="text-sm text-zinc-400">
                        {isConnecting ? "Connecting..." : `ElevenLabs · ${selectedVoice.name}`}
                    </p>
                </div>
            )}
        </div>
    );
}
