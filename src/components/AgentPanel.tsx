import React from 'react'
import { useChatStore } from '../store/chatStore'
import { Activity, Clock, Zap, MessageCircle } from 'lucide-react'

const AgentPanel: React.FC = () => {
  const { agentStatus, messages, isConnected, clearMessages } = useChatStore()

  const userMessages = messages.filter(m => m.sender === 'user').length
  const agentMessages = messages.filter(m => m.sender === 'agent').length
  const lastMessage = messages[messages.length - 1]

  const formatLastSeen = (date?: Date) => {
    if (!date) return 'Never'
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    
    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="agent-panel">
      <div className="panel-header">
        <h2>Agent Status</h2>
      </div>
      
      <div className="status-section">
        <div className="status-card">
          <div className="status-icon">
            <Activity className={agentStatus.isOnline ? 'online' : 'offline'} />
          </div>
          <div className="status-info">
            <h3>Connection Status</h3>
            <p className={agentStatus.isOnline ? 'online' : 'offline'}>
              {agentStatus.isOnline ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>
        
        <div className="status-card">
          <div className="status-icon">
            <Clock />
          </div>
          <div className="status-info">
            <h3>Last Seen</h3>
            <p>{formatLastSeen(agentStatus.lastSeen)}</p>
          </div>
        </div>
        
        {agentStatus.currentTask && (
          <div className="status-card">
            <div className="status-icon">
              <Zap />
            </div>
            <div className="status-info">
              <h3>Current Task</h3>
              <p>{agentStatus.currentTask}</p>
            </div>
          </div>
        )}
      </div>
      
      <div className="stats-section">
        <h3>Chat Statistics</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <MessageCircle size={24} />
            <div>
              <div className="stat-number">{messages.length}</div>
              <div className="stat-label">Total Messages</div>
            </div>
          </div>
          
          <div className="stat-item">
            <div className="stat-icon user">U</div>
            <div>
              <div className="stat-number">{userMessages}</div>
              <div className="stat-label">User Messages</div>
            </div>
          </div>
          
          <div className="stat-item">
            <div className="stat-icon agent">A</div>
            <div>
              <div className="stat-number">{agentMessages}</div>
              <div className="stat-label">Agent Messages</div>
            </div>
          </div>
        </div>
      </div>
      
      {lastMessage && (
        <div className="last-message-section">
          <h3>Last Message</h3>
          <div className="last-message">
            <div className={`message-preview ${lastMessage.sender}`}>
              <strong>{lastMessage.sender === 'user' ? 'You' : 'Agent'}:</strong>
              <p>{lastMessage.content}</p>
              <small>{lastMessage.timestamp.toLocaleTimeString()}</small>
            </div>
          </div>
        </div>
      )}
      
      <div className="actions-section">
        <button 
          className="clear-button"
          onClick={clearMessages}
          disabled={messages.length === 0}
        >
          Clear Chat History
        </button>
      </div>
      
      <div className="connection-indicator">
        <div className={`indicator ${isConnected ? 'connected' : 'disconnected'}`}></div>
        <span>{isConnected ? 'Connected to server' : 'Disconnected'}</span>
      </div>
    </div>
  )
}

export default AgentPanel