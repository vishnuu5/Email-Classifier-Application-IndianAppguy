const express = require("express");
const { classifyEmails } = require("../utils/openai");
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { emails, openaiKey } = req.body;

    if (!emails || !Array.isArray(emails)) {
      return res.status(400).json({
        error: "Emails array is required",
      });
    }

    if (!openaiKey) {
      return res.status(400).json({
        error: "OpenAI API key is required",
      });
    }

    const classifiedEmails = await classifyEmails(emails, openaiKey);

    res.json({
      emails: classifiedEmails,
    });
  } catch (error) {
    console.error("Classification error:", error.message);
    res.status(500).json({
      error: "Failed to classify emails",
      details: error.message,
    });
  }
});

module.exports = router;
