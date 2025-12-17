"use client";

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";

interface TransitionState {
    phase: "idle" | "expanding" | "covering" | "exiting";
    targetPath: string | null;
    origin: { x: number; y: number } | null;
    color: string;
}

interface PageTransitionContextType {
    transition: TransitionState;
    startTransition: (path: string, origin: { x: number; y: number }, color?: string) => void;
}

const PageTransitionContext = createContext<PageTransitionContextType | undefined>(undefined);

const EXPAND_DURATION = 600; // Time for ripple to expand
const EXIT_DURATION = 300; // Time for fade out

export function PageTransitionProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [transition, setTransition] = useState<TransitionState>({
        phase: "idle",
        targetPath: null,
        origin: null,
        color: "#000000",
    });
    const [lastPath, setLastPath] = useState(pathname);

    // Watch for path changes to trigger exit animation
    useEffect(() => {
        if (pathname !== lastPath && transition.phase === "covering") {
            // Page has changed, start exit animation
            setTransition(prev => ({ ...prev, phase: "exiting" }));
            setTimeout(() => {
                setTransition({
                    phase: "idle",
                    targetPath: null,
                    origin: null,
                    color: "#000000",
                });
            }, EXIT_DURATION);
        }
        setLastPath(pathname);
    }, [pathname, lastPath, transition.phase]);

    const startTransition = useCallback((path: string, origin: { x: number; y: number }, color: string = "#000000") => {
        // Start expanding phase
        setTransition({
            phase: "expanding",
            targetPath: path,
            origin,
            color,
        });

        // After expansion, switch to covering phase and navigate
        setTimeout(() => {
            setTransition(prev => ({ ...prev, phase: "covering" }));
            router.push(path);
        }, EXPAND_DURATION);
    }, [router]);

    return (
        <PageTransitionContext.Provider value={{ transition, startTransition }}>
            {children}
            <RippleOverlay transition={transition} />
        </PageTransitionContext.Provider>
    );
}

export function usePageTransition() {
    const context = useContext(PageTransitionContext);
    if (context === undefined) {
        throw new Error("usePageTransition must be used within a PageTransitionProvider");
    }
    return context;
}

function RippleOverlay({ transition }: { transition: TransitionState }) {
    const [maxDistance, setMaxDistance] = useState(0);

    useEffect(() => {
        if (transition.origin && typeof window !== "undefined") {
            const { x, y } = transition.origin;
            const dist = Math.sqrt(
                Math.max(x, window.innerWidth - x) ** 2 +
                Math.max(y, window.innerHeight - y) ** 2
            ) * 2.5;
            setMaxDistance(dist);
        }
    }, [transition.origin]);

    if (transition.phase === "idle" || !transition.origin) return null;

    const { x, y } = transition.origin;

    // During "covering" and "exiting", show full screen overlay
    if (transition.phase === "covering" || transition.phase === "exiting") {
        return (
            <div
                className={`fixed inset-0 z-[9999] transition-opacity ${transition.phase === "exiting" ? "opacity-0" : "opacity-100"
                    }`}
                style={{
                    backgroundColor: transition.color,
                    transitionDuration: `${EXIT_DURATION}ms`,
                }}
            />
        );
    }

    // During "expanding", show the growing circle
    return (
        <div
            className="fixed inset-0 pointer-events-none z-[9999]"
            style={{ overflow: "hidden" }}
        >
            <div
                className="absolute rounded-full animate-ripple-expand"
                style={{
                    left: x,
                    top: y,
                    width: maxDistance,
                    height: maxDistance,
                    marginLeft: -maxDistance / 2,
                    marginTop: -maxDistance / 2,
                    backgroundColor: transition.color,
                    transformOrigin: "center center",
                }}
            />
        </div>
    );
}

