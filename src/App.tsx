import { useState } from 'react'
import { useChatStore } from './store'
import { Send, Plus, LogOut, Users, MessageCircle, Hash, Menu, X, Search } from 'lucide-react'

export default function App() {
  const {
    currentUser,
    users,
    rooms,
    messages,
    selectedRoom,
    selectedUser,
    login,
    logout,
    createRoom,
    joinRoom,
    sendMessage,
    setSelectedRoom,
    setSelectedUser,
  } = useChatStore()

  const [messageInput, setMessageInput] = useState('')
  const [loginName, setLoginName] = useState('')
  const [newRoomName, setNewRoomName] = useState('')
  const [newRoomDesc, setNewRoomDesc] = useState('')
  const [showNewRoom, setShowNewRoom] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  const handleSendMessage = () => {
    if (!messageInput.trim()) return
    sendMessage(messageInput, selectedRoom || undefined, selectedUser?.id || undefined)
    setMessageInput('')
  }

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase()))

  const filteredMessages = messages.filter(msg => {
    if (selectedRoom) return msg.room === selectedRoom
    if (selectedUser) return (
      (msg.sender === currentUser!.id && msg.recipientId === selectedUser.id) ||
      (msg.sender === selectedUser.id && msg.recipientId === currentUser!.id)
    )
    return false
  })

  const selectedRoomData = rooms.find(r => r.id === selectedRoom)

  // Login View
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-block bg-blue-600 text-white p-3 rounded-full mb-4">
              <MessageCircle size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">ChatHub</h1>
            <p className="text-gray-500 mt-2">Real-Time Chat Application</p>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (loginName.trim()) login(loginName) }} className="space-y-4">
            <input
              type="text"
              placeholder="Enter your name"
              value={loginName}
              onChange={e => setLoginName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition">
              Enter Chat
            </button>
          </form>
          <p className="text-xs text-gray-500 text-center mt-4">Demo: Use any name to login</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-0'} bg-white border-r border-gray-200 flex flex-col transition-all duration-300 overflow-hidden`}>
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h1 className="font-bold text-lg text-blue-600">ChatHub</h1>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden">
              <X size={20} />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">Logged in as {currentUser.name}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Rooms Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-gray-700 flex items-center gap-2">
                <Hash size={18} /> Rooms
              </h2>
              <button onClick={() => setShowNewRoom(!showNewRoom)} className="text-blue-600 hover:bg-blue-50 p-1 rounded">
                <Plus size={18} />
              </button>
            </div>

            {showNewRoom && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg space-y-2">
                <input
                  type="text"
                  placeholder="Room name"
                  value={newRoomName}
                  onChange={e => setNewRoomName(e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={newRoomDesc}
                  onChange={e => setNewRoomDesc(e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none"
                />
                <button
                  onClick={() => {
                    if (newRoomName.trim()) {
                      createRoom(newRoomName, newRoomDesc)
                      setNewRoomName('')
                      setNewRoomDesc('')
                      setShowNewRoom(false)
                    }
                  }}
                  className="w-full bg-blue-600 text-white py-1 rounded text-sm font-medium hover:bg-blue-700"
                >
                  Create
                </button>
              </div>
            )}

            <div className="space-y-2">
              {rooms.map(room => (
                <button
                  key={room.id}
                  onClick={() => { setSelectedRoom(room.id); joinRoom(room.id) }}
                  className={`w-full text-left px-3 py-2 rounded-lg transition ${
                    selectedRoom === room.id
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <p className="font-medium">#{room.name}</p>
                  <p className="text-xs opacity-75">{room.members.length} members</p>
                </button>
              ))}
            </div>
          </div>

          {/* Users Section */}
          <div className="border-t pt-4">
            <h2 className="font-bold text-gray-700 flex items-center gap-2 mb-3">
              <Users size={18} /> Online Users
            </h2>
            <div className="mb-3">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none"
              />
            </div>
            <div className="space-y-2">
              {filteredUsers.filter(u => u.id !== currentUser.id).map(user => (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition flex items-center gap-2 ${
                    selectedUser?.id === user.id
                      ? 'bg-purple-600 text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-xl">{user.avatar}</span>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{user.name}</p>
                    <p className={`text-xs ${selectedUser?.id === user.id ? 'opacity-75' : 'text-gray-500'}`}>
                      {user.status}
                    </p>
                  </div>
                  <div className={`h-2 w-2 rounded-full ${user.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-gray-200">
          <button
            onClick={() => logout()}
            className="w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition font-medium flex items-center justify-center gap-2"
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden">
              <Menu size={24} />
            </button>
            <div>
              {selectedRoom && selectedRoomData ? (
                <>
                  <h2 className="font-bold text-lg text-gray-800">#{selectedRoomData.name}</h2>
                  <p className="text-xs text-gray-500">{selectedRoomData.members.length} members</p>
                </>
              ) : selectedUser ? (
                <>
                  <h2 className="font-bold text-lg text-gray-800">{selectedUser.name}</h2>
                  <p className="text-xs text-gray-500">{selectedUser.status}</p>
                </>
              ) : (
                <h2 className="font-bold text-lg text-gray-800">Select a room or user</h2>
              )}
            </div>
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
          {!selectedRoom && !selectedUser ? (
            <div className="text-center py-12">
              <MessageCircle size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500 text-lg">Select a room or user to start chatting</p>
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            filteredMessages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === currentUser.id ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.sender === currentUser.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-800 border border-gray-200'
                  }`}
                >
                  {msg.sender !== currentUser.id && (
                    <p className="text-xs font-bold mb-1 opacity-75">{msg.senderName}</p>
                  )}
                  <p className="break-words">{msg.content}</p>
                  <p className={`text-xs mt-1 ${msg.sender === currentUser.id ? 'opacity-75' : 'text-gray-500'}`}>
                    {msg.timestamp}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Message Input */}
        {(selectedRoom || selectedUser) && (
          <div className="bg-white border-t border-gray-200 p-4">
            <div className="flex gap-3">
              <input
                type="text"
                placeholder="Type a message..."
                value={messageInput}
                onChange={e => setMessageInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSendMessage}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium flex items-center gap-2"
              >
                <Send size={18} /> Send
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}