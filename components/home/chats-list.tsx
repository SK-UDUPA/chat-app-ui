"use client"

interface Chat {
  id: string
  name: string
  avatar: string
  lastMessage: string
  timestamp: string
  unread?: number
  isGroup?: boolean
}

interface ChatsListProps {
  chats: Chat[]
  onChatSelect: (chat: Chat) => void
}

export default function ChatsList({ chats, onChatSelect }: ChatsListProps) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="divide-y divide-border">
        {chats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onChatSelect(chat)}
            className="w-full px-4 py-3 hover:bg-muted transition-colors active:bg-muted/80 text-left"
          >
            <div className="flex items-center gap-3">
              <img
                src={chat.avatar || "/placeholder.svg"}
                alt={chat.name}
                className="w-14 h-14 rounded-full object-cover flex-shrink-0 shadow-sm"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-foreground truncate">{chat.name}</h3>
                  <span className="text-xs text-muted-foreground flex-shrink-0">{chat.timestamp}</span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <p className="text-sm text-muted-foreground truncate">{chat.lastMessage}</p>
                  {chat.unread && (
                    <div className="w-5 h-5 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {chat.unread}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
