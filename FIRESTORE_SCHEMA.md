# Firestore Database Schema

## Collections

### users
Stores user profile information.

\`\`\`
users/{userId}
├── name: string
├── email: string
├── bio: string
├── profilePicture: string (URL)
├── createdAt: timestamp
├── updatedAt: timestamp
└── status: string (online/offline/away)
\`\`\`

### chats
Stores direct message and group chat metadata.

\`\`\`
chats/{chatId}
├── name: string (for groups)
├── type: string (direct/group)
├── participants: array<string> (user IDs)
├── lastMessage: string
├── lastMessageTime: timestamp
├── lastMessageSender: string (user ID)
├── createdAt: timestamp
├── updatedAt: timestamp
├── avatar: string (URL)
└── messages/{messageId}
    ├── text: string
    ├── senderId: string
    ├── senderName: string
    ├── senderAvatar: string
    ├── createdAt: timestamp
    ├── edited: boolean
    ├── editedAt: timestamp (optional)
    └── reactions: map<string, array<string>> (emoji -> user IDs)
\`\`\`

### groups
Stores group-specific information.

\`\`\`
groups/{groupId}
├── name: string
├── description: string
├── avatar: string (URL)
├── createdBy: string (user ID)
├── members: array<string> (user IDs)
├── admins: array<string> (user IDs)
├── createdAt: timestamp
├── updatedAt: timestamp
└── settings: map
    ├── allowNotifications: boolean
    └── allowMemberAdd: boolean
\`\`\`

## Firestore Security Rules

\`\`\`
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own user profile
    match /users/{userId} {
      allow read: if request.auth.uid == userId || request.auth != null;
      allow write: if request.auth.uid == userId;
    }

    // Allow users to read chats they're part of
    match /chats/{chatId} {
      allow read: if request.auth.uid in resource.data.participants;
      allow create: if request.auth != null && request.auth.uid in request.resource.data.participants;
      allow update: if request.auth.uid in resource.data.participants;
      allow delete: if request.auth.uid in resource.data.participants;

      // Messages subcollection
      match /messages/{messageId} {
        allow read: if request.auth.uid in get(/databases/$(database)/documents/chats/$(chatId)).data.participants;
        allow create: if request.auth.uid == request.resource.data.senderId;
        allow update: if request.auth.uid == resource.data.senderId;
        allow delete: if request.auth.uid == resource.data.senderId;
      }
    }

    // Allow users to read groups they're members of
    match /groups/{groupId} {
      allow read: if request.auth.uid in resource.data.members;
      allow create: if request.auth != null;
      allow update: if request.auth.uid in resource.data.admins;
      allow delete: if request.auth.uid == resource.data.createdBy;
    }
  }
}
\`\`\`

## Setup Instructions

1. Go to Firebase Console
2. Create a new Firestore database in production mode
3. Copy the security rules above into the Firestore Rules tab
4. Create the collections: users, chats, groups
5. Add your Firebase config to environment variables
