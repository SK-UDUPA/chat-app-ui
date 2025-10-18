"use client"

import { useState } from "react"

export default function LandingScreen({ onEnterApp }: { onEnterApp: () => void }) {
  const [isHovering, setIsHovering] = useState(false)

  return (
    <div className="h-screen bg-gradient-to-br from-background via-background to-muted flex flex-col justify-between overflow-hidden relative">
      {/* Animated background circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>
      {/* Header with logo */}
      <div className="pt-8 px-6 flex items-center justify-center z-10 animate-fade-in">
        <div className="flex items-center gap-3 hover:scale-105 transition-transform duration-300">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center shadow-lg animate-bounce-slow">
            <svg className="w-6 h-6 text-primary-foreground" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V4l8 5 8-5v2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-foreground">ChatFlow</h1>
        </div>
      </div>

      {/* Hero content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center z-10">
        {/* Illustration placeholder */}
        <div className="mb-8 w-48 h-48 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-3xl flex items-center justify-center border-2 border-primary/30 shadow-xl hover:scale-110 hover:rotate-3 transition-all duration-500 animate-float">
          <svg className="w-24 h-24 text-primary/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </div>

        {/* Heading */}
        <h2 className="text-4xl font-bold text-foreground mb-4 text-balance animate-slide-up">
          Connect with Anyone, Anytime
        </h2>

        {/* Subheading */}
        <p className="text-lg text-muted-foreground mb-8 max-w-sm text-balance animate-slide-up delay-100">
          Fast, secure, and simple messaging. Stay connected with your friends and family in real-time.
        </p>

        {/* Features */}
        <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-12">
          <div className="flex items-start gap-3 p-4 bg-card/80 backdrop-blur-sm rounded-xl border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-slide-up delay-200">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
              <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-foreground">Instant Messaging</h3>
              <p className="text-sm text-muted-foreground">Send and receive messages instantly</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-card/80 backdrop-blur-sm rounded-xl border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-slide-up delay-300">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary/30 to-purple-500/30 flex items-center justify-center flex-shrink-0 mt-1 animate-pulse">
              <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-foreground">Group Chats</h3>
              <p className="text-sm text-muted-foreground">Create groups and chat with multiple people</p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-card/80 backdrop-blur-sm rounded-xl border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 animate-slide-up delay-400">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary/30 to-purple-500/30 flex items-center justify-center flex-shrink-0 mt-1 animate-pulse">
              <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-foreground">Share Media</h3>
              <p className="text-sm text-muted-foreground">Send photos, videos, and files easily</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Button */}
      <div className="pb-8 px-6 z-10 animate-slide-up delay-500">
        <button
          onClick={onEnterApp}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          className="w-full bg-gradient-to-r from-primary via-purple-600 to-pink-600 hover:from-primary/90 hover:via-purple-500 hover:to-pink-500 text-primary-foreground font-semibold py-4 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-2xl active:scale-95 transform hover:-translate-y-1 flex items-center justify-center gap-2 group"
        >
          <span>Start Chatting</span>
          <svg
            className={`w-5 h-5 transition-transform duration-300 ${
              isHovering ? "translate-x-1" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
        <p className="text-center text-sm text-muted-foreground mt-4 animate-pulse">Get started in seconds • No credit card required</p>
      </div>
    </div>
  )
}
