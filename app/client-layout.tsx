"use client";

import { AuthProvider } from "@/lib/auth-context";
import { VolumeProvider } from "@/lib/volume-context";
import { AuthGuard } from "@/components/auth-guard";
import { Navbar } from "@/components/navbar";
import { useAuth } from "@/lib/auth-context";

function AppContent({ children }: { children: React.ReactNode }) {
    const { isAuthenticated } = useAuth();

    return (
        <>
            {isAuthenticated && <Navbar />}
            <main className="h-full">
                {children}
            </main>
        </>
    );
}

export function ClientLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <VolumeProvider>
                <AuthGuard>
                    <AppContent>{children}</AppContent>
                </AuthGuard>
            </VolumeProvider>
        </AuthProvider>
    );
}
