"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import {
  type User,
  onAuthStateChanged,
  signOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from "firebase/auth"
import { doc, updateDoc, serverTimestamp, getDoc } from "firebase/firestore"
import { auth, db } from "./firebase"
import { getUserProfile } from "./firestore-utils"

interface AuthContextType {
  user: User | null
  loading: boolean
  logout: () => Promise<void>
  setPersistenceMode: (mode: "local" | "session" | "none") => Promise<void>
  userProfile: any
  updatePresence: (status: "online" | "offline" | "away") => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [userProfile, setUserProfile] = useState<any>(null)

  // Update user presence in Firestore
  const updatePresence = async (status: "online" | "offline" | "away") => {
    if (!user) return

    try {
      const userRef = doc(db, "users", user.uid)
      await updateDoc(userRef, {
        status,
        lastSeen: serverTimestamp(),
      })
    } catch (error) {
      console.error("Error updating presence:", error)
    }
  }

  // Set auth persistence mode
  const setPersistenceMode = async (mode: "local" | "session" | "none") => {
    try {
      if (mode === "local") {
        await setPersistence(auth, browserLocalPersistence)
      } else if (mode === "session") {
        await setPersistence(auth, browserSessionPersistence)
      }
    } catch (error) {
      console.error("Error setting persistence:", error)
    }
  }

  useEffect(() => {
    // Set default persistence to local
    setPersistence(auth, browserLocalPersistence)

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser)

      if (currentUser) {
        // Fetch user profile
        const profile = await getUserProfile(currentUser.uid)
        setUserProfile(profile)

        // Set user as online
        await updatePresence("online")

        // Set up presence system (offline on disconnect)
        const userRef = doc(db, "users", currentUser.uid)
        // Note: onDisconnect only works with Realtime Database, not Firestore
        // For production, consider using Cloud Functions with Realtime Database presence
        window.addEventListener("beforeunload", () => {
          updateDoc(userRef, {
            status: "offline",
            lastSeen: serverTimestamp(),
          })
        })
      }

      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // Update online status every 5 minutes
  useEffect(() => {
    if (!user) return

    const interval = setInterval(() => {
      updatePresence("online")
    }, 5 * 60 * 1000) // 5 minutes

    return () => clearInterval(interval)
  }, [user])

  const logout = async () => {
    if (user) {
      await updatePresence("offline")
    }
    await signOut(auth)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, logout, setPersistenceMode, userProfile, updatePresence }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
