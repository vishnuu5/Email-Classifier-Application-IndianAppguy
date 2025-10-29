const axios = require("axios");

/**
 * Basic classification without OpenAI
 * @param {Array} emails
 * @returns {Array} - Classified emails with basic rules
 */
function basicClassifyEmails(emails) {
  return emails.map((email) => {
    const { subject, from, snippet } = email;
    const lowerSubject = subject?.toLowerCase() || "";
    const lowerFrom = from?.toLowerCase() || "";
    const lowerSnippet = snippet?.toLowerCase() || "";

    // Simple rule-based classification
    if (
      lowerFrom.includes("noreply") ||
      lowerFrom.includes("no-reply") ||
      lowerSubject.includes("unsubscribe")
    ) {
      return { ...email, category: "Marketing" };
    } else if (
      lowerSubject.includes("discount") ||
      lowerSubject.includes("sale") ||
      lowerSubject.includes("offer") ||
      lowerSubject.includes("% off")
    ) {
      return { ...email, category: "Promotions" };
    } else if (
      lowerFrom.includes("facebook") ||
      lowerFrom.includes("twitter") ||
      lowerFrom.includes("instagram") ||
      lowerFrom.includes("linkedin")
    ) {
      return { ...email, category: "Social" };
    } else if (
      lowerSubject.includes("urgent") ||
      lowerSubject.includes("important") ||
      lowerSubject.includes("action required")
    ) {
      return { ...email, category: "Important" };
    } else if (
      lowerSubject.includes("viagra") ||
      lowerSubject.includes("lottery") ||
      lowerSubject.includes("winner") ||
      lowerSubject.includes("prince")
    ) {
      return { ...email, category: "Spam" };
    } else {
      return { ...email, category: "General" };
    }
  });
}

/**
 * Classify emails using OpenAI GPT-4o
 * @param {Array} emails - Array of email objects
 * @param {string} openaiKey - OpenAI API key from user (optional)
 * @returns {Promise<Array>} - Classified emails
 */
async function classifyEmails(emails, openaiKey) {
  if (!openaiKey) {
    console.log("[v0] No OpenAI key provided, using basic classification");
    return basicClassifyEmails(emails);
  }

  try {
    const emailTexts = emails
      .map((email, index) => {
        return `Email ${index + 1}:
          Subject: ${email.subject || "No subject"}
          From: ${email.from || "Unknown sender"}
          Preview: ${email.snippet || "No preview"}
          ---`;
      })
      .join("\n\n");

    const prompt = `You are an email classification expert. Classify the following emails into one of these categories:
    - Important: Emails that are personal or work-related and require immediate attention
    - Promotions: Emails related to sales, discounts, and marketing campaigns
    - Social: Emails from social networks, friends, and family
    - Marketing: Emails related to marketing, newsletters, and notifications
    - Spam: Unwanted or unsolicited emails
    - General: If none of the above are matched

${emailTexts}

Respond with a JSON array where each object has:
{
  "index": number (1-based),
  "category": "Important" | "Promotions" | "Social" | "Marketing" | "Spam" | "General"
}

Only respond with valid JSON, no other text.`;

    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 1000,
      },
      {
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const content = response.data.choices[0].message.content;

    try {
      const classifications = JSON.parse(content);
      return emails.map((email, index) => {
        const classification = classifications.find(
          (c) => c.index === index + 1
        );
        return {
          ...email,
          category: classification ? classification.category : "General",
        };
      });
    } catch (parseError) {
      console.error("[v0] Error parsing OpenAI response:", parseError);
      return basicClassifyEmails(emails);
    }
  } catch (error) {
    console.log("[v0] OpenAI API error:", error.message);

    if (
      error.response?.status === 402 ||
      error.message.includes("quota") ||
      error.response?.data?.error?.code === "insufficient_quota"
    ) {
      console.log("[v0] OpenAI API quota exceeded, using basic classification");
    } else {
      console.log("[v0] Falling back to basic classification due to error");
    }

    return basicClassifyEmails(emails);
  }
}

module.exports = {
  classifyEmails,
  basicClassifyEmails,
};
