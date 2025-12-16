import { NextRequest, NextResponse } from "next/server";
import WebSocket from "ws";

// Store active WebSocket connections by session ID
const connections = new Map<string, {
    sesameWs: WebSocket;
    clientWs: WebSocket | null;
    messageQueue: string[];
}>();

// Generate a session ID
function generateSessionId(): string {
    return Math.random().toString(36).substring(2, 15);
}

// Create connection to Sesame
async function createSesameConnection(
    idToken: string,
    character: string,
    sessionId: string
): Promise<WebSocket> {
    const userContext = encodeURIComponent(JSON.stringify({
        timezone: "America/Chicago",
    }));

    const wsUrl = `wss://sesameai.app/agent-service-0/v1/connect?id_token=${idToken}&client_name=Consumer-Web-App&usercontext=${userContext}&character=${character}`;

    return new Promise((resolve, reject) => {
        const ws = new WebSocket(wsUrl, {
            headers: {
                'Origin': 'https://app.sesame.com',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36',
            },
        });

        ws.on('open', () => {
            console.log(`Sesame WebSocket connected for session ${sessionId}`);
            resolve(ws);
        });

        ws.on('error', (error) => {
            console.error(`Sesame WebSocket error for session ${sessionId}:`, error);
            reject(error);
        });

        ws.on('close', (code, reason) => {
            console.log(`Sesame WebSocket closed for session ${sessionId}:`, code, reason.toString());
            connections.delete(sessionId);
        });
    });
}

// Initialize a proxy session
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { idToken, character } = body;

        if (!idToken || !character) {
            return NextResponse.json(
                { error: "Missing idToken or character", success: false },
                { status: 400 }
            );
        }

        const sessionId = generateSessionId();

        // Create connection to Sesame
        const sesameWs = await createSesameConnection(idToken, character, sessionId);

        // Store the connection
        connections.set(sessionId, {
            sesameWs,
            clientWs: null,
            messageQueue: [],
        });

        // Set up message handler from Sesame
        sesameWs.on('message', (data) => {
            const conn = connections.get(sessionId);
            if (conn) {
                const message = data.toString();
                try {
                    const parsed = JSON.parse(message);
                    console.log(`[Sesame -> Client] ${parsed.type}:`, JSON.stringify(parsed).substring(0, 200));
                } catch {
                    console.log(`[Sesame -> Client] Raw:`, message.substring(0, 200));
                }
                conn.messageQueue.push(message);
            }
        });

        return NextResponse.json({
            sessionId,
            success: true,
        });
    } catch (error) {
        console.error("Failed to create proxy session:", error);
        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : "Failed to connect",
                success: false,
            },
            { status: 500 }
        );
    }
}

// Send message to Sesame
export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const { sessionId, message } = body;

        const conn = connections.get(sessionId);
        if (!conn) {
            return NextResponse.json(
                { error: "Session not found", success: false },
                { status: 404 }
            );
        }

        if (conn.sesameWs.readyState === WebSocket.OPEN) {
            try {
                const parsed = JSON.parse(message);
                console.log(`[Client -> Sesame] ${parsed.type}:`, message.substring(0, 300));
            } catch {
                console.log(`[Client -> Sesame] Raw:`, message.substring(0, 300));
            }
            conn.sesameWs.send(message);
            return NextResponse.json({ success: true });
        } else {
            return NextResponse.json(
                { error: "WebSocket not connected", success: false },
                { status: 503 }
            );
        }
    } catch (error) {
        console.error("Failed to send message:", error);
        return NextResponse.json(
            { error: "Failed to send message", success: false },
            { status: 500 }
        );
    }
}

// Poll for messages from Sesame
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
        return NextResponse.json(
            { error: "Missing sessionId", success: false },
            { status: 400 }
        );
    }

    const conn = connections.get(sessionId);
    if (!conn) {
        return NextResponse.json(
            { error: "Session not found", success: false },
            { status: 404 }
        );
    }

    // Get all queued messages
    const messages = [...conn.messageQueue];
    conn.messageQueue = [];

    const isConnected = conn.sesameWs.readyState === WebSocket.OPEN;

    return NextResponse.json({
        messages,
        isConnected,
        success: true,
    });
}

// Close session
export async function DELETE(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
        return NextResponse.json(
            { error: "Missing sessionId", success: false },
            { status: 400 }
        );
    }

    const conn = connections.get(sessionId);
    if (conn) {
        conn.sesameWs.close();
        connections.delete(sessionId);
    }

    return NextResponse.json({ success: true });
}
