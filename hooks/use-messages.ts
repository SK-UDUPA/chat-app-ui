"use client"

import { useEffect, useState } from "react"
import { collection, onSnapshot, query, orderBy } from "firebase/firestore"
import { db } from "@/lib/firebase"

interface Message {
  id: string
  text: string
  senderId: string
  senderName: string
  senderAvatar: string
  createdAt: any
  edited?: boolean
}

export function useMessages(chatId: string) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!chatId) return

    try {
      const q = query(collection(db, "chats", chatId, "messages"), orderBy("createdAt", "asc"))

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Message[]
        setMessages(msgs)
        setLoading(false)
      })

      return () => unsubscribe()
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }, [chatId])

  return { messages, loading, error }
}
