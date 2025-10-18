"use client"

import { useEffect, useState } from "react"
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore"
import { db } from "@/lib/firebase"

interface Chat {
  id: string
  name: string
  avatar: string
  lastMessage: string
  lastMessageTime: any
  participants: string[]
  type: "direct" | "group"
}

export function useChats(userId: string) {
  const [chats, setChats] = useState<Chat[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return

    try {
      const q = query(
        collection(db, "chats"),
        where("participants", "array-contains", userId),
        orderBy("lastMessageTime", "desc"),
      )

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const chatsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Chat[]
        setChats(chatsData)
        setLoading(false)
      })

      return () => unsubscribe()
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }, [userId])

  return { chats, loading, error }
}
