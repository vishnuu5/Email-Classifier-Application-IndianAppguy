const express = require("express");
const axios = require("axios");
const router = express.Router();

router.post("/google", async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({ error: "Authorization code is required" });
    }

    console.log("[v0] Exchanging auth code for token");

    const tokenResponse = await axios.post(
      "https://oauth2.googleapis.com/token",
      {
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${process.env.FRONTEND_URL}/api/auth/callback`,
        grant_type: "authorization_code",
      }
    );

    const { access_token, refresh_token } = tokenResponse.data;

    // Get user info
    const userResponse = await axios.get(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    console.log("[v0] Auth successful for user:", userResponse.data.email);

    res.json({
      token: access_token,
      refreshToken: refresh_token,
      user: userResponse.data,
    });
  } catch (error) {
    console.error(
      "[v0] Google auth error:",
      error.response?.data || error.message
    );
    res.status(400).json({
      error:
        error.response?.data?.error_description ||
        "Failed to authenticate with Google",
    });
  }
});

router.post("/refresh", async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: "Refresh token is required" });
    }

    console.log("[v0] Refreshing access token");

    const tokenResponse = await axios.post(
      "https://oauth2.googleapis.com/token",
      {
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }
    );

    const { access_token } = tokenResponse.data;

    console.log("[v0] Token refreshed successfully");

    res.json({
      token: access_token,
    });
  } catch (error) {
    console.error(
      "[v0] Token refresh error:",
      error.response?.data || error.message
    );
    res.status(401).json({
      error: "Failed to refresh token. Please log in again.",
      code: "REFRESH_FAILED",
    });
  }
});

module.exports = router;
