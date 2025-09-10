import React, { useState, useRef, useEffect } from 'react'
import { useChatStore } from '../store/chatStore'
import { Send, User, Bot } from 'lucide-react'

const ChatPanel: React.FC = () => {
  const [inputMessage, setInputMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { messages, agentStatus, recipe, addMessage } = useChatStore()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputMessage.trim()) {
      addMessage(inputMessage.trim(), 'user')
      setInputMessage('')
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <h2>Chat</h2>
        <div className="agent-status">
          <div className={`status-indicator ${agentStatus.isOnline ? 'online' : 'offline'}`}></div>
          <span>{agentStatus.isOnline ? 'Agent Online' : 'Agent Offline'}</span>
        </div>
      </div>
      
      <div className="messages-container">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.sender}`}>
            <div className="message-avatar">
              {message.sender === 'user' ? <User size={20} /> : <Bot size={20} />}
            </div>
            <div className="message-content">
              <div className="message-text">{message.content}</div>
              <div className="message-meta">
                <span className="message-time">{formatTime(message.timestamp)}</span>
                {message.status && (
                  <span className={`message-status ${message.status}`}>
                    {message.status === 'sending' && '⏳'}
                    {message.status === 'sent' && '✓'}
                    {message.status === 'error' && '❌'}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {agentStatus.isTyping && (
          <div className="message agent typing">
            <div className="message-avatar">
              <Bot size={20} />
            </div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <form className="message-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Type your message..."
          className="message-input"
          disabled={!agentStatus.isOnline}
        />
        <button 
          type="submit" 
          className="send-button"
          disabled={!inputMessage.trim() || !agentStatus.isOnline}
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  )
}

export default ChatPanel