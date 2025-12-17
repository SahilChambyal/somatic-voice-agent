"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface VolumeContextType {
    volume: number;
    setVolume: (volume: number) => void;
    isMuted: boolean;
    toggleMute: () => void;
}

const VolumeContext = createContext<VolumeContextType | undefined>(undefined);

export function VolumeProvider({ children }: { children: ReactNode }) {
    const [volume, setVolumeState] = useState(0.8);
    const [isMuted, setIsMuted] = useState(false);
    const [previousVolume, setPreviousVolume] = useState(0.8);

    useEffect(() => {
        // Load saved volume from localStorage
        const savedVolume = localStorage.getItem("somatic_volume");
        const savedMuted = localStorage.getItem("somatic_muted");
        if (savedVolume) {
            setVolumeState(parseFloat(savedVolume));
            setPreviousVolume(parseFloat(savedVolume));
        }
        if (savedMuted === "true") {
            setIsMuted(true);
        }
    }, []);

    const setVolume = (newVolume: number) => {
        const clampedVolume = Math.max(0, Math.min(1, newVolume));
        setVolumeState(clampedVolume);
        localStorage.setItem("somatic_volume", clampedVolume.toString());
        if (clampedVolume > 0) {
            setIsMuted(false);
            localStorage.setItem("somatic_muted", "false");
            setPreviousVolume(clampedVolume);
        }
    };

    const toggleMute = () => {
        if (isMuted) {
            setVolumeState(previousVolume || 0.8);
            setIsMuted(false);
            localStorage.setItem("somatic_muted", "false");
        } else {
            setPreviousVolume(volume);
            setVolumeState(0);
            setIsMuted(true);
            localStorage.setItem("somatic_muted", "true");
        }
    };

    return (
        <VolumeContext.Provider value={{ volume, setVolume, isMuted, toggleMute }}>
            {children}
        </VolumeContext.Provider>
    );
}

export function useVolume() {
    const context = useContext(VolumeContext);
    if (context === undefined) {
        throw new Error("useVolume must be used within a VolumeProvider");
    }
    return context;
}
