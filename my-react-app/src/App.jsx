import { useState, useEffect, useRef } from 'react'

function App() {
  const [showModal, setShowModal] = useState(true)
  const [name, setName] = useState('')
  const [channel, setChannel] = useState('general')
  const [submittedName, setSubmittedName] = useState('')
  const [submittedChannel, setSubmittedChannel] = useState('')
  const [messages, setMessages] = useState([])
  const [messageInput, setMessageInput] = useState('')
  const [connectionStatus, setConnectionStatus] = useState('disconnected')
  const [userId, setUserId] = useState(null)
  
  const wsRef = useRef(null)
  const messagesEndRef = useRef(null)
  const chatContainerRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const connectWebSocket = (username, channelName) => {
    const wsUrl = `ws://localhost:8080/ws?username=${encodeURIComponent(username)}&channel=${encodeURIComponent(channelName)}`
    
    console.log('[FRONTEND-CONNECT] Attempting to connect to:', wsUrl)
    setConnectionStatus('connecting')

    const ws = new WebSocket(wsUrl)
    wsRef.current = ws

    ws.onopen = () => {
      console.log(`[FRONTEND-CONNECT] Connected to WebSocket as ${username} in channel ${channelName}`)
      setConnectionStatus('connected')
    }

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data)
      console.log('[FRONTEND-MESSAGE]', message)
      
      setMessages(prev => [...prev, message])
      
      // Capture user ID from welcome message
      if (message.type === 'user_connected' && message.user_id) {
        setUserId(message.user_id)
        console.log('[FRONTEND-USER-ID] Assigned user ID:', message.user_id)
      }
    }

    ws.onerror = (error) => {
      console.error('[FRONTEND-ERROR] WebSocket error:', error)
      setConnectionStatus('error')
    }

    ws.onclose = (event) => {
      console.log('[FRONTEND-DISCONNECT] Connection closed. Code:', event.code, 'Reason:', event.reason)
      setConnectionStatus('disconnected')
    }
  }

  const handleProceed = () => {
    if (name && channel) {
      setSubmittedName(name)
      setSubmittedChannel(channel)
      setShowModal(false)
      connectWebSocket(name, channel)
    }
  }

  const sendMessage = () => {
    if (messageInput.trim() && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: 'message',
        content: messageInput
      }
      
      console.log('[FRONTEND-SEND]', message)
      wsRef.current.send(JSON.stringify(message))
      setMessageInput('')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage()
    }
  }

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'bg-emerald-500'
      case 'connecting': return 'bg-amber-500'
      case 'error': return 'bg-red-500'
      default: return 'bg-gray-400'
    }
  }

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected': return 'Connected'
      case 'connecting': return 'Connecting...'
      case 'error': return 'Error'
      default: return 'Disconnected'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
      {showModal && (
        <div className="fixed inset-0 bg-gradient-to-br from-black/60 via-purple-900/30 to-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-white/95 backdrop-blur-xl p-6 sm:p-8 rounded-2xl shadow-2xl max-w-md w-full border border-white/20 transform transition-all">
            <div className="text-center mb-6 sm:mb-8">
              <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full mb-3 sm:mb-4 shadow-lg">
                <svg className="w-7 h-7 sm:w-8 sm:h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Join Chat</h2>
              <p className="text-sm sm:text-base text-gray-600 mt-2">Enter your details to get started</p>
            </div>
            
            <div className="space-y-4 sm:space-y-5">
              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2 ml-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleProceed()}
                  className="w-full px-4 py-2.5 sm:py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all text-gray-800 placeholder-gray-400 text-sm sm:text-base"
                  placeholder="Enter your name"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-gray-700 text-sm font-semibold mb-2 ml-1">
                  Channel
                </label>
                <input
                  type="text"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleProceed()}
                  className="w-full px-4 py-2.5 sm:py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all text-gray-800 placeholder-gray-400 text-sm sm:text-base"
                  placeholder="general"
                />
              </div>

              <button
                onClick={handleProceed}
                disabled={!name || !channel}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-3 sm:py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed disabled:shadow-none transform hover:scale-[1.02] active:scale-[0.98] text-sm sm:text-base"
              >
                Connect to Chat
              </button>
            </div>
          </div>
        </div>
      )}

      {!showModal && (
        <div className="container mx-auto max-w-5xl h-screen flex flex-col p-2 sm:p-4">
          {/* Header */}
          <div className="bg-white/80 backdrop-blur-xl rounded-t-2xl shadow-xl border border-white/20 p-3 sm:p-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent truncate">
                    Kabaw Chat
                  </h1>
                  <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 sm:mt-1 flex-wrap text-xs sm:text-sm">
                    <span className="font-medium text-gray-700 truncate max-w-[100px] sm:max-w-none">{submittedName}</span>
                    <span className="text-gray-400 hidden sm:inline">•</span>
                    <span className="text-gray-600 truncate">#{submittedChannel}</span>
                    {userId && (
                      <>
                        <span className="text-gray-400 hidden md:inline">•</span>
                        <span className="text-xs text-gray-400 font-mono hidden md:inline">{userId.substring(0, 8)}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${getStatusColor()} animate-pulse`}></div>
                <span className="text-xs sm:text-sm font-medium text-gray-700">{getStatusText()}</span>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div 
            ref={chatContainerRef}
            className="flex-1 bg-white/60 backdrop-blur-xl overflow-y-auto p-3 sm:p-6 shadow-xl border-x border-white/20"
            style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(209 213 219 / 0.15) 1px, transparent 0)', backgroundSize: '40px 40px' }}
          >
            <div className="space-y-3 sm:space-y-4 max-w-4xl mx-auto">
              {messages.length === 0 && (
                <div className="text-center py-8 sm:py-12">
                  <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full mb-3 sm:mb-4">
                    <svg className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <p className="text-gray-500 text-base sm:text-lg font-medium">No messages yet</p>
                  <p className="text-gray-400 text-xs sm:text-sm mt-1">Start the conversation!</p>
                </div>
              )}
              
              {messages.map((msg, index) => {
                const isSystem = msg.type === 'system' || msg.type === 'user_connected'
                const isOwn = msg.username === submittedName && !isSystem
                
                return (
                  <div
                    key={index}
                    className={`flex ${isSystem ? 'justify-center' : isOwn ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom duration-300`}
                  >
                    {isSystem ? (
                      <div className="bg-amber-50/80 backdrop-blur-sm border border-amber-200/50 text-amber-800 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium shadow-sm max-w-[90%] sm:max-w-none">
                        {msg.content}
                      </div>
                    ) : (
                      <div className={`max-w-[85%] sm:max-w-[75%] md:max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                        {!isOwn && (
                          <div className="flex items-center gap-2 px-3">
                            <span className="text-xs font-semibold text-gray-700 truncate">{msg.username}</span>
                            {msg.user_id && (
                              <span className="text-xs text-gray-400 font-mono hidden sm:inline">{msg.user_id.substring(0, 6)}</span>
                            )}
                          </div>
                        )}
                        <div className={`relative group ${isOwn ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white' : 'bg-white/90 backdrop-blur-sm text-gray-800'} px-3 sm:px-4 py-2 sm:py-3 rounded-2xl shadow-md ${isOwn ? 'rounded-tr-md' : 'rounded-tl-md'}`}>
                          <p className="text-xs sm:text-sm leading-relaxed break-words">{msg.content}</p>
                          {msg.timestamp && (
                            <span className={`text-[10px] sm:text-xs mt-1 block ${isOwn ? 'text-indigo-100' : 'text-gray-400'}`}>
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input Area */}
          <div className="bg-white/80 backdrop-blur-xl rounded-b-2xl shadow-xl border border-white/20 p-3 sm:p-5">
            <div className="flex gap-2 sm:gap-3 items-end">
              <div className="flex-1">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={connectionStatus !== 'connected'}
                  className="w-full px-3 sm:px-5 py-2.5 sm:py-3.5 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all text-gray-800 placeholder-gray-400 disabled:bg-gray-50 disabled:text-gray-400 text-xs sm:text-sm"
                  placeholder={connectionStatus === 'connected' ? 'Type your message...' : 'Connecting...'}
                />
              </div>
              <button
                onClick={sendMessage}
                disabled={connectionStatus !== 'connected' || !messageInput.trim()}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold p-2.5 sm:p-3.5 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed disabled:shadow-none transform hover:scale-105 active:scale-95 flex-shrink-0"
              >
                <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
