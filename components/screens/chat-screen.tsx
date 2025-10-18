"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useMessages } from "@/hooks/use-messages"
import { getUserProfile } from "@/lib/firestore-utils"
import { MessageInput } from "@/components/chat/message-input"

interface Chat {
  id: string
  name: string
  avatar: string
  lastMessage: string
  timestamp: string
  isGroup?: boolean
}

interface ChatScreenProps {
  chat: Chat
  onBack: () => void
  onOpenGroupInfo: () => void
}

export default function ChatScreen({ chat, onBack, onOpenGroupInfo }: ChatScreenProps) {
  const { user } = useAuth()
  const { messages, loading } = useMessages(chat.id)
  const [userProfile, setUserProfile] = useState<any>(null)

  useEffect(() => {
    if (user?.uid) {
      getUserProfile(user.uid).then(setUserProfile)
    }
  }, [user?.uid])

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border bg-card shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-muted rounded-full transition-colors">
              <svg className="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex items-center gap-3">
              <img
                src={chat.avatar || "/placeholder.svg"}
                alt={chat.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <h2 className="font-semibold text-foreground">{chat.name}</h2>
                <p className="text-xs text-muted-foreground">Active now</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-muted rounded-full transition-colors">
              <svg className="w-5 h-5 text-foreground" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
              </svg>
            </button>
            <button className="p-2 hover:bg-muted rounded-full transition-colors">
              <svg className="w-5 h-5 text-foreground" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z" />
              </svg>
            </button>
            <button onClick={onOpenGroupInfo} className="p-2 hover:bg-muted rounded-full transition-colors">
              <svg className="w-5 h-5 text-foreground" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-600">Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-600">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message: any) => {
            const isUserMessage = message.senderId === user?.uid
            return (
              <div key={message.id} className={`flex ${isUserMessage ? "justify-end" : "justify-start"} gap-2`}>
                {!isUserMessage && message.senderAvatar && (
                  <img
                    src={message.senderAvatar || "/placeholder.svg"}
                    alt="Avatar"
                    className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                  />
                )}
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl shadow-sm ${
                    isUserMessage
                      ? "bg-primary text-primary-foreground rounded-br-none"
                      : "bg-muted text-foreground rounded-bl-none"
                  }`}
                >
                  {!isUserMessage && <p className="text-xs font-semibold mb-1">{message.senderName}</p>}
                  <p className="text-sm break-words">{message.text}</p>
                  <p
                    className={`text-xs mt-1 ${isUserMessage ? "text-primary-foreground/70" : "text-muted-foreground"}`}
                  >
                    {message.createdAt?.toDate?.()?.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    }) || "Now"}
                  </p>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Input Area */}
      {userProfile && (
        <MessageInput
          chatId={chat.id}
          senderName={userProfile.name || "User"}
          senderAvatar={userProfile.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`}
        />
      )}
    </div>
  )
}
