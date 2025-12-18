import { NextResponse } from "next/server";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    const agentId = process.env.ELEVENLABS_AGENT_ID;
    const apiKey = process.env.ELEVENLABS_API_KEY;

    // Get voice ID from query params
    const searchParams = request.nextUrl.searchParams;
    const voiceId = searchParams.get("voiceId");

    if (!agentId || !apiKey) {
        console.error("Missing ElevenLabs configuration:", {
            hasAgentId: !!agentId,
            hasApiKey: !!apiKey
        });
        return NextResponse.json(
            { error: "Missing ElevenLabs configuration" },
            { status: 500 }
        );
    }

    try {
        console.log("Fetching signed URL for agent:", agentId.substring(0, 8) + "...");
        if (voiceId) {
            console.log("Using voice override:", voiceId);
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

        const response = await fetch(
            `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${agentId}`,
            {
                headers: {
                    "xi-api-key": apiKey,
                },
                signal: controller.signal,
            }
        );

        clearTimeout(timeoutId);

        if (!response.ok) {
            const errorText = await response.text();
            console.error("ElevenLabs API error:", response.status, errorText);
            return NextResponse.json(
                { error: `ElevenLabs API error: ${response.status}` },
                { status: response.status }
            );
        }

        const data = await response.json();
        console.log("Successfully got signed URL");
        return NextResponse.json({ signedUrl: data.signed_url, voiceId });
    } catch (error) {
        console.error("Error fetching signed URL:", error);

        // Check if it's a timeout/network error
        if (error instanceof Error) {
            if (error.name === 'AbortError') {
                return NextResponse.json(
                    { error: "Request timeout - ElevenLabs API took too long to respond" },
                    { status: 504 }
                );
            }
            return NextResponse.json(
                { error: `Network error: ${error.message}` },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
