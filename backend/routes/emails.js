const express = require("express");
const axios = require("axios");
const { classifyEmails } = require("../utils/openai");
const router = express.Router();

function getSampleEmails() {
  return [
    {
      id: "sample1",
      threadId: "thread1",
      snippet: "Your invoice is ready for payment",
      payload: {
        headers: [
          { name: "From", value: "billing@company.com" },
          { name: "Subject", value: "Invoice #12345 Due" },
          { name: "Date", value: new Date().toISOString() },
        ],
      },
      from: "billing@company.com",
      subject: "Invoice #12345 Due",
      date: new Date().toLocaleString(),
      category: "Important",
    },
    {
      id: "sample2",
      threadId: "thread2",
      snippet: "Don't miss our biggest sale of the year!",
      payload: {
        headers: [
          { name: "From", value: "marketing@retailer.com" },
          { name: "Subject", value: "50% OFF EVERYTHING - 24 HOURS ONLY!" },
          { name: "Date", value: new Date().toISOString() },
        ],
      },
      from: "marketing@retailer.com",
      subject: "50% OFF EVERYTHING - 24 HOURS ONLY!",
      date: new Date().toLocaleString(),
      category: "Promotions",
    },
    {
      id: "sample3",
      threadId: "thread3",
      snippet: "John commented on your post",
      payload: {
        headers: [
          { name: "From", value: "notifications@social.com" },
          { name: "Subject", value: "New activity on your post" },
          { name: "Date", value: new Date().toISOString() },
        ],
      },
      from: "notifications@social.com",
      subject: "New activity on your post",
      date: new Date().toLocaleString(),
      category: "Social",
    },
    {
      id: "sample4",
      threadId: "thread4",
      snippet: "Your weekly newsletter is here",
      payload: {
        headers: [
          { name: "From", value: "news@publisher.com" },
          { name: "Subject", value: "Weekly Industry Updates" },
          { name: "Date", value: new Date().toISOString() },
        ],
      },
      from: "news@publisher.com",
      subject: "Weekly Industry Updates",
      date: new Date().toLocaleString(),
      category: "Marketing",
    },
    {
      id: "sample5",
      threadId: "thread5",
      snippet: "You've won a free vacation! Click here to claim now!",
      payload: {
        headers: [
          { name: "From", value: "prize@unknown.com" },
          { name: "Subject", value: "CONGRATULATIONS! YOU'VE WON!" },
          { name: "Date", value: new Date().toISOString() },
        ],
      },
      from: "prize@unknown.com",
      subject: "CONGRATULATIONS! YOU'VE WON!",
      date: new Date().toLocaleString(),
      category: "Spam",
    },
  ];
}

async function refreshAccessToken(refreshToken) {
  try {
    const response = await axios.post("https://oauth2.googleapis.com/token", {
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    });
    return response.data.access_token;
  } catch (error) {
    console.error("[v0] Token refresh failed:", error.message);
    throw new Error("Failed to refresh authentication token");
  }
}

router.post("/fetch", async (req, res) => {
  try {
    const { googleToken, refreshToken, openaiKey } = req.body;
    if (googleToken === "temp-token") {
      return res.json({
        emails: getSampleEmails(),
        message: "Sample emails provided (OpenAI-only flow)",
      });
    }

    if (!googleToken) {
      return res.status(400).json({
        error: "Google token is required",
      });
    }
    const useOpenAI = !!openaiKey;

    console.log(
      "Using Google token:",
      googleToken ? "Token exists" : "No token"
    );

    let accessToken = googleToken;
    let messageIds = [];

    try {
      const emailsResponse = await axios.get(
        "https://www.googleapis.com/gmail/v1/users/me/messages?maxResults=15",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      messageIds = emailsResponse.data.messages || [];
    } catch (error) {
      if (error.response?.status === 401 && refreshToken) {
        console.log("[v0] Access token expired, attempting refresh");
        try {
          accessToken = await refreshAccessToken(refreshToken);
          console.log("[v0] Token refreshed successfully");

          // Retry with new token
          const emailsResponse = await axios.get(
            "https://www.googleapis.com/gmail/v1/users/me/messages?maxResults=15",
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          );
          messageIds = emailsResponse.data.messages || [];
        } catch (refreshError) {
          return res.status(401).json({
            error: "Authentication expired. Please log in again.",
            code: "AUTH_EXPIRED",
          });
        }
      } else if (error.response?.status === 401) {
        return res.status(401).json({
          error: "Invalid or expired authentication. Please log in again.",
          code: "AUTH_INVALID",
        });
      } else {
        throw error;
      }
    }

    // Fetch full email details
    const emailPromises = messageIds.map((msg) =>
      axios.get(
        `https://www.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=full`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      )
    );

    const emailsData = await Promise.all(emailPromises);

    // Parse email data
    const emails = emailsData.map((response) => {
      const message = response.data;
      const headers = message.payload.headers;

      const getHeader = (name) => {
        const header = headers.find((h) => h.name === name);
        return header ? header.value : "";
      };

      const subject = getHeader("Subject");
      const from = getHeader("From");
      const date = getHeader("Date");

      let snippet = "";
      if (message.snippet) {
        snippet = message.snippet.substring(0, 200);
      }

      return {
        id: message.id,
        subject,
        from,
        date,
        snippet,
        category: "General",
      };
    });

    const classifiedEmails = await classifyEmails(emails, openaiKey);

    res.json({
      emails: classifiedEmails,
      count: classifiedEmails.length,
      newToken: accessToken !== googleToken ? accessToken : undefined,
    });
  } catch (error) {
    console.error(
      "Error fetching emails:",
      error.response?.data || error.message
    );

    if (error.code === "MISSING_OPENAI_KEY") {
      return res.status(400).json({
        error: "OpenAI API key is required",
        code: "MISSING_OPENAI_KEY",
      });
    }

    if (error.code === "INVALID_API_KEY") {
      return res.status(401).json({
        error: error.message,
        code: "INVALID_API_KEY",
      });
    }

    if (error.code === "INSUFFICIENT_QUOTA") {
      return res.status(402).json({
        error: error.message,
        code: "INSUFFICIENT_QUOTA",
      });
    }

    if (error.code === "RATE_LIMIT_EXCEEDED") {
      return res.status(429).json({
        error: error.message,
        code: "RATE_LIMIT_EXCEEDED",
      });
    }

    // Handle Gmail API specific errors
    if (error.response?.data?.error?.code === 403) {
      const gmailError = error.response.data.error;
      if (gmailError.message.includes("Gmail API has not been used")) {
        return res.status(403).json({
          error: "Gmail API not enabled",
          details: "Please enable Gmail API in Google Cloud Console",
          action:
            "Visit https://console.developers.google.com/apis/api/gmail.googleapis.com/overview and enable the Gmail API",
          projectId: gmailError.message.match(/project (\d+)/)?.[1],
        });
      }
    }

    res.status(500).json({
      error: "Failed to fetch emails",
      details: error.response?.data?.error?.message || error.message,
    });
  }
});

module.exports = router;
