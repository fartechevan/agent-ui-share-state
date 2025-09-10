import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { OpenAIService } from '../services/openaiService'

export interface Message {
  id: string
  content: string
  sender: 'user' | 'agent'
  timestamp: Date
  status?: 'sending' | 'sent' | 'error'
}

export interface Recipe {
  title: string
  cookTime: number
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  dietaryPreferences: string[]
  ingredients: Ingredient[]
  instructions: Instruction[]
}

export interface Ingredient {
  id: string
  name: string
  amount: string
}

export interface Instruction {
  id: string
  step: number
  text: string
}

export interface AgentStatus {
  isOnline: boolean
  isTyping: boolean
  lastSeen?: Date
  currentTask?: string
  processingTime?: number
}

interface ChatState {
  messages: Message[]
  agentStatus: AgentStatus
  isConnected: boolean
  recipe: Recipe
  
  // Actions
  addMessage: (content: string, sender: 'user' | 'agent') => void
  updateMessageStatus: (id: string, status: Message['status']) => void
  setAgentStatus: (status: Partial<AgentStatus>) => void
  setAgentTyping: (isTyping: boolean) => void
  setConnectionStatus: (isConnected: boolean) => void
  updateRecipe: (recipe: Partial<Recipe>) => void
  addIngredient: (ingredient: Omit<Ingredient, 'id'>) => void
  removeIngredient: (id: string) => void
  updateIngredient: (id: string, ingredient: Partial<Ingredient>) => void
  addInstruction: (ingredient: Omit<Instruction, 'id'>) => void
  removeInstruction: (id: string) => void
  updateInstruction: (id: string, instruction: Partial<Instruction>) => void
  updateDietaryPreferences: (preferences: string[]) => void
  toggleDietaryPreference: (preference: string) => void
  clearMessages: () => void
  simulateAgentResponse: (userMessage: string) => void
}

export const useChatStore = create<ChatState>()(subscribeWithSelector((set, get) => ({
  messages: [],
  agentStatus: {
    isOnline: true,
    isTyping: false,
    lastSeen: new Date(),
  },
  isConnected: true,
  recipe: {
    title: '',
    cookTime: 0,
    difficulty: 'Beginner',
    dietaryPreferences: [],
    ingredients: [],
    instructions: []
  },

  addMessage: (content: string, sender: 'user' | 'agent') => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      sender,
      timestamp: new Date(),
      status: sender === 'user' ? 'sending' : 'sent'
    }
    
    set((state) => ({
      messages: [...state.messages, newMessage]
    }))
    
    // Simulate message sent status for user messages
    if (sender === 'user') {
      setTimeout(() => {
        get().updateMessageStatus(newMessage.id, 'sent')
      }, 500)
    }
  },

  updateMessageStatus: (id: string, status: Message['status']) => {
    set((state) => ({
      messages: state.messages.map(msg => 
        msg.id === id ? { ...msg, status } : msg
      )
    }))
  },

  setAgentStatus: (status: Partial<AgentStatus>) => {
    set((state) => ({
      agentStatus: { ...state.agentStatus, ...status }
    }))
  },

  setAgentTyping: (isTyping: boolean) => {
    set((state) => ({
      agentStatus: { ...state.agentStatus, isTyping }
    }))
  },

  setConnectionStatus: (isConnected: boolean) => {
    set({ isConnected })
  },

  clearMessages: () => {
    set({ messages: [] })
  },

  updateRecipe: (recipe: Partial<Recipe>) => {
    set((state) => ({
      recipe: { ...state.recipe, ...recipe }
    }))
  },

  addIngredient: (ingredient: Omit<Ingredient, 'id'>) => {
    const newIngredient: Ingredient = {
      ...ingredient,
      id: Date.now().toString()
    }
    set((state) => ({
      recipe: {
        ...state.recipe,
        ingredients: [...state.recipe.ingredients, newIngredient]
      }
    }))
  },

  removeIngredient: (id: string) => {
    set((state) => ({
      recipe: {
        ...state.recipe,
        ingredients: state.recipe.ingredients.filter(ing => ing.id !== id)
      }
    }))
  },

  updateIngredient: (id: string, ingredient: Partial<Ingredient>) => {
    set((state) => ({
      recipe: {
        ...state.recipe,
        ingredients: state.recipe.ingredients.map(ing => 
          ing.id === id ? { ...ing, ...ingredient } : ing
        )
      }
    }))
  },

  addInstruction: (instruction: Omit<Instruction, 'id'>) => {
    const newInstruction: Instruction = {
      ...instruction,
      id: Date.now().toString()
    }
    set((state) => ({
      recipe: {
        ...state.recipe,
        instructions: [...state.recipe.instructions, newInstruction]
      }
    }))
  },

  removeInstruction: (id: string) => {
    set((state) => ({
      recipe: {
        ...state.recipe,
        instructions: state.recipe.instructions.filter(inst => inst.id !== id)
      }
    }))
  },

  updateInstruction: (id: string, instruction: Partial<Instruction>) => {
    set((state) => ({
      recipe: {
        ...state.recipe,
        instructions: state.recipe.instructions.map(inst => 
          inst.id === id ? { ...inst, ...instruction } : inst
        )
      }
    }))
  },

  updateDietaryPreferences: (preferences: string[]) => {
    set((state) => ({
      recipe: {
        ...state.recipe,
        dietaryPreferences: preferences
      }
    }))
  },

  toggleDietaryPreference: (preference: string) => {
    set((state) => {
      const currentPrefs = state.recipe.dietaryPreferences
      const newPrefs = currentPrefs.includes(preference)
        ? currentPrefs.filter(p => p !== preference)
        : [...currentPrefs, preference]
      
      return {
        recipe: {
          ...state.recipe,
          dietaryPreferences: newPrefs
        }
      }
    })
  },

  simulateAgentResponse: async (userMessage: string) => {
    const { setAgentTyping, addMessage, recipe, addIngredient, removeIngredient, addInstruction, updateRecipe, updateDietaryPreferences, toggleDietaryPreference, agentStatus } = get()
    
    // Prevent duplicate responses if agent is already typing
    if (agentStatus.isTyping) {
      return
    }
    
    // Set agent as typing
    setAgentTyping(true)
    
    // Ingredient validation function
    const validateIngredient = (ingredientName: string, ingredientType: string) => {
      const conflicts: string[] = []
      const suggestions: string[] = []
      
      const lowerName = ingredientName.toLowerCase()
      const lowerType = ingredientType.toLowerCase()
      
      // Check vegetarian conflicts
      if (recipe.dietaryPreferences.includes('vegetarian')) {
        if (lowerType.includes('meat') || lowerName.includes('beef') || lowerName.includes('pork') || 
            lowerName.includes('chicken') || lowerName.includes('fish') || lowerName.includes('seafood')) {
          conflicts.push('vegetarian')
          suggestions.push('tofu', 'tempeh', 'mushrooms', 'lentils')
        }
      }
      
      // Check vegan conflicts
      if (recipe.dietaryPreferences.includes('vegan')) {
        if (lowerType.includes('dairy') || lowerType.includes('meat') || lowerName.includes('cheese') || 
            lowerName.includes('milk') || lowerName.includes('butter') || lowerName.includes('egg') ||
            lowerName.includes('beef') || lowerName.includes('pork') || lowerName.includes('chicken') || 
            lowerName.includes('fish') || lowerName.includes('seafood') || lowerName.includes('honey')) {
          conflicts.push('vegan')
          suggestions.push('plant-based milk', 'nutritional yeast', 'coconut oil', 'tofu')
        }
      }
      
      // Check low carb conflicts
      if (recipe.dietaryPreferences.includes('lowCarb')) {
        if (lowerType.includes('grain') || lowerName.includes('rice') || lowerName.includes('pasta') || 
            lowerName.includes('bread') || lowerName.includes('potato') || lowerName.includes('sugar')) {
          conflicts.push('low carb')
          suggestions.push('cauliflower rice', 'zucchini noodles', 'lettuce wraps')
        }
      }
      
      return {
        isValid: conflicts.length === 0,
        conflicts,
        suggestions: suggestions.length > 0 ? suggestions : undefined
      }
    }
    
    try {
      // Get response from OpenAI with callback functions
      const response = await OpenAIService.generateRecipeResponse({
        recipe,
        userMessage,
        onAddIngredient: (name: string, amount: string) => {
          addIngredient({ name, amount })
        },
        onRemoveIngredient: (name: string) => {
          const ingredient = recipe.ingredients.find(ing => 
            ing.name.toLowerCase() === name.toLowerCase()
          )
          if (ingredient) {
            removeIngredient(ingredient.id)
          }
        },
        onAddInstruction: (text: string) => {
          const stepNumber = recipe.instructions.length + 1
          addInstruction({ step: stepNumber, text })
        },
        onUpdateRecipe: (updates) => {
          updateRecipe(updates)
        },
        onUpdateDietaryPreferences: (preferences) => {
          updateDietaryPreferences(preferences.filter((p): p is string => p !== undefined))
        },
        onToggleDietaryPreference: (preference: string) => {
          toggleDietaryPreference(preference)
        },
        onValidateIngredient: validateIngredient
      })
      
      setAgentTyping(false)
      addMessage(response, 'agent')
    } catch (error) {
      console.error('Error generating response:', error)
      setAgentTyping(false)
      addMessage('I apologize, but I\'m having trouble responding right now. Please try again in a moment.', 'agent')
    }
  }
})))

// Subscribe to user messages to trigger agent responses
useChatStore.subscribe(
  (state) => state.messages,
  (messages, prevMessages) => {
    const lastMessage = messages[messages.length - 1]
    const prevLastMessage = prevMessages[prevMessages.length - 1]
    
    // If a new user message was added, simulate agent response
    if (lastMessage && lastMessage !== prevLastMessage && lastMessage.sender === 'user') {
      useChatStore.getState().simulateAgentResponse(lastMessage.content)
    }
  }
)