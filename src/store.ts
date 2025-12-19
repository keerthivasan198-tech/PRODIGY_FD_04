import { create } from 'zustand'

export interface User {
  id: string
  name: string
  status: 'online' | 'offline'
  avatar: string
}

export interface Message {
  id: string
  sender: string
  senderName: string
  content: string
  timestamp: string
  room?: string
  recipientId?: string
}

export interface ChatRoom {
  id: string
  name: string
  description: string
  members: string[]
  createdAt: string
}

interface ChatStore {
  currentUser: User | null
  users: User[]
  login: (name: string) => void
  logout: () => void
  rooms: ChatRoom[]
  createRoom: (name: string, description: string) => void
  joinRoom: (roomId: string) => void
  leaveRoom: (roomId: string) => void
  messages: Message[]
  sendMessage: (content: string, room?: string, recipientId?: string) => void
  selectedRoom: string | null
  selectedUser: User | null
  setSelectedRoom: (roomId: string | null) => void
  setSelectedUser: (user: User | null) => void
}

const MOCK_USERS: User[] = [
  { id: '1', name: 'Alice', status: 'online', avatar: '👩' },
  { id: '2', name: 'Bob', status: 'online', avatar: '👨' },
  { id: '3', name: 'Charlie', status: 'offline', avatar: '👨‍💼' },
  { id: '4', name: 'Diana', status: 'online', avatar: '👱‍♀️' },
]

const MOCK_ROOMS: ChatRoom[] = [
  { id: '1', name: 'General', description: 'General discussion', members: ['1', '2', '3', '4'], createdAt: '2024-01-01' },
  { id: '2', name: 'Tech Talk', description: 'Technology discussions', members: ['1', '2'], createdAt: '2024-01-02' },
  { id: '3', name: 'Random', description: 'Random stuff', members: ['1', '3', '4'], createdAt: '2024-01-03' },
]

export const useChatStore = create<ChatStore>((set) => ({
  currentUser: null,
  users: MOCK_USERS,
  rooms: MOCK_ROOMS,
  messages: [
    { id: '1', sender: '1', senderName: 'Alice', content: 'Hey everyone!', timestamp: '10:30 AM', room: '1' },
    { id: '2', sender: '2', senderName: 'Bob', content: 'Hi Alice!', timestamp: '10:31 AM', room: '1' },
    { id: '3', sender: '1', senderName: 'Alice', content: 'How are you all doing?', timestamp: '10:32 AM', room: '1' },
    { id: '4', sender: '2', senderName: 'Bob', content: 'All good here. Check out this new framework!', timestamp: '10:33 AM', room: '2' },
    { id: '5', sender: '1', senderName: 'Alice', content: 'Looks interesting!', timestamp: '10:34 AM', room: '2' },
  ],
  selectedRoom: '1',
  selectedUser: null,

  login: (name) => set(() => {
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      status: 'online',
      avatar: '👤'
    }
    return { currentUser: newUser }
  }),

  logout: () => set({ currentUser: null, selectedRoom: null, selectedUser: null }),

  createRoom: (name, description) => set((state) => ({
    rooms: [...state.rooms, {
      id: Math.random().toString(36).substr(2, 9),
      name,
      description,
      members: state.currentUser ? [state.currentUser.id] : [],
      createdAt: new Date().toLocaleDateString()
    }]
  })),

  joinRoom: (roomId) => set((state) => ({
    rooms: state.rooms.map(room =>
      room.id === roomId && state.currentUser && !room.members.includes(state.currentUser.id)
        ? { ...room, members: [...room.members, state.currentUser.id] }
        : room
    ),
    selectedRoom: roomId
  })),

  leaveRoom: (roomId) => set((state) => ({
    rooms: state.rooms.map(room =>
      room.id === roomId && state.currentUser
        ? { ...room, members: room.members.filter(id => id !== state.currentUser!.id) }
        : room
    ),
    selectedRoom: null
  })),

  sendMessage: (content, room, recipientId) => set((state) => ({
    messages: [...state.messages, {
      id: Math.random().toString(36).substr(2, 9),
      sender: state.currentUser!.id,
      senderName: state.currentUser!.name,
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      room,
      recipientId
    }]
  })),

  setSelectedRoom: (roomId) => set({ selectedRoom: roomId, selectedUser: null }),
  setSelectedUser: (user) => set({ selectedUser: user, selectedRoom: null }),
}))