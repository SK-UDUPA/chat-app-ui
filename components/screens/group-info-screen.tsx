"use client"

import { useState } from "react"

interface Chat {
  id: string
  name: string
  avatar: string
  lastMessage: string
  timestamp: string
  isGroup?: boolean
}

interface Member {
  id: string
  name: string
  avatar: string
  role: "admin" | "member"
}

interface GroupInfoScreenProps {
  chat: Chat
  onBack: () => void
}

export default function GroupInfoScreen({ chat, onBack }: GroupInfoScreenProps) {
  const [members, setMembers] = useState<Member[]>([
    {
      id: "1",
      name: "You",
      avatar: "/user-avatar.jpg",
      role: "admin",
    },
    {
      id: "2",
      name: "Sarah Anderson",
      avatar: "/woman-avatar-1.png",
      role: "member",
    },
    {
      id: "3",
      name: "Alex Johnson",
      avatar: "/man-avatar-1.jpg",
      role: "member",
    },
    {
      id: "4",
      name: "Emma Wilson",
      avatar: "/woman-avatar-2.png",
      role: "member",
    },
  ])

  const handleRemoveMember = (memberId: string) => {
    setMembers(members.filter((m) => m.id !== memberId))
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border bg-card shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-muted rounded-full transition-colors">
            <svg className="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-foreground">Group Info</h1>
        </div>
      </div>

      {/* Group Info Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {/* Group Header */}
        <div className="flex flex-col items-center mb-8">
          <img
            src={chat.avatar || "/placeholder.svg"}
            alt={chat.name}
            className="w-24 h-24 rounded-full object-cover border-4 border-primary shadow-lg mb-4"
          />
          <h2 className="text-2xl font-bold text-foreground text-center">{chat.name}</h2>
          <p className="text-sm text-muted-foreground mt-1">{members.length} members</p>
        </div>

        {/* Group Actions */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <button className="px-4 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors shadow-sm">
            Edit Group
          </button>
          <button className="px-4 py-3 bg-destructive text-destructive-foreground font-semibold rounded-xl hover:bg-destructive/90 transition-colors shadow-sm">
            Leave Group
          </button>
        </div>

        {/* Members Section */}
        <div className="bg-card rounded-2xl p-4 shadow-sm border border-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
              </svg>
              <h3 className="font-semibold text-foreground">Members</h3>
            </div>
            <button className="p-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
              </svg>
            </button>
          </div>

          {/* Members List */}
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 bg-muted rounded-xl hover:bg-muted/80 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={member.avatar || "/placeholder.svg"}
                    alt={member.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-foreground">{member.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{member.role}</p>
                  </div>
                </div>
                {member.id !== "1" && (
                  <button
                    onClick={() => handleRemoveMember(member.id)}
                    className="p-2 hover:bg-destructive/20 rounded-full transition-colors"
                  >
                    <svg className="w-4 h-4 text-destructive" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Group Settings */}
        <div className="mt-6 bg-card rounded-2xl p-4 shadow-sm border border-border space-y-3">
          <button className="w-full text-left px-4 py-3 hover:bg-muted rounded-lg transition-colors">
            <p className="font-medium text-foreground">Notifications</p>
            <p className="text-xs text-muted-foreground">Manage alerts</p>
          </button>
          <button className="w-full text-left px-4 py-3 hover:bg-muted rounded-lg transition-colors">
            <p className="font-medium text-foreground">Media & Files</p>
            <p className="text-xs text-muted-foreground">View shared content</p>
          </button>
          <button className="w-full text-left px-4 py-3 hover:bg-muted rounded-lg transition-colors">
            <p className="font-medium text-foreground">Shared Links</p>
            <p className="text-xs text-muted-foreground">View all links</p>
          </button>
        </div>
      </div>
    </div>
  )
}
