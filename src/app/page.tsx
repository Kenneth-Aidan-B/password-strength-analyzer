"use client";

import { useState, useCallback } from "react";

interface PasswordResult {
  score: number;
  label: string;
  color: string;
  checks: {
    length: boolean;
    lowercase: boolean;
    uppercase: boolean;
    numbers: boolean;
    symbols: boolean;
    noCommonPatterns: boolean;
  };
  feedback: string[];
  suggestions: string[];
  timeToCrack: string;
  reused: boolean;
}

interface HistoryEntry {
  id: number;
  password_hash: string;
  label: string;
  score: number;
  created_at: string;
}

export default function Home() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [result, setResult] = useState<PasswordResult | null>(null);
  const [alternatives, setAlternatives] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(false);

  const analyze = useCallback(async (pwd: string) => {
    if (!pwd.trim()) {
      setResult(null);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pwd }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInput = useCallback((value: string) => {
    setPassword(value);
    analyze(value);
  }, [analyze]);

  const generateAlternatives = useCallback(async () => {
    const res = await fetch("/api/generate");
    const data = await res.json();
    setAlternatives(data.alternatives);
  }, []);

  const loadHistory = useCallback(async () => {
    const res = await fetch("/api/history");
    const data = await res.json();
    setHistory(data.history);
    setShowHistory((v) => !v);
  }, []);

  const copyToClipboard = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white">Password Strength Analyzer</h1>
            <p className="text-purple-200 mt-2 text-sm">Check how secure your password really is</p>
          </div>

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => handleInput(e.target.value)}
              placeholder="Enter a password..."
              className="w-full px-4 py-3 pr-20 bg-white/5 border border-white/20 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
              <button
                onClick={() => setShowPassword((v) => !v)}
                className="p-2 text-purple-300 hover:text-white transition-colors"
                title={showPassword ? "Hide" : "Show"}
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                )}
              </button>
            </div>
          </div>

          {loading && (
            <div className="mt-6 flex justify-center">
              <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {result && !loading && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-white text-lg font-semibold">Strength</span>
                <span className="text-xl font-bold" style={{ color: result.color }}>{result.label}</span>
              </div>

              <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${result.score}%`, backgroundColor: result.color }}
                />
              </div>

              <div className="flex justify-between text-sm text-purple-200">
                <span>Score: {result.score}/100</span>
                <span>Crack time: {result.timeToCrack}</span>
              </div>

              {result.reused && (
                <div className="bg-yellow-500/20 border border-yellow-500/40 text-yellow-200 px-4 py-2 rounded-lg text-sm">
                  This password has been used before. Choose a unique one.
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                {Object.entries(result.checks).map(([key, passed]) => (
                  <div key={key} className={`flex items-center gap-2 text-sm ${passed ? "text-green-300" : "text-red-300"}`}>
                    <span>{passed ? "✓" : "✗"}</span>
                    <span className="capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                  </div>
                ))}
              </div>

              {result.feedback.length > 0 && (
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-purple-200 text-xs font-semibold mb-1">Feedback</p>
                  <ul className="text-sm text-purple-100 space-y-1">
                    {result.feedback.map((f, i) => <li key={i}>• {f}</li>)}
                  </ul>
                </div>
              )}

              {result.suggestions.length > 0 && (
                <div className="bg-white/5 rounded-lg p-3">
                  <p className="text-purple-200 text-xs font-semibold mb-1">Suggestions</p>
                  <ul className="text-sm text-purple-100 space-y-1">
                    {result.suggestions.map((s, i) => <li key={i}>• {s}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {!result && !loading && password && (
            <div className="mt-6 text-center text-purple-200 text-sm">Analyzing...</div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={generateAlternatives}
              className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors text-sm font-medium"
            >
              Generate Strong Passwords
            </button>
            <button
              onClick={loadHistory}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-purple-200 rounded-lg transition-colors text-sm"
            >
              {showHistory ? "Hide" : "History"}
            </button>
          </div>

          {alternatives.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-purple-200 text-xs font-semibold">Suggested Strong Passwords</p>
              {alternatives.map((alt, i) => (
                <div
                  key={i}
                  onClick={() => copyToClipboard(alt)}
                  className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-2 text-sm text-purple-100 font-mono cursor-pointer transition-all flex items-center justify-between group"
                >
                  <span className="truncate">{alt}</span>
                  <span className="text-purple-400 group-hover:text-white text-xs ml-2 shrink-0">Copy</span>
                </div>
              ))}
            </div>
          )}

          {showHistory && history.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-purple-200 text-xs font-semibold">Password History</p>
              <div className="max-h-40 overflow-y-auto space-y-1">
                {history.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between bg-white/5 rounded px-3 py-1.5 text-sm">
                    <span className="text-purple-300 font-mono text-xs">{entry.password_hash}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-purple-400">{entry.label}</span>
                      <span className="text-xs text-purple-500">{entry.created_at}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {showHistory && history.length === 0 && (
            <div className="mt-4 text-center text-purple-300 text-sm">No password history yet</div>
          )}
        </div>

        <p className="text-center text-purple-300/50 text-xs mt-4">
          Passwords are never stored in plain text. Only a hash is saved.
        </p>
      </div>
    </div>
  );
}
