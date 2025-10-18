"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { getUserProfile, updateUserProfile } from "@/lib/firestore-utils"

interface ProfileScreenProps {
  onBack: () => void
}

export default function ProfileScreen({ onBack }: ProfileScreenProps) {
  const { user, logout } = useAuth()
  const [name, setName] = useState("")
  const [bio, setBio] = useState("")
  const [profilePicture, setProfilePicture] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (user?.uid) {
      getUserProfile(user.uid).then((profile) => {
        if (profile) {
          setName(profile.name || "")
          setBio(profile.bio || "")
          setProfilePicture(profile.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`)
        }
        setLoading(false)
      })
    }
  }, [user?.uid])

  const handleSaveChanges = async () => {
    if (!user?.uid) return

    setSaving(true)
    setError("")

    try {
      await updateUserProfile(user.uid, {
        name,
        bio,
        profilePicture,
      })
      setIsEditing(false)
    } catch (err: any) {
      setError(err.message || "Failed to save profile")
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
    } catch (err: any) {
      setError(err.message || "Failed to logout")
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-background">
        <div className="px-4 py-3 border-b border-border bg-card shadow-sm">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 hover:bg-muted rounded-full transition-colors">
              <svg className="w-5 h-5 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h1 className="text-xl font-bold text-foreground">Profile</h1>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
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
          <h1 className="text-xl font-bold text-foreground">Profile</h1>
        </div>
      </div>

      {/* Profile Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {/* Profile Picture */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <img
              src={profilePicture || "/placeholder.svg"}
              alt="Profile"
              className="w-32 h-32 rounded-full object-cover border-4 border-primary shadow-lg"
            />
            {isEditing && (
              <button className="absolute bottom-0 right-0 p-3 bg-primary text-primary-foreground rounded-full shadow-lg hover:bg-primary/90 transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Profile Info */}
        <div className="space-y-4">
          {/* Name */}
          <div className="bg-card rounded-2xl p-4 shadow-sm border border-border">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Name</label>
            {isEditing ? (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mt-2 px-3 py-2 bg-muted text-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            ) : (
              <p className="mt-2 text-lg font-semibold text-foreground">{name}</p>
            )}
          </div>

          {/* Bio */}
          <div className="bg-card rounded-2xl p-4 shadow-sm border border-border">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Bio</label>
            {isEditing ? (
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full mt-2 px-3 py-2 bg-muted text-foreground rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                rows={3}
              />
            ) : (
              <p className="mt-2 text-foreground">{bio || "No bio added yet"}</p>
            )}
          </div>

          {/* Email */}
          <div className="bg-card rounded-2xl p-4 shadow-sm border border-border">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Email</label>
            <p className="mt-2 text-foreground">{user?.email}</p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
        )}

        {/* Edit/Save Button */}
        <div className="mt-8 space-y-3">
          <button
            onClick={() => {
              if (isEditing) {
                handleSaveChanges()
              } else {
                setIsEditing(true)
              }
            }}
            disabled={saving}
            className="w-full px-4 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 disabled:bg-gray-400 transition-colors shadow-sm"
          >
            {saving ? "Saving..." : isEditing ? "Save Changes" : "Edit Profile"}
          </button>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full px-4 py-3 bg-destructive text-destructive-foreground font-semibold rounded-xl hover:bg-destructive/90 transition-colors shadow-sm flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z" />
            </svg>
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}
