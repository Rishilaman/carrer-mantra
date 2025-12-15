# Firebase Setup Guide

## Frontend Setup (Already Done ✅)

Your Firebase config is already added to `frontend/src/config/firebase.js`

## Backend Setup (For Admin SDK)

To use Firebase Admin SDK on the backend, you need to:

### 1. Generate Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **areer-mantra-ai**
3. Click the gear icon ⚙️ > **Project Settings**
4. Go to **Service Accounts** tab
5. Click **Generate New Private Key**
6. Download the JSON file

### 2. Update Backend .env File

Open `backend/.env` and update these values from the downloaded JSON:

```env
FIREBASE_PROJECT_ID=areer-mantra-ai
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n[PASTE YOUR PRIVATE KEY HERE]\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@areer-mantra-ai.iam.gserviceaccount.com
```

**Important:** 
- Keep the quotes around FIREBASE_PRIVATE_KEY
- Replace `\n` with actual newlines or keep as `\\n`
- Get the client_email from the JSON file

### 3. Enable Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click **Create Database**
3. Choose **Start in test mode** (for development)
4. Select a location (closest to your users)
5. Click **Enable**

### 4. Set Firestore Rules (For Production)

Go to Firestore > Rules and update:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - only authenticated users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Suggestions collection - anyone can write, only admins can read
    match /suggestions/{suggestionId} {
      allow create: if true;
      allow read, update, delete: if false; // Only via Admin SDK
    }
  }
}
```

### 5. Enable Authentication

1. Go to **Authentication** in Firebase Console
2. Click **Get Started**
3. Enable **Email/Password** sign-in method
4. Click **Save**

## What's Integrated

✅ **Frontend:**
- Firebase Authentication (Email/Password)
- Firestore for storing user data
- Firestore for storing suggestions
- Auto-login on page refresh

✅ **Backend:**
- Firebase Admin SDK setup (needs service account key)
- Ready to verify tokens and manage users server-side

## Testing

1. Start your backend: `cd backend && npm run dev`
2. Start your frontend: `cd frontend && npm run dev`
3. Try registering a new user
4. Try logging in
5. Submit a suggestion from the footer

## Collections Created

- **users**: Stores user profile data
  - uid, email, name, createdAt

- **suggestions**: Stores user feedback
  - suggestion, email, timestamp, status

## Security Notes

⚠️ **Never commit your service account JSON or private keys to Git!**
⚠️ Add `backend/.env` to `.gitignore`
⚠️ Use environment variables in production
