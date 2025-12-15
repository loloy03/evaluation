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

  const getMessageStyle = (message) => {
    if (message.type === 'system' || message.type === 'user_connected') {
      return 'bg-yellow-50 border-yellow-200 text-yellow-800 text-center italic'
    }
    if (message.username === submittedName) {
      return 'bg-green-50 border-green-200 text-right'
    }
    return 'bg-gray-50 border-gray-200'
  }

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'bg-green-100 text-green-800'
      case 'connecting': return 'bg-yellow-100 text-yellow-800'
      case 'error': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Enter Your Details</h2>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleProceed()}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter your name"
                autoFocus
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Channel
              </label>
              <input
                type="text"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleProceed()}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                placeholder="Enter channel (e.g., general)"
              />
            </div>

            <button
              onClick={handleProceed}
              disabled={!name || !channel}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Connect to Chat
            </button>
          </div>
        </div>
      )}

      {!showModal && (
        <div className="container mx-auto max-w-4xl p-4 h-screen flex flex-col">
          <div className="bg-white rounded-t-lg shadow-lg p-4 border-b">
            <h1 className="text-2xl font-bold text-gray-800">Kabaw Chat</h1>
            <div className="flex items-center justify-between mt-2">
              <div className="text-sm text-gray-600">
                <span className="font-semibold">{submittedName}</span> in #{submittedChannel}
                {userId && <span className="ml-2 text-xs text-gray-400">ID: {userId.substring(0, 8)}...</span>}
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor()}`}>
                {connectionStatus}
              </div>
            </div>
          </div>

          <div className="bg-white flex-1 overflow-y-auto p-4 shadow-lg">
            <div className="space-y-2">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border ${getMessageStyle(msg)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {msg.type !== 'system' && msg.type !== 'user_connected' && (
                        <div className="font-semibold text-sm text-gray-700 mb-1">
                          {msg.username}
                          {msg.user_id && (
                            <span className="ml-2 text-xs text-gray-400 font-normal">
                              {msg.user_id.substring(0, 8)}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="text-gray-800">{msg.content}</div>
                    </div>
                    {msg.timestamp && (
                      <span className="text-xs text-gray-400 ml-2 whitespace-nowrap">
                        {new Date(msg.timestamp).toLocaleTimeString()}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="bg-white rounded-b-lg shadow-lg p-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={connectionStatus !== 'connected'}
                className="flex-1 shadow appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline disabled:bg-gray-100"
                placeholder={connectionStatus === 'connected' ? 'Type your message...' : 'Connecting...'}
              />
              <button
                onClick={sendMessage}
                disabled={connectionStatus !== 'connected' || !messageInput.trim()}
                className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-6 rounded focus:outline-none focus:shadow-outline disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
