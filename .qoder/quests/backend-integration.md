# Backend Integration Design Document

## 1. Overview

### 1.1 Purpose
This document defines the backend architecture for a Telegram-inspired chat application with text-based note sharing functionality. The system leverages Firebase as the primary backend infrastructure to provide real-time messaging, user authentication, media storage, and ephemeral note sharing.

### 1.2 System Goals
- Enable secure, real-time communication between users
- Support both one-to-one and group messaging
- Provide ephemeral text-based note sharing similar to social media stories
- Ensure data security and user privacy
- Scale efficiently with growing user base
- Maintain low latency for real-time features

### 1.3 Technology Foundation
- **Backend Infrastructure**: Firebase Suite (Auth, Firestore, Storage, Cloud Functions)
- **Frontend Framework**: Next.js 15 with React 19
- **Real-time Data**: Firestore real-time listeners
- **Authentication**: Firebase Authentication (Email/Password and Phone Number)
- **File Storage**: Firebase Cloud Storage
- **Serverless Functions**: Firebase Cloud Functions (Node.js)

## 2. Architecture

### 2.1 System Architecture Overview

```mermaid
graph TB
    subgraph "Client Layer"
        A[Next.js Web App]
        B[React Components]
        C[Custom Hooks]
    end
    
    subgraph "Authentication Layer"
        D[Firebase Auth]
        E[Auth Context Provider]
    end
    
    subgraph "Data Layer"
        F[Firestore Database]
        G[Firebase Storage]
        H[Real-time Listeners]
    end
    
    subgraph "Business Logic Layer"
        I[Cloud Functions]
        J[Firestore Utils]
        K[Storage Utils]
        L[Notes Utils]
    end
    
    A --> B
    B --> C
    C --> E
    E --> D
    C --> H
    H --> F
    C --> J
    J --> F
    C --> K
    K --> G
    C --> L
    L --> F
    I --> F
    I --> D
    
    style A fill:#e3f2fd
    style D fill:#fff3e0
    style F fill:#e8f5e9
    style I fill:#fce4ec
```

### 2.2 Data Flow Architecture

```mermaid
sequenceDiagram
    participant User
    participant WebApp
    participant Auth
    participant Firestore
    participant Storage
    participant CloudFn
    
    User->>WebApp: Open Application
    WebApp->>Auth: Check Auth State
    Auth-->>WebApp: User Session
    WebApp->>Firestore: Subscribe to Chats
    Firestore-->>WebApp: Real-time Updates
    
    User->>WebApp: Send Message
    WebApp->>Firestore: Write Message
    Firestore->>CloudFn: Trigger onWrite
    CloudFn->>Firestore: Update Chat Metadata
    Firestore-->>WebApp: Broadcast to Recipients
    
    User->>WebApp: Upload Media
    WebApp->>Storage: Upload File
    Storage-->>WebApp: Download URL
    WebApp->>Firestore: Save Message with URL
```

### 2.3 Component Architecture

| Layer | Components | Responsibility |
|-------|-----------|----------------|
| **Presentation** | Screens, UI Components | User interface rendering and interaction |
| **State Management** | React Hooks, Context API | Local state and global auth state |
| **Data Access** | Firestore Utils, Storage Utils, Notes Utils | Database operations and file management |
| **Real-time Sync** | Firestore Listeners (useChats, useMessages) | Live data synchronization |
| **Authentication** | Auth Context, Firebase Auth | User session management |
| **Serverless Logic** | Cloud Functions | Background tasks, notifications, data validation |

## 3. Authentication System

### 3.1 Authentication Architecture

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated
    Unauthenticated --> Authenticating: Login/Signup
    Authenticating --> Authenticated: Success
    Authenticating --> Unauthenticated: Failure
    Authenticated --> PresenceTracking: Set Online
    PresenceTracking --> Authenticated
    Authenticated --> Unauthenticated: Logout
    Authenticated --> [*]: Session Expired
```

### 3.2 Authentication Methods

| Method | Use Case | Implementation Status |
|--------|----------|----------------------|
| Email/Password | Primary authentication | Implemented |
| Phone Number | Alternative authentication | Configuration Required |
| Session Persistence | Remember user login | Implemented (Local/Session) |
| Password Reset | Account recovery | Requires Implementation |

### 3.3 Authentication Flow

**Sign-Up Process:**
1. User provides name, email, and password
2. Frontend validates input (email format, password strength)
3. Call Firebase Authentication createUserWithEmailAndPassword
4. On success, create user profile document in Firestore users collection
5. Initialize default user settings (notifications enabled, online status)
6. Generate default avatar using DiceBear API
7. Set user status to online
8. Redirect to home screen

**Login Process:**
1. User provides email and password
2. Frontend validates input
3. Call Firebase Authentication signInWithEmailAndPassword
4. On success, retrieve user profile from Firestore
5. Update user presence to online with server timestamp
6. Set up beforeunload listener to mark offline on tab close
7. Initialize real-time chat listeners

**Session Management:**
- Default persistence: Local storage (survives browser restart)
- Optional session-only persistence (cleared on browser close)
- Auto-refresh presence every 5 minutes while active
- Mark user offline on logout or window close event

### 3.4 User Profile Data Model

| Field | Type | Description | Default Value |
|-------|------|-------------|---------------|
| userId | string | Unique identifier (Firebase UID) | Auto-generated |
| name | string | Display name | User input |
| email | string | Email address | User input |
| phoneNumber | string | Phone number (optional) | null |
| bio | string | User biography | Empty string |
| profilePicture | string | Avatar URL | DiceBear generated |
| status | string | Online presence (online/offline/away) | online |
| lastSeen | timestamp | Last active timestamp | Server timestamp |
| blockedUsers | array | List of blocked user IDs | Empty array |
| notificationSettings | map | Notification preferences | All enabled |
| createdAt | timestamp | Account creation time | Server timestamp |
| updatedAt | timestamp | Last profile update | Server timestamp |

### 3.5 Presence System Design

The presence system tracks user online/offline status:

**Online Detection:**
- User marked online upon successful authentication
- Presence heartbeat sent every 5 minutes via interval timer
- Real-time status visible to all contacts

**Offline Detection:**
- User marked offline on logout
- beforeunload event triggers status update
- lastSeen timestamp updated on status change

**Limitations:**
- Firestore does not support true onDisconnect (requires Realtime Database)
- Current implementation uses client-side event listeners
- For production: Recommend Cloud Function with Realtime Database integration for accurate offline detection

## 4. Real-Time Chat System

### 4.1 Chat Architecture

```mermaid
graph LR
    A[User A] -->|Send Message| B[Firestore: messages subcollection]
    B -->|Real-time Listener| C[User B]
    B -->|Trigger| D[Cloud Function]
    D -->|Update| E[Firestore: chat metadata]
    E -->|Real-time Listener| A
    E -->|Real-time Listener| C
    D -->|Send| F[Push Notification]
```

### 4.2 Chat Data Models

**Chats Collection:**

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| chatId | string | Unique chat identifier | Auto-generated |
| type | string | Chat type (direct/group) | Yes |
| participants | array<string> | Array of user IDs | Yes |
| name | string | Chat/group name | For groups |
| avatar | string | Chat avatar URL | Optional |
| lastMessage | string | Preview of last message | Auto-updated |
| lastMessageTime | timestamp | Time of last message | Auto-updated |
| lastMessageSender | string | User ID of last sender | Auto-updated |
| unreadCount | map<string, number> | Unread count per user | Auto-managed |
| typingUsers | array<string> | Currently typing user IDs | Real-time |
| createdAt | timestamp | Chat creation time | Server timestamp |
| updatedAt | timestamp | Last activity time | Server timestamp |

**Messages Subcollection (chats/{chatId}/messages):**

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| messageId | string | Unique message identifier | Auto-generated |
| text | string | Message content | For text messages |
| senderId | string | Sender user ID | Yes |
| senderName | string | Sender display name | Yes |
| senderAvatar | string | Sender avatar URL | Yes |
| createdAt | timestamp | Message timestamp | Server timestamp |
| status | string | Delivery status (sent/delivered/read) | Auto-updated |
| readBy | array<string> | User IDs who read message | Auto-updated |
| edited | boolean | Whether message was edited | Default: false |
| editedAt | timestamp | Edit timestamp | If edited |
| reactions | map<emoji, array<userId>> | Message reactions | Optional |
| attachments | array<object> | Media/file attachments | Optional |

**Attachment Object Structure:**

| Field | Type | Description |
|-------|------|-------------|
| url | string | Storage download URL |
| type | string | Attachment type (image/video/file) |
| name | string | Original filename |
| size | number | File size in bytes |
| thumbnailUrl | string | Thumbnail URL for videos |

### 4.3 Chat Operations

**Create Direct Chat:**
1. Check if chat already exists between two users
2. If not exists, create new chat document with type: direct
3. Add both user IDs to participants array
4. Set avatar as other user's profile picture
5. Set name as other user's display name
6. Initialize empty unreadCount map
7. Return chatId for navigation

**Create Group Chat:**
1. Validate minimum 2 participants (excluding creator)
2. Create chat document with type: group
3. Add creator and selected users to participants
4. Set group name and optional avatar
5. Create corresponding group document with admin info
6. Set creator as admin in groups collection
7. Send system message announcing group creation

**Send Message:**
1. Validate user is participant of chat
2. Create message document in messages subcollection
3. Set status to sent, readBy to sender only
4. Update chat's lastMessage, lastMessageTime, lastMessageSender
5. Increment unreadCount for all other participants
6. Cloud Function handles notification delivery
7. Real-time listeners broadcast to all participants

**Typing Indicator:**
1. User starts typing: add userId to chat's typingUsers array
2. Debounce timer (3 seconds) to auto-remove if no activity
3. User stops typing or sends message: remove userId from array
4. Real-time listener displays "User is typing..." in UI
5. Show multiple users: "Alice and Bob are typing..."

**Message Read Receipts:**
1. User opens chat: mark all messages as read for that user
2. Add userId to each unread message's readBy array
3. Set message status to read if all participants have read
4. Reset user's unreadCount to 0 in chat metadata
5. Display check marks in sender UI (single check: sent, double: read)

**Edit Message:**
1. Validate user is original sender
2. Update message text field
3. Set edited flag to true
4. Record editedAt timestamp
5. Display "edited" label in UI
6. Preserve original message in audit log (optional)

**Delete Message:**
1. Validate user is original sender or group admin
2. Delete message document from subcollection
3. If was lastMessage, update chat metadata with previous message
4. Option: Soft delete (mark as deleted) vs hard delete (remove document)

### 4.4 Group Management

**Groups Collection Data Model:**

| Field | Type | Description |
|-------|------|-------------|
| groupId | string | Unique identifier |
| name | string | Group name |
| description | string | Group description |
| avatar | string | Group avatar URL |
| createdBy | string | Creator user ID |
| members | array<string> | Member user IDs |
| admins | array<string> | Admin user IDs |
| settings | map | Group settings |
| createdAt | timestamp | Creation time |
| updatedAt | timestamp | Last update time |

**Group Operations:**

**Add Member:**
1. Validate requester is admin or settings allow member additions
2. Add new userId to group's members array
3. Add new userId to corresponding chat's participants
4. Send system message: "[Admin] added [NewUser]"
5. Notify new member of addition

**Remove Member:**
1. Validate requester is admin
2. Cannot remove group creator
3. Remove userId from members and admins arrays
4. Remove userId from chat's participants
5. Send system message: "[User] left the group"

**Promote to Admin:**
1. Validate requester is admin
2. Add userId to admins array (must already be member)
3. Send system message: "[User] is now an admin"

**Update Group Info:**
1. Validate requester is admin
2. Allow updates to name, description, avatar
3. Upload new avatar to Storage if provided
4. Update group document and chat document
5. Broadcast changes via real-time listeners

### 4.5 Real-Time Synchronization Strategy

**Chat List Synchronization (useChats hook):**
- Query: All chats where current user is in participants array
- Order by: lastMessageTime descending
- Real-time listener: onSnapshot automatically updates on any chat change
- Displays: Chat preview, unread badge, last message timestamp

**Messages Synchronization (useMessages hook):**
- Query: All messages in specific chat's messages subcollection
- Order by: createdAt ascending (chronological display)
- Real-time listener: onSnapshot pushes new messages instantly
- Auto-scroll: Scroll to bottom on new message from current user

**Presence Synchronization:**
- Each user document has status field (online/offline/away)
- Real-time listeners on contacts' user documents
- Display green dot for online, gray for offline, amber for away
- Show lastSeen timestamp when offline

## 5. Media Upload System

### 5.1 Storage Architecture

```mermaid
graph TB
    A[User Selects File] --> B{Validate File}
    B -->|Invalid| C[Show Error]
    B -->|Valid| D[Upload to Storage]
    D --> E[Generate Download URL]
    E --> F[Save URL to Firestore]
    F --> G[Display in Chat]
    
    style B fill:#fff3e0
    style D fill:#e8f5e9
```

### 5.2 File Validation Rules

| File Type | Allowed Formats | Max Size | Storage Path |
|-----------|----------------|----------|-------------|
| **Images** | JPEG, PNG, GIF, WebP | 5 MB | chats/{chatId}/images/ |
| **Videos** | MP4, WebM, OGG | 20 MB | chats/{chatId}/videos/ |
| **Documents** | PDF, DOC, DOCX | 10 MB | chats/{chatId}/files/ |
| **Avatars** | JPEG, PNG, WebP | 5 MB | avatars/{userId}/ |

### 5.3 Upload Operations

**Avatar Upload:**
1. User selects image file from device
2. Validate file type (image only) and size (max 5MB)
3. Generate storage path: avatars/{userId}/{timestamp}_{filename}
4. Upload file to Firebase Storage
5. Retrieve download URL
6. Update user profile document with new profilePicture URL
7. Update existing chats' sender avatar cache (optional optimization)

**Chat Media Upload:**
1. User attaches media file in message input
2. Validate file type and size based on media type
3. Show upload progress bar using uploadBytesResumable
4. Generate storage path: chats/{chatId}/{type}s/{timestamp}_{filename}
5. Upload file with progress tracking
6. On completion, get download URL
7. Create message document with attachment metadata
8. Display media inline in chat UI

**File Attachment Upload:**
1. Validate file type (PDF, DOC, DOCX) and size (max 10MB)
2. Upload to chats/{chatId}/files/ path
3. Store metadata: url, name, size, type
4. Display as downloadable link with file icon and size
5. Support click-to-download functionality

### 5.4 Storage Optimization Strategies

**File Naming Convention:**
- Include timestamp to prevent naming conflicts
- Preserve original filename for user reference
- Format: {timestamp}_{originalName}

**Thumbnail Generation (Future Enhancement):**
- Use Cloud Function to generate thumbnails for images
- Create WebP versions for faster loading
- Store thumbnails in separate thumbnails/ directory
- Lazy load full resolution on user click

**Storage Cleanup:**
- Implement Cloud Function to delete media when message is deleted
- Track file references in Firestore to prevent orphaned files
- Periodic cleanup job for unreferenced storage files

**Progress Tracking:**
- Use uploadBytesResumable for files over 1MB
- Display percentage progress in UI
- Allow user to cancel upload mid-flight
- Show error message on upload failure with retry option

### 5.5 Security Considerations

**Storage Security Rules:**
- Users can upload to their own avatar directory
- Users can upload to chats where they are participants
- All users can read public avatars
- Only chat participants can read chat media
- Validate file size and type on server-side (Cloud Functions)

**Content Validation:**
- Client-side validation for immediate user feedback
- Server-side validation in Cloud Functions for security
- Block executable files and scripts
- Implement virus scanning for uploaded files (third-party integration)

## 6. Note Sharing System

### 6.1 Notes Architecture

```mermaid
sequenceDiagram
    participant User
    participant WebApp
    participant Firestore
    participant CloudFn
    
    User->>WebApp: Post Note (text)
    WebApp->>Firestore: Create Note Document
    Note right of Firestore: expiresAt = now + 24h
    Firestore-->>WebApp: Note ID
    WebApp-->>User: Success Toast
    
    User->>WebApp: View Contacts' Notes
    WebApp->>Firestore: Query Active Notes
    Firestore-->>WebApp: Notes Array
    WebApp-->>User: Display Stories
    
    loop Every 5 minutes
        CloudFn->>Firestore: Query Expired Notes
        Firestore-->>CloudFn: Expired Documents
        CloudFn->>Firestore: Delete Expired Notes
    end
```

### 6.2 Notes Data Model

**Notes Collection:**

| Field | Type | Description | Example |
|-------|------|-------------|----------|
| noteId | string | Unique identifier | Auto-generated |
| userId | string | Note creator ID | uid_12345 |
| userName | string | Creator display name | John Doe |
| userAvatar | string | Creator avatar URL | https://... |
| text | string | Note content (max 280 chars) | "Having a great day!" |
| createdAt | timestamp | Creation time | 2025-01-01T10:00:00 |
| expiresAt | timestamp | Expiration time (createdAt + 24h) | 2025-01-02T10:00:00 |
| viewedBy | array<string> | User IDs who viewed | [uid_67890, uid_11111] |

### 6.3 Notes Operations

**Post Note:**
1. Validate text is not empty and under 280 characters
2. Calculate expiration time: current timestamp + 24 hours
3. Retrieve user profile for name and avatar
4. Create note document with all metadata
5. Initialize viewedBy as empty array
6. Display success toast notification
7. Note appears in user's own note list immediately

**View Contacts' Notes:**
1. Retrieve list of user's contacts (users they have chats with)
2. Query notes collection where:
   - userId in contactIds array
   - expiresAt > current timestamp
3. Order by expiresAt ascending (oldest expires first)
4. Display as story circles at top of home screen
5. Show ring around avatar for unviewed notes

**Mark Note Viewed:**
1. User taps on note circle to view
2. Add current userId to note's viewedBy array
3. Update ring UI to indicate viewed
4. Creator can see view count in their note analytics

**Delete Note:**
1. Validate requester is note creator
2. Delete note document from Firestore
3. Remove from UI immediately
4. Display confirmation toast
5. Early deletion before 24-hour expiry

**Automatic Expiration (Cloud Function):**
1. Scheduled function runs every 5 minutes
2. Query notes where expiresAt <= current timestamp
3. Batch delete expired notes (max 500 per batch)
4. Log deletion count for monitoring
5. Clients automatically remove via real-time listeners

### 6.4 Notes UI Design Strategy

**Display Format:**
- Story circles at top of home screen (horizontal scroll)
- Unviewed notes: Gradient ring around avatar
- Viewed notes: Gray ring around avatar
- User's own note: "Your Story" with + icon to add
- Tap circle to view full-screen note overlay

**Note Composition:**
- Modal overlay with text input
- Character counter (280 max)
- Preview of how note will appear
- Post button with loading state
- Cancel option to discard

**Note Viewing:**
- Full-screen overlay with gradient background
- Large text display centered
- Creator name and avatar at top
- Time remaining indicator (e.g., "8h left")
- Swipe left/right to navigate between notes
- Tap to dismiss

### 6.5 Notes Analytics

**View Tracking:**
- Creator can see who viewed their note
- Display viewer avatars in grid
- Show total view count badge
- List viewers with timestamp of view

**Time Remaining:**
- Calculate remaining time: expiresAt - current time
- Display in human-readable format: "5h 32m left"
- Update countdown every minute
- Show "Expired" when time runs out

## 7. Profile Management

### 7.1 Profile Operations

**View Own Profile:**
1. Auth context provides current user object
2. Retrieve full profile from Firestore users collection
3. Display editable fields: name, bio, avatar
4. Show read-only fields: email, join date, user ID
5. Provide logout button

**Update Profile:**
1. User modifies name or bio in edit mode
2. Validate input (name min 2 chars, bio max 500 chars)
3. Update user document in Firestore
4. Update updatedAt timestamp
5. Display success toast
6. Refresh UI with new data

**Update Avatar:**
1. User selects new image file
2. Validate image format and size
3. Upload to Firebase Storage (avatars/{userId}/)
4. Delete old avatar file if exists
5. Update profilePicture URL in user document
6. Update all chat caches with new avatar (background task)

**View Other User's Profile:**
1. Tap on user avatar in chat or member list
2. Retrieve public profile data from Firestore
3. Display: name, avatar, bio, online status
4. Hide private information: email, phone, settings
5. Provide options: Start Chat, Block User

### 7.2 Presence Tracking

**Status Types:**

| Status | Meaning | Trigger |
|--------|---------|----------|
| online | User is active | Login, periodic heartbeat |
| offline | User is not active | Logout, window close |
| away | User is idle | No activity for 10 minutes |

**Presence Update Flow:**
1. User authenticates: Set status to online
2. Every 5 minutes: Send heartbeat to update lastSeen
3. User logs out: Set status to offline
4. Browser closes: beforeunload event sets offline
5. Idle detection: No user interaction for 10 min sets away

**Limitations and Production Recommendations:**
- Current implementation uses client-side listeners
- Not 100% reliable for crash/network loss scenarios
- **Recommended**: Integrate Firebase Realtime Database for true onDisconnect
- **Alternative**: Cloud Function checks lastSeen every minute, marks offline if > 6 minutes

## 8. Search Functionality

### 8.1 User Search

**Search Strategy:**
1. User enters search query in search bar
2. Query Firestore users collection where:
   - name starts with query (case-insensitive)
   - OR email starts with query
3. Limit results to 20
4. Display results with avatar, name, and email
5. Tap result to view profile or start chat

**Search Limitations:**
- Firestore does not support full-text search natively
- startsWith queries require specific indexing
- For production: Integrate Algolia or Elasticsearch for advanced search

**Workaround for Case-Insensitive Search:**
- Store lowercase version of name and email in separate fields
- Query on nameLowercase and emailLowercase
- Update these fields on profile creation and update

### 8.2 Message Search (Future Enhancement)

**Approach:**
1. User enters search query in chat
2. Query messages subcollection where text contains query
3. Firestore limitation: No contains operator
4. **Solution**: Use Cloud Function to index messages in Algolia
5. Search Algolia index for matching messages
6. Return message IDs and scroll to message in chat

**Alternative Client-Side Search:**
1. Load all messages for current chat into memory
2. Filter messages array by text content
3. Highlight matching messages in chat view
4. Works for individual chats but not global search

### 8.3 Chat Search

**Search by Chat Name:**
1. Query chats collection where name contains search term
2. Filter by participants including current user
3. Display matching chats in search results
4. Tap to navigate to chat screen

## 9. Settings & Privacy

### 9.1 Notification Settings

**Notification Preferences Data Model:**

| Setting | Type | Description | Default |
|---------|------|-------------|----------|
| messages | boolean | Notify on new messages | true |
| groups | boolean | Notify on group activity | true |
| notes | boolean | Notify on new notes | true |
| mentions | boolean | Notify on @mentions | true |
| sounds | boolean | Play notification sounds | true |

**Update Notification Settings:**
1. User toggles setting in preferences screen
2. Update user document's notificationSettings map
3. Cloud Functions check these settings before sending notifications
4. Client-side also respects settings for in-app notifications

### 9.2 Privacy Controls

**Block User:**
1. User selects "Block" from profile or chat menu
2. Add blocked userId to current user's blockedUsers array
3. Hide all chats with blocked user
4. Prevent blocked user from sending new messages
5. Blocked user sees messages as "delivered" but never "read"
6. Display blocked users list in settings for unblocking

**Unblock User:**
1. Navigate to blocked users list in settings
2. Tap unblock button
3. Remove userId from blockedUsers array
4. Restore chat visibility
5. Allow new messages from unblocked user

**Block Enforcement:**
- Firestore security rules check blockedUsers array
- Deny write access if sender is in recipient's blockedUsers
- Cloud Functions filter out blocked users from notifications
- UI hides blocked users from search results

### 9.3 Session Management

**Logout:**
1. User taps logout button
2. Update user status to offline
3. Update lastSeen timestamp
4. Call Firebase Auth signOut()
5. Clear local state and cached data
6. Redirect to login screen
7. Unsubscribe from all real-time listeners

**Session Persistence Options:**

| Mode | Behavior | Use Case |
|------|----------|----------|
| Local | Persists across browser restarts | Default for desktop |
| Session | Cleared when browser closes | Shared/public devices |
| None | User must login on every page refresh | High-security scenarios |

**Change Persistence Mode:**
1. User selects mode in login screen
2. Call setPersistence before authentication
3. Mode applies to current and future sessions
4. Display info tooltip explaining each mode

## 10. Cloud Functions Architecture

### 10.1 Function Deployment Strategy

**Recommended Cloud Functions:**

| Function Name | Trigger | Purpose |
|---------------|---------|----------|
| onMessageCreate | Firestore onCreate (messages) | Update chat metadata, send notifications |
| onNoteExpire | Scheduled (every 5 min) | Delete expired notes |
| onUserPresence | Firestore onUpdate (users) | Track presence changes |
| onFileUpload | Storage onFinalize | Generate thumbnails, validate files |
| sendNotification | Callable | Send push notifications to users |
| searchUsers | Callable | Advanced user search with Algolia |

### 10.2 Message Creation Function

**Trigger:** Firestore onCreate on chats/{chatId}/messages/{messageId}

**Function Logic:**
1. Extract message data and chat metadata
2. Update parent chat document:
   - lastMessage preview (truncate to 50 chars)
   - lastMessageTime (server timestamp)
   - lastMessageSender (senderId)
3. Increment unreadCount for all participants except sender
4. Retrieve recipient user documents
5. Check each recipient's notification settings
6. For enabled users, send push notification via FCM
7. Log notification delivery status

**Error Handling:**
- Catch and log any Firestore write errors
- Retry failed notification sends (max 3 attempts)
- Alert admin if critical failure occurs

### 10.3 Note Expiration Function

**Trigger:** Cloud Scheduler (every 5 minutes)

**Function Logic:**
1. Query notes collection where expiresAt <= current timestamp
2. Batch delete up to 500 expired notes per execution
3. If more than 500, schedule immediate re-run
4. Log deletion count to Cloud Logging
5. Monitor for performance issues

**Optimization:**
- Use batch writes to delete multiple documents efficiently
- Limit query to reasonable batch size to avoid timeouts
- Index expiresAt field for fast query performance

### 10.4 Push Notification Function

**Trigger:** Callable function or invoked by onMessageCreate

**Function Logic:**
1. Receive recipient userId and notification payload
2. Retrieve user's FCM device tokens from user document
3. Check user's notification settings
4. If notifications enabled, construct notification with title, body, icon, click_action
5. Send notification via Firebase Cloud Messaging
6. Handle token refresh if device token expired
7. Remove invalid tokens from user document

### 10.5 File Upload Validation Function

**Trigger:** Storage onFinalize (when file uploaded)

**Function Logic:**
1. Extract file metadata (size, type, path) and validate requirements
2. If invalid, delete file and log warning
3. If valid image, generate thumbnail using Sharp library
4. Upload thumbnail to separate thumbnails/ path
5. Update Firestore message document with thumbnail URL

## 11. Security Architecture

### 11.1 Firestore Security Rules

Rules enforce that users can only read chats they participate in, write to their own documents, and admins can manage groups.

### 11.2 Storage Security Rules

Users can upload to their avatar directory and chat directories where they are participants. File size and type validation enforced.

### 11.3 Authentication Security

Password requirements, session security with token refresh, and account lockout after failed attempts.

## 12. Testing Strategy

### 12.1 Unit Testing

Test firestore-utils, storage-utils, notes-utils, and Cloud Functions with Firebase emulators and mocked data.

### 12.2 Integration Testing

End-to-end flows for authentication, chat, groups, media upload, and notes with multiple test users.

## 13. Monitoring & Debugging

Track metrics in Firebase Console: daily active users, document reads/writes, storage bandwidth, function errors and duration.

## 14. API Integration Reference

### 14.1 Frontend Integration Patterns

Use utility functions from lib/firestore-utils.ts, lib/storage-utils.ts, and lib/notes-utils.ts. Custom hooks: useChats, useMessages, useAuth, useToast.

### 14.2 Real-Time Data Subscription

Components subscribe to real-time listeners on mount, receive updates automatically, and unsubscribe on unmount.

## 15. Deployment Considerations

### 15.1 Environment Configuration

Development uses Firebase emulators with .env.local. Production uses .env.production with all NEXT_PUBLIC_FIREBASE_* variables configured.

### 15.2 Cloud Functions Deployment

Deploy functions with firebase deploy --only functions. Runtime: Node.js 18+, appropriate memory and timeout settings.

### 15.3 Firestore Indexes

Required composite indexes on chats (participants, lastMessageTime), messages (chatId, createdAt), notes (userId, expiresAt).

### 15.4 Scaling Considerations

Firestore auto-scales, use subcollections for hierarchy. Monitor costs and optimize queries. Enable CDN for Storage.

## 16. Future Enhancements

### 16.1 Push Notifications

Register service worker, store FCM tokens, send push via Cloud Functions on new messages.

### 16.2 Voice & Video Calls

Implement WebRTC with signaling via Firestore. Use TURN/STUN servers from Agora or Twilio.

### 16.3 Message Encryption

End-to-end encryption with key pairs, encrypt before sending, decrypt on recipient device.

### 16.4 Advanced Search

Integrate Algolia for full-text search across users, chats, and messages with filters and ranking.

### 16.5 Rich Media Support

Stickers/GIFs via GIPHY API, voice messages with waveform visualization, location sharing with embedded maps.

### 16.6 Dark Mode

Already supported via next-themes and ThemeProvider. Sync preference across devices via Firestore.

### 16.7 Emoji Reactions

Partially implemented. Enhance UI with reaction picker on long-press, display counts, and animations.
