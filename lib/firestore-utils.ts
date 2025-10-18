import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  increment,
} from "firebase/firestore"
import { db } from "./firebase"
import { toast } from "sonner"

// User operations
export async function createUserProfile(userId: string, userData: any) {
  await setDoc(doc(db, "users", userId), {
    ...userData,
    status: "online",
    lastSeen: serverTimestamp(),
    blockedUsers: [],
    notificationSettings: {
      messages: true,
      groups: true,
      notes: true,
    },
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  })
}

export async function getUserProfile(userId: string) {
  const docSnap = await getDoc(doc(db, "users", userId))
  return docSnap.exists() ? docSnap.data() : null
}

export async function updateUserProfile(userId: string, updates: any) {
  await updateDoc(doc(db, "users", userId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
  toast.success("Profile updated successfully")
}

// Chat operations
export async function createChat(chatData: any) {
  const docRef = await addDoc(collection(db, "chats"), {
    ...chatData,
    unreadCount: {},
    typingUsers: [],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  })
  toast.success("Chat created!")
  return docRef.id
}

export async function getChat(chatId: string) {
  const docSnap = await getDoc(doc(db, "chats", chatId))
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null
}

export async function getUserChats(userId: string) {
  const q = query(
    collection(db, "chats"),
    where("participants", "array-contains", userId),
    orderBy("updatedAt", "desc"),
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
}

export async function updateChat(chatId: string, updates: any) {
  await updateDoc(doc(db, "chats", chatId), {
    ...updates,
    updatedAt: serverTimestamp(),
  })
}

// Message operations
export async function sendMessage(chatId: string, messageData: any) {
  const docRef = await addDoc(collection(db, "chats", chatId, "messages"), {
    ...messageData,
    status: "sent",
    readBy: [messageData.senderId],
    createdAt: serverTimestamp(),
  })

  // Update chat's last message
  await updateChat(chatId, {
    lastMessage: messageData.text || "Media",
    lastMessageTime: serverTimestamp(),
    lastMessageSender: messageData.senderId,
  })

  // Increment unread count for other participants
  const chat = await getChat(chatId)
  if (chat) {
    const otherParticipants = chat.participants.filter((id: string) => id !== messageData.senderId)
    for (const participantId of otherParticipants) {
      await incrementUnreadCount(chatId, participantId)
    }
  }

  return docRef.id
}

export async function getMessages(chatId: string, limitCount = 50) {
  const q = query(collection(db, "chats", chatId, "messages"), orderBy("createdAt", "desc"), limit(limitCount))
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })).reverse()
}

// Set typing indicator
export async function setTypingStatus(chatId: string, userId: string, isTyping: boolean) {
  try {
    const chatRef = doc(db, "chats", chatId)
    if (isTyping) {
      await updateDoc(chatRef, {
        typingUsers: arrayUnion(userId),
      })
    } else {
      await updateDoc(chatRef, {
        typingUsers: arrayRemove(userId),
      })
    }
  } catch (error) {
    console.error("Error setting typing status:", error)
  }
}

// Mark messages as read
export async function markMessagesAsRead(chatId: string, userId: string) {
  try {
    const chatRef = doc(db, "chats", chatId)
    await updateDoc(chatRef, {
      [`unreadCount.${userId}`]: 0,
    })
  } catch (error) {
    console.error("Error marking messages as read:", error)
  }
}

// Increment unread count
export async function incrementUnreadCount(chatId: string, userId: string) {
  try {
    const chatRef = doc(db, "chats", chatId)
    await updateDoc(chatRef, {
      [`unreadCount.${userId}`]: increment(1),
    })
  } catch (error) {
    console.error("Error incrementing unread count:", error)
  }
}

// Mark message as read
export async function markMessageAsRead(chatId: string, messageId: string, userId: string) {
  try {
    const messageRef = doc(db, "chats", chatId, "messages", messageId)
    await updateDoc(messageRef, {
      readBy: arrayUnion(userId),
      status: "read",
    })
  } catch (error) {
    console.error("Error marking message as read:", error)
  }
}

// Update message (edit)
export async function updateMessage(chatId: string, messageId: string, newText: string) {
  try {
    const messageRef = doc(db, "chats", chatId, "messages", messageId)
    await updateDoc(messageRef, {
      text: newText,
      edited: true,
      editedAt: serverTimestamp(),
    })
    toast.success("Message updated")
  } catch (error: any) {
    toast.error("Failed to update message")
    throw error
  }
}

// Delete message
export async function deleteMessage(chatId: string, messageId: string) {
  try {
    await deleteDoc(doc(db, "chats", chatId, "messages", messageId))
    toast.success("Message deleted")
  } catch (error: any) {
    toast.error("Failed to delete message")
    throw error
  }
}

// Add reaction to message
export async function addReaction(chatId: string, messageId: string, emoji: string, userId: string) {
  try {
    const messageRef = doc(db, "chats", chatId, "messages", messageId)
    await updateDoc(messageRef, {
      [`reactions.${emoji}`]: arrayUnion(userId),
    })
  } catch (error) {
    console.error("Error adding reaction:", error)
  }
}

// Remove reaction from message
export async function removeReaction(chatId: string, messageId: string, emoji: string, userId: string) {
  try {
    const messageRef = doc(db, "chats", chatId, "messages", messageId)
    await updateDoc(messageRef, {
      [`reactions.${emoji}`]: arrayRemove(userId),
    })
  } catch (error) {
    console.error("Error removing reaction:", error)
  }
}

// Group operations
export async function createGroup(groupData: any) {
  const docRef = await addDoc(collection(db, "groups"), {
    ...groupData,
    settings: {
      allowNotifications: true,
      allowMemberAdd: true,
      ...groupData.settings,
    },
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  })
  toast.success("Group created successfully!")
  return docRef.id
}

export async function getGroup(groupId: string) {
  const docSnap = await getDoc(doc(db, "groups", groupId))
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null
}

export async function addGroupMember(groupId: string, userId: string) {
  await updateDoc(doc(db, "groups", groupId), {
    members: arrayUnion(userId),
    updatedAt: serverTimestamp(),
  })
  toast.success("Member added to group")
}

export async function removeGroupMember(groupId: string, userId: string) {
  await updateDoc(doc(db, "groups", groupId), {
    members: arrayRemove(userId),
    admins: arrayRemove(userId),
    updatedAt: serverTimestamp(),
  })
  toast.success("Member removed from group")
}

// Make user admin
export async function makeGroupAdmin(groupId: string, userId: string) {
  try {
    await updateDoc(doc(db, "groups", groupId), {
      admins: arrayUnion(userId),
      updatedAt: serverTimestamp(),
    })
    toast.success("User promoted to admin")
  } catch (error: any) {
    toast.error("Failed to make user admin")
    throw error
  }
}

// Update group info
export async function updateGroup(groupId: string, updates: any) {
  try {
    await updateDoc(doc(db, "groups", groupId), {
      ...updates,
      updatedAt: serverTimestamp(),
    })
    toast.success("Group updated successfully")
  } catch (error: any) {
    toast.error("Failed to update group")
    throw error
  }
}
