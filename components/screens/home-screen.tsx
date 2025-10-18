"use client"

import React from "react"

import { useState } from "react"
import NotesSection from "@/components/home/notes-section"
import ChatsList from "@/components/home/chats-list"
import FloatingActionButton from "@/components/common/floating-action-button"
import { useAuth } from "@/lib/auth-context"
import { useChats } from "@/hooks/use-chats"
import { getUserProfile } from "@/lib/firestore-utils"

interface Chat {
  id: string
  name: string
  avatar: string
  lastMessage: string
  timestamp: string
  unread?: number
  isGroup?: boolean
}

interface HomeScreenProps {
  onChatSelect: (chat: Chat) => void
  onOpenProfile: () => void
}

export default function HomeScreen({ onChatSelect, onOpenProfile }: HomeScreenProps) {
  const { user } = useAuth()
  const { chats: firebaseChats, loading } = useChats(user?.uid || "")
  const [searchQuery, setSearchQuery] = useState("")
  const [userProfile, setUserProfile] = useState<any>(null)

  React.useEffect(() => {
    if (user?.uid) {
      getUserProfile(user.uid).then(setUserProfile)
    }
  }, [user?.uid])

  const chats: Chat[] = firebaseChats.map((chat: any) => ({
    id: chat.id,
    name: chat.name,
    avatar: chat.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${chat.id}`,
    lastMessage: chat.lastMessage || "No messages yet",
    timestamp: chat.lastMessageTime
      ? new Date(chat.lastMessageTime.toDate()).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Now",
    isGroup: chat.type === "group",
  }))

  const notes = [
    {
      id: "your-note",
      name: "Your Note",
      avatar: userProfile?.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid}`,
      isYourNote: true,
    },
  ]

  const filteredChats = chats.filter((chat) => chat.name.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-foreground">Messages</h1>
          <button onClick={onOpenProfile} className="p-2 hover:bg-muted rounded-full transition-colors">
            <svg className="w-5 h-5 text-foreground" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.62l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.48.1.62l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.62l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.48-.1-.62l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
            </svg>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-muted text-foreground placeholder-muted-foreground rounded-full focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
        </div>
      </div>

      {/* Notes Section */}
      <NotesSection notes={notes} />

      {/* Chats List */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-2 animate-pulse">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <p className="text-gray-600">Loading chats...</p>
          </div>
        </div>
      ) : (
        <ChatsList chats={filteredChats} onChatSelect={onChatSelect} />
      )}

      {/* Floating Action Button */}
      <FloatingActionButton />
    </div>
  )
}
