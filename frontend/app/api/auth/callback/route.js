import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");

    if (!code) {
      return NextResponse.redirect(new URL("/?error=no_code", request.url));
    }

    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

    console.log("[v0] Auth callback - exchanging code for token");
    console.log("[v0] Backend URL:", backendUrl);

    const response = await fetch(`${backendUrl}/auth/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code }),
    });

    console.log("[v0] Backend response status:", response.status);

    if (!response.ok) {
      const errorData = await response.json();
      console.error("[v0] Backend error:", errorData);
      throw new Error(errorData.error || "Failed to authenticate");
    }

    const data = await response.json();
    console.log("[v0] Auth successful, redirecting to dashboard");
    const dashboardUrl = new URL("/dashboard", request.url);

    dashboardUrl.searchParams.set("googleToken", data.token);
    if (data.refreshToken) {
      dashboardUrl.searchParams.set("refreshToken", data.refreshToken);
    }

    const redirectResponse = NextResponse.redirect(dashboardUrl);

    // Also store tokens in cookies as a backup
    redirectResponse.cookies.set("googleToken", data.token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    if (data.refreshToken) {
      redirectResponse.cookies.set("refreshToken", data.refreshToken, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return redirectResponse;
  } catch (error) {
    console.error("[v0] Auth callback error:", error.message);
    const errorUrl = new URL("/", request.url);
    errorUrl.searchParams.set("error", "auth_failed");
    errorUrl.searchParams.set("message", error.message);
    return NextResponse.redirect(errorUrl);
  }
}
