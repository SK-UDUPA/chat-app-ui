"use client"

interface Note {
  id: string
  name: string
  avatar: string
  isYourNote?: boolean
}

interface NotesSectionProps {
  notes: Note[]
}

export default function NotesSection({ notes }: NotesSectionProps) {
  return (
    <div className="px-4 py-4 border-b border-border bg-card">
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {notes.map((note) => (
          <div key={note.id} className="flex flex-col items-center gap-2 flex-shrink-0 cursor-pointer group">
            <div className="relative">
              <img
                src={note.avatar || "/placeholder.svg"}
                alt={note.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-border group-hover:border-primary transition-colors shadow-sm"
              />
              {note.isYourNote && (
                <div className="absolute bottom-0 right-0 p-1.5 bg-primary text-primary-foreground rounded-full border-2 border-card">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                  </svg>
                </div>
              )}
            </div>
            <p className="text-xs text-foreground text-center max-w-[60px] truncate">{note.name}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
