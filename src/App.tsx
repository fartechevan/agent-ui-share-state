import React from 'react'
import ChatPanel from './components/ChatPanel'
import RecipePanel from './components/RecipePanel'
import './App.css'

const App: React.FC = () => {
  return (
    <div className="app">
      <div className="app-header">
        <h1>Chatbot with Shared State</h1>
        <p>A React + TypeScript + Zustand implementation</p>
      </div>
      
      <div className="app-content">
        <div className="left-panel">
          <ChatPanel />
        </div>
        
        <div className="right-panel">
          <RecipePanel />
        </div>
      </div>
    </div>
  )
}

export default App