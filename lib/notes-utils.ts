/**
 * Notes Sharing Utilities
 * Similar to Instagram Stories but text-based
 * Notes expire after 24 hours
 */

import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  arrayUnion,
} from "firebase/firestore"
import { db } from "./firebase"
import { toast } from "sonner"

export interface Note {
  id: string
  userId: string
  userName: string
  userAvatar: string
  text: string
  createdAt: Timestamp
  expiresAt: Timestamp
  viewedBy: string[]
}

/**
 * Post a new note (24-hour TTL)
 */
export async function postNote(userId: string, text: string, userProfile: any): Promise<string> {
  try {
    if (!text || text.trim().length === 0) {
      throw new Error("Note text cannot be empty")
    }

    if (text.length > 280) {
      throw new Error("Note text cannot exceed 280 characters")
    }

    const now = Timestamp.now()
    const expiresAt = Timestamp.fromMillis(now.toMillis() + 24 * 60 * 60 * 1000) // 24 hours

    const noteData = {
      userId,
      userName: userProfile.name || "Anonymous",
      userAvatar: userProfile.profilePicture || "",
      text: text.trim(),
      createdAt: now,
      expiresAt,
      viewedBy: [],
    }

    const docRef = await addDoc(collection(db, "notes"), noteData)
    toast.success("Note shared!")
    return docRef.id
  } catch (error: any) {
    toast.error(error.message || "Failed to post note")
    throw error
  }
}

/**
 * Get all active notes from user's contacts
 */
export async function getNotesForUser(userId: string, contactIds: string[]): Promise<Note[]> {
  try {
    const now = Timestamp.now()

    // Get notes from contacts that haven't expired
    const q = query(
      collection(db, "notes"),
      where("userId", "in", contactIds.length > 0 ? contactIds : [userId]), // Firestore requires non-empty array
      where("expiresAt", ">", now),
      orderBy("expiresAt", "asc"),
      orderBy("createdAt", "desc"),
    )

    const snapshot = await getDocs(q)
    const notes = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Note[]

    return notes
  } catch (error) {
    console.error("Error fetching notes:", error)
    return []
  }
}

/**
 * Get user's own notes
 */
export async function getUserNotes(userId: string): Promise<Note[]> {
  try {
    const now = Timestamp.now()

    const q = query(
      collection(db, "notes"),
      where("userId", "==", userId),
      where("expiresAt", ">", now),
      orderBy("expiresAt", "asc"),
      orderBy("createdAt", "desc"),
    )

    const snapshot = await getDocs(q)
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Note[]
  } catch (error) {
    console.error("Error fetching user notes:", error)
    return []
  }
}

/**
 * Mark note as viewed by a user
 */
export async function markNoteViewed(noteId: string, viewerId: string): Promise<void> {
  try {
    const noteRef = doc(db, "notes", noteId)
    await updateDoc(noteRef, {
      viewedBy: arrayUnion(viewerId),
    })
  } catch (error) {
    console.error("Error marking note as viewed:", error)
  }
}

/**
 * Delete a note (owner only)
 */
export async function deleteNote(noteId: string, userId: string): Promise<void> {
  try {
    const noteRef = doc(db, "notes", noteId)
    const noteSnap = await getDoc(noteRef)

    if (!noteSnap.exists()) {
      throw new Error("Note not found")
    }

    const noteData = noteSnap.data()
    if (noteData.userId !== userId) {
      throw new Error("You can only delete your own notes")
    }

    await deleteDoc(noteRef)
    toast.success("Note deleted")
  } catch (error: any) {
    toast.error(error.message || "Failed to delete note")
    throw error
  }
}

/**
 * Get note view count
 */
export async function getNoteViewCount(noteId: string): Promise<number> {
  try {
    const noteRef = doc(db, "notes", noteId)
    const noteSnap = await getDoc(noteRef)

    if (!noteSnap.exists()) return 0

    const noteData = noteSnap.data()
    return noteData.viewedBy?.length || 0
  } catch (error) {
    console.error("Error getting view count:", error)
    return 0
  }
}

/**
 * Clean up expired notes (should be run periodically)
 * In production, this should be a Cloud Function
 */
export async function cleanupExpiredNotes(): Promise<number> {
  try {
    const now = Timestamp.now()

    const q = query(collection(db, "notes"), where("expiresAt", "<=", now))

    const snapshot = await getDocs(q)
    let deletedCount = 0

    const deletePromises = snapshot.docs.map(async (docSnapshot) => {
      await deleteDoc(doc(db, "notes", docSnapshot.id))
      deletedCount++
    })

    await Promise.all(deletePromises)

    console.log(`Cleaned up ${deletedCount} expired notes`)
    return deletedCount
  } catch (error) {
    console.error("Error cleaning up expired notes:", error)
    return 0
  }
}

/**
 * Get time remaining for a note
 */
export function getTimeRemaining(expiresAt: Timestamp): string {
  const now = Date.now()
  const expiryTime = expiresAt.toMillis()
  const diff = expiryTime - now

  if (diff <= 0) return "Expired"

  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

  if (hours > 0) {
    return `${hours}h ${minutes}m left`
  }
  return `${minutes}m left`
}
