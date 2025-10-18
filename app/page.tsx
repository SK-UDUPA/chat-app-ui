"use client"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import LandingScreen from "@/components/screens/landing-screen"
import LoginScreen from "@/components/screens/login-screen"
import SignupScreen from "@/components/screens/signup-screen"
import HomeScreen from "@/components/screens/home-screen"
import ChatScreen from "@/components/screens/chat-screen"
import ProfileScreen from "@/components/screens/profile-screen"
import GroupInfoScreen from "@/components/screens/group-info-screen"

type Screen = "landing" | "login" | "signup" | "home" | "chat" | "profile" | "group-info"

interface ChatData {
  id: string
  name: string
  avatar: string
  lastMessage: string
  timestamp: string
  unread?: number
  isGroup?: boolean
}

export default function App() {
  const { user, loading } = useAuth()
  const [currentScreen, setCurrentScreen] = useState<Screen>("landing")
  const [selectedChat, setSelectedChat] = useState<ChatData | null>(null)
  const [authScreen, setAuthScreen] = useState<"login" | "signup">("login")

  if (loading) {
    return (
      <div className="h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4 animate-pulse">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="h-screen bg-background overflow-hidden">
        {currentScreen === "landing" && <LandingScreen onEnterApp={() => setCurrentScreen("login")} />}
        {currentScreen === "login" && <LoginScreen onSwitchToSignup={() => setCurrentScreen("signup")} />}
        {currentScreen === "signup" && <SignupScreen onSwitchToLogin={() => setCurrentScreen("login")} />}
      </div>
    )
  }

  const handleEnterApp = () => {
    setCurrentScreen("home")
  }

  const handleChatSelect = (chat: ChatData) => {
    setSelectedChat(chat)
    setCurrentScreen("chat")
  }

  const handleBackToHome = () => {
    setCurrentScreen("home")
    setSelectedChat(null)
  }

  const handleOpenProfile = () => {
    setCurrentScreen("profile")
  }

  const handleOpenGroupInfo = () => {
    setCurrentScreen("group-info")
  }

  const handleBackFromProfile = () => {
    setCurrentScreen("home")
  }

  const handleBackFromGroupInfo = () => {
    setCurrentScreen("chat")
  }

  return (
    <div className="h-screen bg-background overflow-hidden">
      <div className="animate-fade-in">
        {currentScreen === "home" && <HomeScreen onChatSelect={handleChatSelect} onOpenProfile={handleOpenProfile} />}
        {currentScreen === "chat" && selectedChat && (
          <ChatScreen chat={selectedChat} onBack={handleBackToHome} onOpenGroupInfo={handleOpenGroupInfo} />
        )}
        {currentScreen === "profile" && <ProfileScreen onBack={handleBackFromProfile} />}
        {currentScreen === "group-info" && selectedChat && (
          <GroupInfoScreen chat={selectedChat} onBack={handleBackFromGroupInfo} />
        )}
      </div>
    </div>
  )
}
