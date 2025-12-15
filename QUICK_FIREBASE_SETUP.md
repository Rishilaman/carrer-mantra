# Quick Firebase Setup - 3 Steps

Your Firebase project: **areer-mantra-ai**

## Step 1: Enable Firestore Database (2 minutes)

1. Go to: https://console.firebase.google.com/project/areer-mantra-ai/firestore
2. Click **"Create Database"**
3. Select **"Start in test mode"** (for development)
4. Choose your location (e.g., us-central)
5. Click **"Enable"**

✅ Done! Firestore is ready.

## Step 2: Enable Email/Password Authentication (1 minute)

1. Go to: https://console.firebase.google.com/project/areer-mantra-ai/authentication
2. Click **"Get Started"**
3. Click on **"Email/Password"** provider
4. Toggle **"Enable"** switch ON
5. Click **"Save"**

✅ Done! Authentication is ready.

## Step 3: Test Your App

1. Make sure both servers are running:
   - Backend: `cd backend && npm run dev`
   - Frontend: `cd frontend && npm run dev`

2. Open http://localhost:5173

3. Try to **Sign Up** with a new account:
   - Enter name, email, password
   - Click "Sign Up"
   - You should be logged in automatically

4. Check Firebase Console:
   - Go to Authentication tab - you should see your new user
   - Go to Firestore - you should see a "users" collection

5. Test the **Suggestion Form** in the footer:
   - Scroll to bottom
   - Submit a suggestion
   - Check Firestore - you should see a "suggestions" collection

## That's It! 🎉

Your app now uses Firebase for:
- ✅ User Authentication (Sign up, Login, Logout)
- ✅ User Data Storage (Firestore)
- ✅ Suggestions Storage (Firestore)

## Troubleshooting

**"Firebase: Error (auth/operation-not-allowed)"**
→ You need to enable Email/Password in Authentication settings

**"Missing or insufficient permissions"**
→ Firestore is not enabled or rules are too restrictive

**"Firebase: Error (auth/invalid-api-key)"**
→ Check your Firebase config in `frontend/src/config/firebase.js`

## Optional: Backend Admin SDK (For Advanced Features)

If you want to use Firebase Admin SDK on the backend:

1. Go to: https://console.firebase.google.com/project/areer-mantra-ai/settings/serviceaccounts
2. Click **"Generate new private key"**
3. Download the JSON file
4. Update `backend/.env` with the values from the JSON

This is optional - your app works without it!
