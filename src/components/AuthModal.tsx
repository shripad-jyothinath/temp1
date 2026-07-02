import React, { useState } from "react";
import { X, Lock, User, KeyRound } from "lucide-react";
import { useInfluencerStore } from "@/store/useInfluencerStore";
import { toast } from "sonner";

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, loginUser } = useInfluencerStore();
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (isSignUp) {
      const usernameRegex = /^[a-zA-Z0-9_]+$/;
      if (!usernameRegex.test(username)) {
        setError("Username can only contain alphanumeric characters and underscores.");
        toast.error("Username can only contain alphanumeric characters and underscores.");
        setLoading(false);
        return;
      }
      if (username.length < 3) {
        setError("Username must be at least 3 characters.");
        toast.error("Username must be at least 3 characters.");
        setLoading(false);
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        toast.error("Password must be at least 8 characters.");
        setLoading(false);
        return;
      }
    }

    const baseApi = import.meta.env.VITE_API_URL || "http://localhost:5000";
    const url = isSignUp 
      ? `${baseApi}/api/auth/signup` 
      : `${baseApi}/api/auth/login`;

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Authentication failed.");
        toast.error(data.message || "Authentication failed.");
      } else {
        await loginUser(data.username, data.token);
        toast.success(isSignUp ? "Account created successfully!" : `Welcome back, @${data.username}!`);
        setAuthModalOpen(false);
        setUsername("");
        setPassword("");
      }
    } catch (err) {
      console.error(err);
      setError("Cannot connect to server.");
      toast.error("Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-3xl p-6 md:p-8 max-w-md w-full relative overflow-hidden shadow-2xl border border-white/20 dark:border-gray-800/40">
        
        {/* Colorful decorative background blur points */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-150 dark:hover:bg-gray-850 text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Title */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-100 dark:border-indigo-900/30">
            <KeyRound className="w-6 h-6" />
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-white leading-tight">
            {isSignUp ? "Create your account" : "Sign in to your account"}
          </h2>
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 mt-1">
            Persist your creator campaigns across all devices
          </p>
        </div>

        {/* Error Alert Box */}
        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/20 text-xs font-bold text-red-650 dark:text-red-400 text-center">
            {error}
          </div>
        )}

        {/* Input Forms */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 pl-1">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. manager"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all dark:text-white outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5 pl-1">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-950/50 text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all dark:text-white outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-sm shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isSignUp ? (
              "Sign Up"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Toggle Mode */}
        <div className="text-center mt-5 text-xs font-semibold text-gray-500 dark:text-gray-400">
          {isSignUp ? "Already have an account?" : "New to Wobb Campaign?"}{" "}
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError("");
            }}
            className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
          >
            {isSignUp ? "Sign In" : "Create Account"}
          </button>
        </div>

      </div>
    </div>
  );
}
