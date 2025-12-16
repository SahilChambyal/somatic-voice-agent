"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Orb } from "@/components/ui/orb";
import { Button } from "@/components/ui/button";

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

export default function SesameClient() {
    const [character, setCharacter] = useState<Character>("Maya");
    const [isConnecting, setIsConnecting] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [inputValue, setInputValue] = useState("");

    const proxySessionIdRef = useRef<string | null>(null);
    const sesameSessionIdRef = useRef<string | null>(null);
    const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
    const localStreamRef = useRef<MediaStream | null>(null);
    const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
    const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
    const iceCandidatesQueueRef = useRef<RTCIceCandidateInit[]>([]);
    const characterRef = useRef<Character>(character);
    const isConnectedRef = useRef(false);

    useEffect(() => { characterRef.current = character; }, [character]);
    useEffect(() => { isConnectedRef.current = isConnected; }, [isConnected]);

    const getAgentState = () => {
        if (!isConnected) return null;
        if (isSpeaking) return "talking" as const;
        return "listening" as const;
    };

    const sendToProxy = useCallback(async (message: object) => {
        if (!proxySessionIdRef.current) return false;
        try {
            const response = await fetch('/api/sesame/proxy', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    sessionId: proxySessionIdRef.current,
                    message: JSON.stringify(message),
                }),
            });
            return response.ok;
        } catch (e) {
            console.error("Failed to send to proxy:", e);
            return false;
        }
    }, []);

    const sendMessage = useCallback((type: string, content: unknown = null, includeRequestId = true) => {
        if (!sesameSessionIdRef.current) return false;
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
        sendToProxy(message);
        return true;
    }, [sendToProxy]);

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
                    // WebRTC mode - just wait for webrtc_config, no call_connect needed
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

                            // Send call_connect with embedded WebRTC offer (matches real Sesame app)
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
                    // This contains the WebRTC answer SDP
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
                    // Fallback handler for separate webrtc_answer message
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
                    break;

                case "error":
                    console.error("Sesame error:", data.content);
                    setError(data.content?.message || "Unknown error");
                    break;

                default:
                    break;
            }
        } catch (e) {
            console.error("Error parsing message:", e);
        }
    }, [setupPeerConnection, sendMessage]);

    const cleanup = useCallback(() => {
        if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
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
        if (proxySessionIdRef.current) {
            fetch(`/api/sesame/proxy?sessionId=${proxySessionIdRef.current}`, { method: 'DELETE' });
            proxySessionIdRef.current = null;
        }
        sesameSessionIdRef.current = null;
        iceCandidatesQueueRef.current = [];
        setIsConnected(false);
        setIsConnecting(false);
    }, []);

    const handleStartCall = useCallback(async () => {
        setIsConnecting(true);
        setError(null);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            });
            localStreamRef.current = stream;

            const authResponse = await fetch("/api/sesame/auth");
            const authData = await authResponse.json();
            if (!authData.success) {
                throw new Error(authData.error || "Failed to authenticate");
            }

            const proxyResponse = await fetch('/api/sesame/proxy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idToken: authData.idToken, character: characterRef.current }),
            });
            const proxyData = await proxyResponse.json();

            if (!proxyData.success) {
                throw new Error(proxyData.error || "Failed to connect to Sesame");
            }

            proxySessionIdRef.current = proxyData.sessionId;
            console.log("Proxy session created:", proxyData.sessionId);

            const poll = async () => {
                if (!proxySessionIdRef.current) return;
                try {
                    const response = await fetch(`/api/sesame/proxy?sessionId=${proxySessionIdRef.current}`);
                    const data = await response.json();
                    if (data.success && data.messages) {
                        for (const msg of data.messages) {
                            await handleSesameMessage(msg);
                        }
                    }
                    if (!data.isConnected && isConnectedRef.current) {
                        console.log("Proxy connection lost");
                        cleanup();
                    }
                } catch (e) {
                    console.error("Polling error:", e);
                }
            };

            pollingIntervalRef.current = setInterval(poll, 100);

        } catch (err) {
            console.error("Failed to start call:", err);
            setError(err instanceof Error ? err.message : "Failed to connect");
            setIsConnecting(false);
            cleanup();
        }
    }, [handleSesameMessage, cleanup]);

    const handleEndCall = useCallback(() => { cleanup(); }, [cleanup]);

    const handleSend = useCallback(() => {
        if (inputValue.trim()) {
            sendMessage("chat", { messages: [{ role: "user", content: inputValue }], client_id: null });
            setInputValue("");
        }
    }, [inputValue, sendMessage]);

    useEffect(() => { return () => cleanup(); }, [cleanup]);

    const colors = characterColors[character];

    return (
        <div className="h-screen pt-14 flex flex-col items-center justify-center bg-black text-white overflow-hidden">
            {error && (
                <div className="absolute top-20 left-4 z-40 bg-red-900/30 text-red-400 px-4 py-2 rounded-lg text-sm border border-red-800">
                    {error}
                </div>
            )}

            {isConnected ? (
                <div className="relative w-full flex-1 flex flex-col">
                    <div className="flex-1 flex items-center justify-center w-full pb-48">
                        <div className="relative h-[160px] w-[160px] sm:h-[250px] sm:w-[250px] md:h-[320px] md:w-[320px] flex items-center justify-center">
                            <Orb colors={colors} agentState={getAgentState()} />
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <div className="bg-zinc-900/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium shadow-sm border border-zinc-700">
                                    {isSpeaking ? `${character} speaking...` : "Talk to interrupt"}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="fixed bottom-0 left-0 right-0 bg-black/95 backdrop-blur-md border-t border-zinc-800 px-4 pt-3 pb-6 z-50" style={{ paddingBottom: 'max(24px, calc(env(safe-area-inset-bottom, 0px) + 12px))' }}>
                        <p className="text-center text-xs text-zinc-400 mb-2">Sesame AI · {character}</p>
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
                <div className="flex flex-col items-center gap-6 sm:gap-8 px-4">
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

                    <p className="text-sm text-zinc-400">{isConnecting ? "Connecting..." : `Sesame AI · ${character}`}</p>
                </div>
            )}
        </div>
    );
}
