"use client"

import type React from "react"
import { useState } from "react"
import { sendMessage } from "@/lib/firestore-utils"
import { useAuth } from "@/lib/auth-context"

interface MessageInputProps {
  chatId: string
  senderName: string
  senderAvatar: string
}

export function MessageInput({ chatId, senderName, senderAvatar }: MessageInputProps) {
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const { user } = useAuth()

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || !user) return

    setSending(true)
    try {
      await sendMessage(chatId, {
        text: message,
        senderId: user.uid,
        senderName,
        senderAvatar,
      })
      setMessage("")
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSendMessage} className="flex items-center gap-3 p-4 bg-white border-t border-gray-200">
      <button
        type="button"
        className="flex-shrink-0 p-2 hover:bg-gray-100 rounded-full transition-colors"
        title="Attach file"
      >
        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 19l9 2-9-18-9 18 9-2m0 0v-8m0 8l-6-4m6 4l6-4"
          />
        </svg>
      </button>

      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message..."
        className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />

      <button
        type="button"
        className="flex-shrink-0 p-2 hover:bg-gray-100 rounded-full transition-colors"
        title="Add emoji"
      >
        <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M14.828 14.828a4 4 0 01-5.656 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9 9h.01M15 9h.01"
          />
        </svg>
      </button>

      <button
        type="submit"
        disabled={sending || !message.trim()}
        className="flex-shrink-0 p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-full transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 19l9 2-9-18-9 18 9-2m0 0v-8m0 8l-6-4m6 4l6-4"
          />
        </svg>
      </button>
    </form>
  )
}
