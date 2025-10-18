# Firebase Setup Guide

## Prerequisites
- Node.js 16+ installed
- A Firebase project created at https://console.firebase.google.com

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project"
3. Enter your project name (e.g., "ChatFlow")
4. Accept the terms and create the project
5. Wait for the project to be created

## Step 2: Enable Authentication

1. In Firebase Console, go to **Authentication** > **Sign-in method**
2. Enable **Email/Password** authentication
3. Click **Save**

## Step 3: Create Firestore Database

1. Go to **Firestore Database**
2. Click **Create database**
3. Select **Start in production mode**
4. Choose your preferred location
5. Click **Create**

## Step 4: Set Firestore Security Rules

1. In Firestore, go to **Rules** tab
2. Replace the default rules with the rules from `FIRESTORE_SCHEMA.md`
3. Click **Publish**

## Step 5: Get Firebase Config

1. Go to **Project Settings** (gear icon)
2. Scroll to **Your apps** section
3. Click the web icon `</>` to create a web app
4. Register the app with a name like "ChatFlow Web"
5. Copy the Firebase config object

## Step 6: Add Environment Variables

Create a `.env.local` file in your project root with your Firebase config:

\`\`\`
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
\`\`\`

Replace the values with your actual Firebase config from Step 5.

## Step 7: Install Dependencies

\`\`\`bash
npm install firebase
\`\`\`

## Step 8: Run the Application

\`\`\`bash
npm run dev
\`\`\`

Visit `http://localhost:3000` and sign up for a new account to get started!

## Database Collections

The app automatically creates these collections:

- **users** - User profiles with name, bio, email, and profile picture
- **chats** - Direct messages and group chats with participants and messages
- **groups** - Group information with members and admins

## Features

- User authentication with email/password
- Real-time chat messaging
- User profiles with editable information
- Group chat support
- Message timestamps
- Online status indicators

## Troubleshooting

### "Firebase config is not defined"
- Make sure all environment variables are set in `.env.local`
- Restart the development server after adding env vars

### "Permission denied" errors
- Check that Firestore security rules are properly set
- Ensure the user is authenticated before accessing chats

### Messages not appearing
- Check browser console for errors
- Verify Firestore database has the correct collection structure
- Ensure user is in the chat's participants array

## Next Steps

- Add image upload functionality using Firebase Storage
- Implement typing indicators
- Add message reactions and emoji support
- Create group management features
- Add push notifications
