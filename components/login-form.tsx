"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

export default function LoginForm() {
    const { login } = useAuth();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        const success = await login(username, password);

        if (!success) {
            setError("Invalid username or password");
        }
        setIsLoading(false);
    };

    return (
        <div className="flex min-h-screen w-full bg-black">
            {/* Left side - Image */}
            <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-8">
                <div className="relative w-full max-w-md aspect-square">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-3xl blur-2xl opacity-50 animate-pulse" />
                    <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                        <img
                            src="https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/login/leftSideImage.png"
                            alt="Auralis Voice Intelligence"
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>
            </div>

            {/* Right side - Login Form */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8">
                <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col items-center">
                    {/* Logo */}
                    <div className="flex items-center gap-3 mb-8">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-blue-500 to-teal-400">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                <line x1="12" x2="12" y1="19" y2="22" />
                            </svg>
                        </div>
                        <span className="text-xl font-semibold text-white">Auralis</span>
                    </div>

                    <h2 className="text-3xl text-white font-semibold">Welcome back</h2>
                    <p className="text-sm text-zinc-400 mt-2">Sign in to access voice agents</p>

                    {error && (
                        <div className="w-full mt-6 p-3 rounded-lg bg-red-900/30 border border-red-800 text-red-400 text-sm text-center">
                            {error}
                        </div>
                    )}

                    {/* Username Input */}
                    <div className="w-full mt-8">
                        <div className="flex items-center w-full bg-zinc-900 border border-zinc-700 h-12 rounded-lg overflow-hidden px-4 gap-3 focus-within:border-zinc-500 transition-colors">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="bg-transparent text-white placeholder-zinc-500 outline-none text-sm w-full h-full"
                                required
                            />
                        </div>
                    </div>

                    {/* Password Input */}
                    <div className="w-full mt-4">
                        <div className="flex items-center w-full bg-zinc-900 border border-zinc-700 h-12 rounded-lg overflow-hidden px-4 gap-3 focus-within:border-zinc-500 transition-colors">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="bg-transparent text-white placeholder-zinc-500 outline-none text-sm w-full h-full"
                                required
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="mt-8 w-full h-12 rounded-lg text-white font-medium bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isLoading ? (
                            <>
                                <span className="relative flex h-4 w-4">
                                    <span className="animate-spin absolute inline-flex h-full w-full rounded-full border-2 border-white border-t-transparent" />
                                </span>
                                Signing in...
                            </>
                        ) : (
                            "Sign in"
                        )}
                    </button>

                    <p className="text-zinc-500 text-xs mt-6 text-center">
                        Somatic Voice Intelligence — Aware, Aligned, Alive
                    </p>
                </form>
            </div>
        </div>
    );
}