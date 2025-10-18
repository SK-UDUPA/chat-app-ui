/**
 * Firebase Storage Utilities
 * Handles media uploads, file validation, and URL generation
 */

import { ref, uploadBytes, getDownloadURL, deleteObject, uploadBytesResumable } from "firebase/storage"
import { storage } from "./firebase"
import { toast } from "sonner"

// File size limits (in bytes)
const MAX_FILE_SIZES = {
  image: 5 * 1024 * 1024, // 5MB
  video: 20 * 1024 * 1024, // 20MB
  file: 10 * 1024 * 1024, // 10MB
}

// Allowed file types
const ALLOWED_TYPES = {
  image: ["image/jpeg", "image/png", "image/gif", "image/webp"],
  video: ["video/mp4", "video/webm", "video/ogg"],
  file: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
}

/**
 * Validate file before upload
 */
export function validateFile(file: File, type: "image" | "video" | "file"): string | null {
  // Check file size
  if (file.size > MAX_FILE_SIZES[type]) {
    const maxSizeMB = MAX_FILE_SIZES[type] / (1024 * 1024)
    return `File size exceeds ${maxSizeMB}MB limit`
  }

  // Check file type
  if (!ALLOWED_TYPES[type].includes(file.type)) {
    return `Invalid file type. Allowed types: ${ALLOWED_TYPES[type].join(", ")}`
  }

  return null
}

/**
 * Upload file to Firebase Storage
 */
export async function uploadFile(
  file: File,
  path: string,
  onProgress?: (progress: number) => void,
): Promise<string> {
  try {
    const storageRef = ref(storage, path)
    
    if (onProgress) {
      // Upload with progress tracking
      const uploadTask = uploadBytesResumable(storageRef, file)
      
      return new Promise((resolve, reject) => {
        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100
            onProgress(progress)
          },
          (error) => {
            reject(error)
          },
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref)
            resolve(downloadURL)
          },
        )
      })
    } else {
      // Simple upload without progress
      await uploadBytes(storageRef, file)
      const downloadURL = await getDownloadURL(storageRef)
      return downloadURL
    }
  } catch (error: any) {
    toast.error("Failed to upload file")
    throw error
  }
}

/**
 * Upload user avatar
 */
export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const error = validateFile(file, "image")
  if (error) {
    toast.error(error)
    throw new Error(error)
  }

  const path = `avatars/${userId}/${Date.now()}_${file.name}`
  return uploadFile(file, path)
}

/**
 * Upload chat media (image or video)
 */
export async function uploadChatMedia(
  chatId: string,
  file: File,
  onProgress?: (progress: number) => void,
): Promise<{ url: string; type: "image" | "video" }> {
  const type = file.type.startsWith("image/") ? "image" : "video"
  const error = validateFile(file, type)
  
  if (error) {
    toast.error(error)
    throw new Error(error)
  }

  const path = `chats/${chatId}/${type}s/${Date.now()}_${file.name}`
  const url = await uploadFile(file, path, onProgress)
  
  return { url, type }
}

/**
 * Upload file attachment
 */
export async function uploadAttachment(
  chatId: string,
  file: File,
  onProgress?: (progress: number) => void,
): Promise<{ url: string; name: string; size: number; type: string }> {
  const error = validateFile(file, "file")
  
  if (error) {
    toast.error(error)
    throw new Error(error)
  }

  const path = `chats/${chatId}/files/${Date.now()}_${file.name}`
  const url = await uploadFile(file, path, onProgress)
  
  return {
    url,
    name: file.name,
    size: file.size,
    type: file.type,
  }
}

/**
 * Delete file from storage
 */
export async function deleteFile(fileUrl: string): Promise<void> {
  try {
    const fileRef = ref(storage, fileUrl)
    await deleteObject(fileRef)
  } catch (error) {
    console.error("Error deleting file:", error)
  }
}

/**
 * Get file metadata from URL
 */
export function getFileNameFromUrl(url: string): string {
  const parts = url.split("/")
  const fileName = parts[parts.length - 1].split("?")[0]
  return decodeURIComponent(fileName)
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"

  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
}
