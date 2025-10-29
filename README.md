# Email Classifier Application

A full-stack web application that allows users to log in using Google OAuth, fetch their emails from Gmail, and classify them into different categories using OpenAI GPT-4o.

## Troubleshooting Guide

### Problems Faced and Solutions

1. **Authentication Flow Issue (401 Error)**

   - **Problem**: When entering the OpenAI key first, the application bypassed proper Google authentication, causing 401 errors.
   - **Solution**: Modified the authentication flow to allow direct dashboard access with an OpenAI key without requiring Google login, while still supporting the Google authentication path.

2. **OpenAI API Quota Exceeded Error (402 Payment Required)**

   - **Problem**: When using Google login, the application would fail with a 402 error if the OpenAI API quota was exceeded.
   - **Solution**: Implemented robust error handling in the OpenAI utility with a fallback to basic classification when quota issues occur.

3. **Invalid Date Display in Sample Emails**

   - **Problem**: Sample emails displayed "Invalid Date" instead of properly formatted dates.
   - **Solution**: Fixed the date formatting in the sample emails data structure by adding proper date fields.

4. **Non-functional Category Filters**

   - **Problem**: The category filters on the dashboard were not working correctly.
   - **Solution**: Made the category comparison case-insensitive so filters work properly regardless of capitalization.

5. **View Links Not Working for Sample Emails**

   - **Problem**: Clicking "View" on sample emails did not redirect to actual emails.
   - **Solution**: Replaced "View" links with a "Sample Email" label for sample emails to provide better user feedback.

6. **OpenAI Credits Issue**
   - **Problem**: When users don't have sufficient OpenAI credits, the application would show an error directing them to the billing page.
   - **Solution**: Implemented a fallback mechanism that uses basic rule-based classification when OpenAI API calls fail due to insufficient credits, allowing the application to continue functioning without interruption.

## Features

- **Google OAuth Authentication**: Secure login using Google accounts
- **Gmail Integration**: Fetch the last 15 emails from Gmail
- **AI-Powered Classification**: Classify emails into categories:
  - Important
  - Promotions
  - Social
  - Marketing
  - Spam
  - General
- **Local Storage**: Store OpenAI API key and emails in browser localStorage
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Google Cloud Project with Gmail API enabled
- OpenAI API key

## Complete Setup Instructions

### Step 1: Google Cloud Setup (Required for OAuth)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (name it "Email Classifier")
3. Enable the Gmail API:
   - Search for "Gmail API" in the search bar
   - Click "Enable"
4. Create OAuth 2.0 credentials:
   - Go to "Credentials" in the left sidebar
   - Click "Create Credentials" → "OAuth client ID"
   - Choose "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:3000/api/auth/callback` (for local development)
     - `http://localhost:3001/auth/callback` (for backend)
     - `https://yourdomain.com/api/auth/callback` (for production)
   - Copy your Client ID and Client Secret
5. **Add Test Users** (Important for unverified apps):
   - Go to "OAuth consent screen"
   - Click "Add users"
   - Add BOTH emails as test users:
     - `theindianappguy@gmail.com` (Required for submission/evaluation)
     - Your own email (for testing during development)
   - This allows both users to log in during development and testing

### Step 2: Get OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Go to "API keys" section
4. Create a new API key
5. Copy and save it securely (you'll enter it in the app)

## GitClone

```bash
https://github.com/vishnuu5/Email-Classifier-Application-IndianAppguy.git
```

### Step 3: Frontend Setup

```bash
cd frontend
npm install
```

# Create .env.local file with your Google Client ID

```bash
 .env
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_from_step_1
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

# Start the frontend development server

```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

### Step 4: Backend Setup

```bash
cd backend
npm install
```

# Create .env file with your credentials

```bash
.env
PORT=3001
NODE_ENV=development
GOOGLE_CLIENT_ID=your_google_client_id_from_step_1
GOOGLE_CLIENT_SECRET=your_google_client_secret_from_step_1
OPENAI_API_KEY=your_openai_api_key_from_step_2
FRONTEND_URL=http://localhost:3000
```

# Start the backend development server

```bash
npm run dev
```

The backend will run on `http://localhost:3001`

## Usage

1. **Login**: Click "Login with Google" and authenticate with your Google account
2. **Enter OpenAI API Key**: Paste your OpenAI API key in the input field (stored securely in localStorage)
3. **Fetch Emails**: Click "Fetch Emails" to retrieve your last 15 Gmail emails
4. **View Classifications**: The app will automatically classify your emails using GPT-4o
5. **Filter by Category**: Use the category filter to view emails by type

## API Endpoints

### Frontend API Routes

- `GET /api/auth/callback` - Google OAuth callback
- `POST /api/emails` - Fetch emails from Gmail
- `POST /api/classify` - Classify emails using OpenAI

### Backend API Routes

- `POST /auth/google` - Authenticate with Google
- `GET /emails` - Fetch emails from Gmail
- `POST /classify` - Classify emails using OpenAI

## Code Quality

- Clean, modular, and well-documented code
- Follows React and Node.js best practices
- Proper error handling and validation
- Responsive design for all devices
- Secure OAuth implementation
- No TypeScript - Pure JavaScript as required

## Technologies Used

- **Frontend**: Next.js, React, Tailwind CSS, JavaScript
- **Backend**: Express.js, Node.js
- **APIs**: Google OAuth, Gmail API, OpenAI GPT-4o
- **Storage**: Browser localStorage (no database required)

<!-- ## Deployment Guide

### Frontend Deployment (Vercel)

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com/)
3. Import your GitHub repository
4. Add environment variables:
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
   - `NEXT_PUBLIC_BACKEND_URL` (your deployed backend URL)
5. Deploy

### Backend Deployment (Railway/Render/Heroku)

**Using Railway (Recommended):**
1. Push your code to GitHub
2. Go to [Railway](https://railway.app/)
3. Create new project → Import from GitHub
4. Add environment variables from your `.env` file
5. Deploy

**Using Render:**
1. Go to [Render](https://render.com/)
2. Create new Web Service
3. Connect your GitHub repository
4. Add environment variables
5. Deploy -->

**Important**: Update `FRONTEND_URL` in backend `.env` to your deployed frontend URL

### Google OAuth for Production

1. Update redirect URIs in Google Cloud Console with your production URLs
2. Submit your app for verification if you want to remove the "unverified app" warning
3. Or continue using test users (add both theindianappguy@gmail.com and your email)

## Troubleshooting

### OAuth Issues

- Ensure redirect URIs match exactly in Google Cloud Console
- Check that test users are added for unverified apps
- Clear browser cookies and try again

### Gmail API Issues

- Verify Gmail API is enabled in Google Cloud Console
- Check that OAuth scopes include `https://www.googleapis.com/auth/gmail.readonly`
- Ensure your Google account has Gmail enabled

### OpenAI Issues

- Verify API key is correct and has available credits
- Check API usage limits in OpenAI dashboard
- Ensure you're using GPT-4o model

### CORS Issues

- Verify `FRONTEND_URL` in backend `.env` matches your frontend URL
- Check that backend is running on the correct port

## Submission Instructions

1. **Create GitHub Repository**:

```bash
   git init
   git add .
   git add README.md
   git commit -m "first commit"
   git branch -M master
   git remote add origin https://github.com/vishnuu5/Email-Classifier-Application-IndianAppguy.git
   git push -u origin master
```

2. **Share with MagicSlides**:

   - Share the GitHub repository with @theindianappguy
   - Send email to: theindianappguy@gmail.com
   - Include:
     - GitHub repository link
     - Instructions to set up and run locally
     - Any notes about the implementation

3. **Add Test User for Evaluation**:
   - In Google Cloud Console, ensure theindianappguy@gmail.com is added as a test user
   - This allows the evaluator to test the OAuth flow with their account

## License

MIT License
