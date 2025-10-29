"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import EmailList from "../../components/EmailList";
import CategoryFilter from "../../components/CategoryFilter";

export default function Dashboard() {
  const router = useRouter();
  const [emails, setEmails] = useState([]);
  const [filteredEmails, setFilteredEmails] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshToken, setRefreshToken] = useState("");
  const [openaiKey, setOpenaiKey] = useState("");
  const [showKeyInput, setShowKeyInput] = useState(false);

  useEffect(() => {
    // Check if token is in URL parameters (from redirect)
    const params = new URLSearchParams(window.location.search);
    const tokenFromUrl = params.get("googleToken");
    const refreshTokenFromUrl = params.get("refreshToken");

    if (tokenFromUrl) {
      console.log("[v0] Found token in URL, storing in localStorage");
      localStorage.setItem("googleToken", tokenFromUrl);
      if (refreshTokenFromUrl) {
        localStorage.setItem("refreshToken", refreshTokenFromUrl);
        setRefreshToken(refreshTokenFromUrl);
      }

      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }

    const getCookie = (name) => {
      if (typeof document === "undefined") return null;
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop().split(";").shift();
      return null;
    };

    let token = localStorage.getItem("googleToken");
    if (!token) {
      const cookieToken = getCookie("googleToken");
      if (cookieToken) {
        localStorage.setItem("googleToken", cookieToken);
        token = cookieToken;
      }
    }

    let refreshTok = localStorage.getItem("refreshToken");
    if (!refreshTok) {
      const cookieRefreshToken = getCookie("refreshToken");
      if (cookieRefreshToken) {
        localStorage.setItem("refreshToken", cookieRefreshToken);
        refreshTok = cookieRefreshToken;
      }
    }
    if (refreshTok) {
      setRefreshToken(refreshTok);
    }
    const savedOpenaiKey = localStorage.getItem("openaiKey");
    if (savedOpenaiKey) {
      setOpenaiKey(savedOpenaiKey);
    }

    // Allow access with either a valid Google token or if user has entered OpenAI key
    if (!token && !savedOpenaiKey) {
      router.replace("/");
      return;
    }

    const storedEmails = localStorage.getItem("emails");
    if (storedEmails) {
      const parsedEmails = JSON.parse(storedEmails);
      setEmails(parsedEmails);
      filterEmails(parsedEmails, "all");
    }
  }, [router]);

  const filterEmails = (emailList, category) => {
    if (category === "all") {
      setFilteredEmails(emailList);
    } else {
      const categoryLower = category.toLowerCase();
      setFilteredEmails(
        emailList.filter(
          (email) =>
            email.category && email.category.toLowerCase() === categoryLower
        )
      );
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    filterEmails(emails, category);
  };

  const handleSaveOpenaiKey = () => {
    if (!openaiKey.trim()) {
      setError("Please enter your OpenAI API key");
      return;
    }
    localStorage.setItem("openaiKey", openaiKey);
    setShowKeyInput(false);
    setError("");
  };

  const handleFetchEmails = async () => {
    if (!openaiKey) {
      console.log(
        "[v0] No OpenAI API key provided, will use basic classification"
      );
    }

    setLoading(true);
    setError("");

    try {
      const backendUrl =
        process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";
      const googleToken = localStorage.getItem("googleToken");
      const storedRefreshToken =
        localStorage.getItem("refreshToken") || refreshToken;

      console.log(
        "[v0] Using Google token:",
        googleToken ? "Token exists" : "No token found"
      );
      console.log(
        "[v0] Using refresh token:",
        storedRefreshToken ? "Token exists" : "No token found"
      );
      console.log("[v0] Fetching emails from backend:", backendUrl);

      const response = await fetch(`${backendUrl}/api/emails/fetch`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          googleToken: googleToken,
          refreshToken: storedRefreshToken,
          openaiKey: openaiKey,
        }),
      });

      console.log("[v0] Backend response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json();

        if (
          errorData.code === "AUTH_EXPIRED" ||
          errorData.code === "AUTH_INVALID"
        ) {
          setError(`${errorData.error}\n\nPlease log in again to continue.`);
          setTimeout(() => {
            localStorage.removeItem("googleToken");
            localStorage.removeItem("refreshToken");
            router.push("/");
          }, 2000);
          return;
        }

        if (errorData.code === "MISSING_OPENAI_KEY") {
          setShowKeyInput(true);
          setError("OpenAI API key is required. Please enter your key.");
          return;
        }

        if (errorData.code === "INVALID_API_KEY") {
          setError(
            `${errorData.error}\n\nPlease check your OpenAI API key and try again.`
          );
          return;
        }

        if (errorData.code === "INSUFFICIENT_QUOTA") {
          setError(errorData.error);
          return;
        }

        if (errorData.code === "RATE_LIMIT_EXCEEDED") {
          throw new Error(
            `${errorData.error}\n\nPlease wait a moment and try again.`
          );
        }

        throw new Error(errorData.error || "Failed to fetch emails");
      }

      const data = await response.json();
      console.log("[v0] Received", data.emails.length, "emails");

      if (data.newToken) {
        console.log("[v0] Updating access token from backend");
        localStorage.setItem("googleToken", data.newToken);
      }

      setEmails(data.emails);
      localStorage.setItem("emails", JSON.stringify(data.emails));
      filterEmails(data.emails, selectedCategory);
    } catch (err) {
      console.error("[v0] Error fetching emails:", err.message);
      setError(err.message || "Failed to fetch emails");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("googleToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("emails");
    localStorage.removeItem("openaiKey");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Email Classifier</h1>
          <button onClick={handleLogout} className="btn btn-secondary">
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="card mb-6 border-l-4 bg-red-50 border-red-400">
            <p className="text-red-800 whitespace-pre-wrap">{error}</p>
          </div>
        )}

        {showKeyInput && (
          <div className="card mb-6 bg-blue-50 border border-blue-200">
            <h3 className="font-semibold text-blue-900 mb-3">
              Enter OpenAI API Key
            </h3>
            <p className="text-sm text-blue-800 mb-3">
              Get your free API key at{" "}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                platform.openai.com/api-keys
              </a>
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button onClick={handleSaveOpenaiKey} className="btn btn-primary">
                Save Key
              </button>
            </div>
          </div>
        )}

        <div className="mb-6">
          <button
            onClick={handleFetchEmails}
            disabled={loading}
            className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Fetching & Classifying..." : "Fetch & Classify Emails"}
          </button>
          <p className="text-sm text-gray-600 mt-2">
            Fetches your last 15 emails and classifies them using OpenAI GPT-4o
          </p>
          {!openaiKey && (
            <p className="text-sm text-blue-600 mt-1">
              ℹ️ No OpenAI API key provided. Basic classification will be used
              instead.
            </p>
          )}
        </div>

        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          emailCounts={{
            all: emails.length,
            important: emails.filter((e) => e.category === "Important").length,
            promotions: emails.filter((e) => e.category === "Promotions")
              .length,
            social: emails.filter((e) => e.category === "Social").length,
            marketing: emails.filter((e) => e.category === "Marketing").length,
            spam: emails.filter((e) => e.category === "Spam").length,
            general: emails.filter((e) => e.category === "General").length,
          }}
        />

        <EmailList emails={filteredEmails} />
      </main>
    </div>
  );
}
