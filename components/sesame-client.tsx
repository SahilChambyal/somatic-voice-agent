"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Orb } from "@/components/ui/orb";
import { Button } from "@/components/ui/button";
import { SplineScene } from "@/components/ui/splite";
import { Spotlight } from "@/components/ui/spotlight";
import { useVolume } from "@/lib/volume-context";

type Character = "Miles" | "Maya";

const characterColors: Record<Character, [string, string]> = {
    Miles: ["#22c55e", "#a3e635"],
    Maya: ["#f97316", "#fbbf24"],
};

function generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

interface IceServer {
    urls: string | string[];
    username?: string;
    credential?: string;
}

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

export default function SesameClient() {
    const [character, setCharacter] = useState<Character>("Maya");
    const [isConnecting, setIsConnecting] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [inputValue, setInputValue] = useState("");
    const [userTranscript, setUserTranscript] = useState<string>("");
    const [interimTranscript, setInterimTranscript] = useState<string>("");

    // Volume control
    const { volume, isMuted } = useVolume();

    const sesameSessionIdRef = useRef<string | null>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
    const iceCandidatesQueueRef = useRef<RTCIceCandidateInit[]>([]);
    const characterRef = useRef<Character>(character);
    const isConnectedRef = useRef(false);
    const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

    useEffect(() => { characterRef.current = character; }, [character]);
    useEffect(() => { isConnectedRef.current = isConnected; }, [isConnected]);

    // Apply volume changes to audio element
    useEffect(() => {
        if (remoteAudioRef.current) {
            remoteAudioRef.current.volume = isMuted ? 0 : volume;
        }
    }, [volume, isMuted]);

    const getAgentState = () => {
        if (!isConnected) return null;
        if (isSpeaking) return "talking" as const;
        return "listening" as const;
    };

    // Initialize Speech Recognition for real-time transcription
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
            console.error("Speech recognition error:", errorEvent.error);
        };

        recognition.onend = () => {
            console.log("Speech recognition ended, isConnected:", isConnectedRef.current);
            // Restart if still connected
            if (isConnectedRef.current && recognitionRef.current) {
                console.log("Restarting speech recognition...");
                setTimeout(() => {
                    try {
                        if (isConnectedRef.current && recognitionRef.current) {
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
            console.log("Speech recognition started for Muse");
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

    const sendMessage = useCallback((type: string, content: unknown = null, includeRequestId = true) => {
        if (!sesameSessionIdRef.current || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
            return false;
        }
        const message: Record<string, unknown> = {
            type,
            session_id: sesameSessionIdRef.current,
            call_id: null,
            content,
        };
        if (includeRequestId) {
            message.request_id = generateUUID();
        }
        console.log("Sending:", type);
        wsRef.current.send(JSON.stringify(message));
        return true;
    }, []);

    const setupPeerConnection = useCallback((iceServers: IceServer[]) => {
        console.log("Setting up peer connection with ICE servers");
        const config: RTCConfiguration = {
            iceServers: iceServers.map(server => ({
                urls: server.urls,
                username: server.username,
                credential: server.credential,
            })),
        };

        const pc = new RTCPeerConnection(config);
        peerConnectionRef.current = pc;

        pc.ontrack = (event) => {
            console.log("Received remote track:", event.track.kind);
            if (event.track.kind === "audio" && event.streams[0]) {
                if (!remoteAudioRef.current) {
                    remoteAudioRef.current = new Audio();
                    remoteAudioRef.current.autoplay = true;
                }
                // Apply current volume setting
                remoteAudioRef.current.volume = isMuted ? 0 : volume;
                remoteAudioRef.current.srcObject = event.streams[0];
                event.track.onunmute = () => setIsSpeaking(true);
                event.track.onmute = () => setIsSpeaking(false);
            }
        };

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                console.log("Sending ICE candidate");
                sendMessage("ice_candidate", {
                    candidate: event.candidate.candidate,
                    sdpMid: event.candidate.sdpMid,
                    sdpMLineIndex: event.candidate.sdpMLineIndex,
                }, false);
            }
        };

        pc.oniceconnectionstatechange = () => {
            console.log("ICE connection state:", pc.iceConnectionState);
            if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed") {
                setIsConnected(true);
                setIsConnecting(false);
            } else if (pc.iceConnectionState === "disconnected" || pc.iceConnectionState === "failed") {
                setError("Connection lost");
            }
        };

        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => {
                console.log("Adding local track:", track.kind);
                pc.addTrack(track, localStreamRef.current!);
            });
        }

        return pc;
    }, [sendMessage]);

    const handleSesameMessage = useCallback(async (messageStr: string) => {
        try {
            const data = JSON.parse(messageStr);
            console.log("Received:", data.type);

            switch (data.type) {
                case "initialize":
                    sesameSessionIdRef.current = data.session_id;
                    console.log("Session initialized:", sesameSessionIdRef.current);
                    break;

                case "webrtc_config":
                    if (data.content?.ice_servers) {
                        const pc = setupPeerConnection(data.content.ice_servers);
                        try {
                            const offer = await pc.createOffer({
                                offerToReceiveAudio: true,
                                offerToReceiveVideo: false,
                            });
                            await pc.setLocalDescription(offer);

                            sendMessage("call_connect", {
                                sample_rate: 48000,
                                audio_codec: "none",
                                reconnect: false,
                                is_private: false,
                                settings: {
                                    character: characterRef.current,
                                },
                                client_name: "Consumer-Web-App",
                                client_metadata: {
                                    user_agent: navigator.userAgent,
                                    mobile_browser: false,
                                    language: "en-US",
                                    media_devices: [
                                        { deviceId: "default", kind: "audioinput", label: "Default - Microphone", groupId: "default" },
                                        { deviceId: "default", kind: "audiooutput", label: "Default - Speaker", groupId: "default" },
                                    ],
                                    screen_width: window.screen.width,
                                    screen_height: window.screen.height,
                                    window_width: window.innerWidth,
                                    window_height: window.innerHeight,
                                    viewport_width: window.innerWidth,
                                    viewport_height: window.innerHeight,
                                    device_pixel_ratio: window.devicePixelRatio,
                                },
                                webrtc_offer_sdp: offer.sdp,
                            }, true);
                        } catch (e) {
                            console.error("Error creating offer:", e);
                            setError("Failed to create WebRTC offer");
                        }
                    }
                    break;

                case "call_connect_response":
                    if (peerConnectionRef.current && data.content?.webrtc_answer_sdp) {
                        try {
                            await peerConnectionRef.current.setRemoteDescription(
                                new RTCSessionDescription({
                                    type: "answer",
                                    sdp: data.content.webrtc_answer_sdp,
                                })
                            );
                            console.log("Remote description set from call_connect_response");
                            for (const candidate of iceCandidatesQueueRef.current) {
                                await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
                            }
                            iceCandidatesQueueRef.current = [];
                        } catch (e) {
                            console.error("Error setting remote description:", e);
                        }
                    }
                    break;

                case "webrtc_answer":
                    if (peerConnectionRef.current && data.content) {
                        try {
                            await peerConnectionRef.current.setRemoteDescription(
                                new RTCSessionDescription({
                                    type: "answer",
                                    sdp: data.content.sdp,
                                })
                            );
                            console.log("Remote description set");
                            for (const candidate of iceCandidatesQueueRef.current) {
                                await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
                            }
                            iceCandidatesQueueRef.current = [];
                        } catch (e) {
                            console.error("Error setting remote description:", e);
                        }
                    }
                    break;

                case "ice_candidate":
                    if (data.content) {
                        const candidate: RTCIceCandidateInit = {
                            candidate: data.content.candidate,
                            sdpMid: data.content.sdpMid,
                            sdpMLineIndex: data.content.sdpMLineIndex,
                        };
                        if (peerConnectionRef.current?.remoteDescription) {
                            await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
                        } else {
                            iceCandidatesQueueRef.current.push(candidate);
                        }
                    }
                    break;

                case "chat":
                    console.log("Chat message:", data.content);
                    // Extract user transcript from chat messages
                    if (data.content?.messages) {
                        const userMessages = data.content.messages.filter(
                            (m: { role?: string }) => m.role === "user"
                        );
                        if (userMessages.length > 0) {
                            const lastUserMsg = userMessages[userMessages.length - 1];
                            if (lastUserMsg.content) {
                                setUserTranscript(lastUserMsg.content);
                                setInterimTranscript("");
                            }
                        }
                    }
                    break;

                case "transcript":
                case "user_transcript":
                case "asr":
                    // Handle speech recognition/transcript messages
                    console.log("Transcript message:", data);
                    if (data.content?.text || data.content?.transcript) {
                        const text = data.content.text || data.content.transcript;
                        if (data.content.is_final || data.content.isFinal) {
                            setUserTranscript(text);
                            setInterimTranscript("");
                        } else {
                            setInterimTranscript(text);
                        }
                    }
                    break;

                case "error":
                    console.error("Sesame error:", data.content);
                    setError(data.content?.message || "Unknown error");
                    break;

                default:
                    // Log unhandled message types to discover transcript messages
                    console.log("Unhandled message type:", data.type, data);
                    break;
            }
        } catch (e) {
            console.error("Error parsing message:", e);
        }
    }, [setupPeerConnection, sendMessage]);

    const cleanup = useCallback(() => {
        stopSpeechRecognition();

        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
        if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
            peerConnectionRef.current = null;
        }
        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop());
            localStreamRef.current = null;
        }
        if (remoteAudioRef.current) {
            remoteAudioRef.current.srcObject = null;
        }
        sesameSessionIdRef.current = null;
        iceCandidatesQueueRef.current = [];
        setIsConnected(false);
        setIsConnecting(false);
    }, [stopSpeechRecognition]);

    const handleStartCall = useCallback(async () => {
        setIsConnecting(true);
        setError(null);
        setUserTranscript("");
        setInterimTranscript("");

        try {
            // Get microphone access
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            });
            localStreamRef.current = stream;

            // Start speech recognition for real-time transcription
            startSpeechRecognition();

            // Get auth token from our API
            const authResponse = await fetch("/api/sesame/auth");
            const authData = await authResponse.json();
            if (!authData.success) {
                throw new Error(authData.error || "Failed to authenticate");
            }

            const idToken = authData.idToken;
            const userContext = encodeURIComponent(JSON.stringify({
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            }));

            // Connect directly to Sesame WebSocket
            // Sesame will handle transcription via websocket messages
            const wsUrl = `wss://sesameai.app/agent-service-0/v1/connect?id_token=${idToken}&client_name=Consumer-Web-App&usercontext=${userContext}&character=${characterRef.current}`;

            console.log("Connecting to Sesame WebSocket...");
            const ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = () => {
                console.log("WebSocket connected to Sesame");
            };

            ws.onmessage = (event) => {
                handleSesameMessage(event.data);
            };

            ws.onerror = (event) => {
                console.error("WebSocket error:", event);
                setError("WebSocket connection failed");
                setIsConnecting(false);
            };

            ws.onclose = (event) => {
                console.log("WebSocket closed:", event.code, event.reason);
                if (isConnectedRef.current) {
                    cleanup();
                }
            };

        } catch (err) {
            console.error("Failed to start call:", err);
            setError(err instanceof Error ? err.message : "Failed to connect");
            setIsConnecting(false);
            stopSpeechRecognition();
            cleanup();
        }
    }, [handleSesameMessage, cleanup, startSpeechRecognition, stopSpeechRecognition]);

    const handleEndCall = useCallback(() => {
        stopSpeechRecognition();
        cleanup();
    }, [cleanup, stopSpeechRecognition]);

    const handleSend = useCallback(() => {
        if (inputValue.trim()) {
            sendMessage("chat", { messages: [{ role: "user", content: inputValue }], client_id: null });
            setInputValue("");
        }
    }, [inputValue, sendMessage]);

    useEffect(() => { return () => cleanup(); }, [cleanup]);

    const colors = characterColors[character];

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

            {isConnected ? (
                <div className="relative w-full flex-1 flex">
                    {/* Left side - User transcript */}
                    <div className="absolute left-4 sm:left-8 md:left-16 lg:left-24 top-20 sm:top-24 max-w-[40%] lg:max-w-md z-10">
                        {(userTranscript || interimTranscript) && (
                            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                                <p className="text-2xl sm:text-3xl md:text-4xl text-white/90 font-light leading-relaxed">
                                    "{userTranscript || interimTranscript}"
                                    {interimTranscript && !userTranscript && (
                                        <span className="inline-block w-2 h-6 ml-1 bg-orange-500 animate-pulse" />
                                    )}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Center - Orb */}
                    <div className="flex-1 flex items-center justify-center w-full pb-48">
                        <div className="relative h-[160px] w-[160px] sm:h-[250px] sm:w-[250px] md:h-[320px] md:w-[320px] flex items-center justify-center">
                            <Orb colors={colors} agentState={getAgentState()} />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="bg-zinc-900/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium shadow-sm border border-zinc-700">
                                    {isSpeaking ? `${character} speaking...` : "Listening..."}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-md border-t border-zinc-800 px-4 pt-3 pb-6 z-50" style={{ paddingBottom: 'max(24px, calc(env(safe-area-inset-bottom, 0px) + 12px))' }}>
                        <p className="text-center text-xs text-zinc-400 mb-2">Auralis · Muse — {character}</p>
                        <div className="max-w-2xl mx-auto bg-zinc-900 rounded-2xl border border-zinc-700 p-3 shadow-sm">
                            <input
                                type="text"
                                placeholder="Send a message..."
                                className="w-full bg-transparent border-none outline-none text-base placeholder:text-zinc-400 mb-3 px-2"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            />
                            <div className="flex items-center justify-between">
                                <button onClick={handleEndCall} className="flex items-center gap-2 text-red-500 hover:text-red-600 transition-colors px-2 py-2 font-medium text-sm">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91" />
                                        <line x1="22" y1="2" x2="2" y2="22" />
                                    </svg>
                                    End call
                                </button>
                                <Button onClick={handleSend} className="rounded-full px-4 py-2 bg-zinc-700/50 text-zinc-300 hover:bg-zinc-700 shadow-none border-none text-sm">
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
                    <div className="flex items-center gap-3 bg-zinc-900 rounded-full p-1 border border-zinc-700">
                        {(["Maya", "Miles"] as Character[]).map((char) => (
                            <button
                                key={char}
                                onClick={() => setCharacter(char)}
                                disabled={isConnecting}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${character === char ? "bg-white text-black shadow-sm" : "text-zinc-400 hover:text-white"}`}
                            >
                                {char}
                            </button>
                        ))}
                    </div>

                    <div className="relative flex h-48 w-48 sm:h-64 sm:w-64 items-center justify-center">
                        <div className={`absolute inset-0 rounded-full opacity-80 blur-2xl transition-all duration-1000 ${isConnecting ? "scale-110 animate-pulse" : "scale-90"}`} style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` }} />
                        <div className="relative h-full w-full overflow-hidden rounded-full shadow-xl">
                            <Orb colors={colors} agentState={isConnecting ? "thinking" : null} />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <button
                                    onClick={handleStartCall}
                                    disabled={isConnecting}
                                    className="z-10 flex items-center gap-2 rounded-full bg-white/90 px-4 sm:px-6 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-black shadow-lg backdrop-blur-sm transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isConnecting ? (
                                        <>
                                            <span className="relative flex h-3 w-3">
                                                <span className="animate-spin absolute inline-flex h-full w-full rounded-full border-2 border-t-transparent" style={{ borderColor: colors[0], borderTopColor: 'transparent' }} />
                                            </span>
                                            Connecting...
                                        </>
                                    ) : (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                            </svg>
                                            Call {character}
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    <p className="text-sm text-zinc-400">{isConnecting ? "Connecting..." : `Auralis · Muse — ${character}`}</p>
                </div>
            )}
        </div>
    );
}
