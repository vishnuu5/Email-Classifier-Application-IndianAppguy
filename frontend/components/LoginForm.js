"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const [openaiKey, setOpenaiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleLogin = () => {
    setLoading(true);
    setError("");
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const redirectUri = `${window.location.origin}/api/auth/callback`;
    const scope =
      "openid profile email https://www.googleapis.com/auth/gmail.readonly";

    if (!clientId) {
      setError("Google Client ID is not configured");
      setLoading(false);
      return;
    }

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${encodeURIComponent(
      scope
    )}&access_type=offline`;

    console.log("[v0] Redirecting to Google OAuth:", authUrl);
    window.location.href = authUrl;
  };

  const handleOpenaiKeySubmit = (e) => {
    e.preventDefault();

    if (!openaiKey.trim()) {
      setError("Please enter your OpenAI API key");
      return;
    }
    localStorage.setItem("openaiKey", openaiKey);
    localStorage.setItem("googleToken", "temp-token");
    setError("");
    console.log("[v0] OpenAI key saved, redirecting to dashboard");

    router.push("/dashboard");
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-xl font-semibold mb-4 text-center">Sign In</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
            {error}
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Mail className="w-5 h-5" />
          {loading ? "Signing in..." : "Login with Google"}
        </button>
      </div>

      <div className="card">
        <h2 className="text-xl font-semibold mb-4 text-center">
          OpenAI API Key
        </h2>

        <form onSubmit={handleOpenaiKeySubmit} className="space-y-4">
          <div>
            <label
              htmlFor="openai-key"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Enter your OpenAI API Key
            </label>
            <input
              id="openai-key"
              type="password"
              placeholder="sk-..."
              value={openaiKey}
              onChange={(e) => setOpenaiKey(e.target.value)}
              className="input"
            />
            <p className="text-xs text-gray-500 mt-2">
              Your API key is stored locally in your browser and never sent to
              our servers.
            </p>
          </div>

          <button type="submit" className="w-full btn btn-outline">
            Continue with API Key
          </button>
        </form>
      </div>

      <div className="text-center text-sm text-gray-600">
        <p>Don't have an OpenAI API key?</p>
        <a
          href="https://platform.openai.com/api-keys"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline font-medium"
        >
          Get one here
        </a>
      </div>
    </div>
  );
}
