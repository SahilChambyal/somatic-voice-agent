import { NextResponse } from "next/server";

export async function GET() {
    try {
        // Use user-provided token from environment (from their app.sesame.com session)
        const idToken = process.env.SESAME_ID_TOKEN;

        if (!idToken) {
            return NextResponse.json(
                {
                    error: "SESAME_ID_TOKEN not configured. Get your token from app.sesame.com DevTools.",
                    success: false,
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            idToken,
            success: true,
        });
    } catch (error) {
        console.error("Sesame auth error:", error);
        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : "Authentication failed",
                success: false,
            },
            { status: 500 }
        );
    }
}
