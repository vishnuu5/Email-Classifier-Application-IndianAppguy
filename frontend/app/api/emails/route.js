export async function POST(request) {
  try {
    const { googleToken, openaiKey } = await request.json();

    const backendUrl =
      process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3001";

    const response = await fetch(`${backendUrl}/emails`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        googleToken,
        openaiKey,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch emails from backend");
    }

    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    console.error("Error fetching emails:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
