import React, { useState } from 'react'
import { useChatStore } from '../store/chatStore'
import type { Ingredient, Instruction } from '../store/chatStore'
import { Plus, X, Edit3 } from 'lucide-react'

const getIngredientIcon = (name: string): string => {
  const lowerName = name.toLowerCase()
  if (lowerName.includes('carrot')) return '🥕'
  if (lowerName.includes('cheese') || lowerName.includes('cheddar')) return '🧀'
  if (lowerName.includes('pepper') || lowerName.includes('jalapeño') || lowerName.includes('jalapeno')) return '🌶️'
  if (lowerName.includes('garlic')) return '🧄'
  if (lowerName.includes('butter')) return '🧈'
  if (lowerName.includes('milk')) return '🥛'
  if (lowerName.includes('salt')) return '🧂'
  if (lowerName.includes('bread')) return '🍞'
  if (lowerName.includes('onion')) return '🧅'
  if (lowerName.includes('tomato')) return '🍅'
  if (lowerName.includes('potato')) return '🥔'
  if (lowerName.includes('egg')) return '🥚'
  if (lowerName.includes('chicken')) return '🐔'
  if (lowerName.includes('beef')) return '🥩'
  if (lowerName.includes('fish')) return '🐟'
  return '🥄' // default icon
}

const RecipePanel: React.FC = () => {
  const { 
    recipe, 
    updateRecipe, 
    addIngredient, 
    removeIngredient, 
    updateIngredient,
    addInstruction,
    removeInstruction,
    updateInstruction,
    toggleDietaryPreference
  } = useChatStore()
  
  const [newIngredientName, setNewIngredientName] = useState('')
  const [newIngredientAmount, setNewIngredientAmount] = useState('')
  const [newInstructionText, setNewInstructionText] = useState('')

  const handleAddIngredient = () => {
    if (newIngredientName.trim() && newIngredientAmount.trim()) {
      addIngredient({
        name: newIngredientName.trim(),
        amount: newIngredientAmount.trim()
      })
      setNewIngredientName('')
      setNewIngredientAmount('')
    }
  }

  const handleAddInstruction = () => {
    if (newInstructionText.trim()) {
      addInstruction({
        step: recipe.instructions.length + 1,
        text: newInstructionText.trim()
      })
      setNewInstructionText('')
    }
  }

  const handleDietaryChange = (preference: string) => {
    toggleDietaryPreference(preference)
  }

  return (
    <div className="recipe-panel">
      <div className="recipe-header">
        <h2>Make Your Recipe</h2>
        
        <div className="recipe-meta">
          <div className="time-difficulty">
            <div className="time-selector">
              <select 
                value={recipe.cookTime} 
                onChange={(e) => updateRecipe({ cookTime: parseInt(e.target.value) })}
              >
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
                <option value={90}>90 min</option>
              </select>
            </div>
            
            <div className="difficulty-selector">
              <select 
                value={recipe.difficulty} 
                onChange={(e) => updateRecipe({ difficulty: e.target.value as 'Beginner' | 'Intermediate' | 'Advanced' })}
              >
                <option value="Beginner">🏆 Beginner</option>
                <option value="Intermediate">🏆 Intermediate</option>
                <option value="Advanced">🏆 Advanced</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="dietary-preferences">
        <h3>Dietary Preferences</h3>
        <div className="preferences-grid">
          {[
            { key: 'vegetarian', label: 'Vegetarian' },
            { key: 'vegan', label: 'Vegan' },
            { key: 'lowCarb', label: 'Low Carb' },
            { key: 'glutenFree', label: 'Gluten Free' },
            { key: 'dairyFree', label: 'Dairy Free' },
            { key: 'nutFree', label: 'Nut Free' },
            { key: 'keto', label: 'Keto' },
            { key: 'paleo', label: 'Paleo' }
          ].map(({ key, label }) => (
            <label key={key} className="preference-item">
              <input
                type="checkbox"
                checked={recipe.dietaryPreferences.includes(key)}
                onChange={() => handleDietaryChange(key)}
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      <div className="ingredients-section">
        <div className="section-header">
          <h3>Ingredients</h3>
        </div>
        
        <div className="ingredients-scroll-container">
          <div className="ingredients-horizontal-list">
            {recipe.ingredients.map((ingredient) => (
              <div key={ingredient.id} className="ingredient-scroll-card">
                <button 
                  className="remove-ingredient-btn"
                  onClick={() => removeIngredient(ingredient.id)}
                  title="Remove ingredient"
                >
                  <X size={12} />
                </button>
                <span className="ingredient-icon">{getIngredientIcon(ingredient.name)}</span>
                <input
                  type="text"
                  value={ingredient.name}
                  onChange={(e) => updateIngredient(ingredient.id, { name: e.target.value })}
                  className="ingredient-name-input"
                  placeholder="Ingredient"
                />
                <input
                  type="text"
                  value={ingredient.amount}
                  onChange={(e) => updateIngredient(ingredient.id, { amount: e.target.value })}
                  className="ingredient-amount-input"
                  placeholder="Amount"
                />
              </div>
            ))}
            
            {/* Add new ingredient card */}
            <div className="add-ingredient-scroll-card">
              <div className="add-ingredient-inputs">
                <input
                  type="text"
                  placeholder="Ingredient"
                  value={newIngredientName}
                  onChange={(e) => setNewIngredientName(e.target.value)}
                  className="add-ingredient-name-input"
                />
                <input
                  type="text"
                  placeholder="Amount"
                  value={newIngredientAmount}
                  onChange={(e) => setNewIngredientAmount(e.target.value)}
                  className="add-ingredient-amount-input"
                />
                <button 
                  className="add-ingredient-confirm-btn"
                  onClick={handleAddIngredient}
                  disabled={!newIngredientName.trim() || !newIngredientAmount.trim()}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="instructions-section">
        <div className="section-header">
          <h3>Instructions</h3>
        </div>
        
        <div className="instructions-timeline">
          {recipe.instructions.map((instruction, index) => (
            <div key={instruction.id} className="timeline-item">
              <div className="timeline-connector">
                <div className="step-circle">{instruction.step}</div>
                {index < recipe.instructions.length - 1 && <div className="timeline-line"></div>}
              </div>
              <div className="instruction-bubble">
                <button 
                  className="remove-instruction-btn"
                  onClick={() => removeInstruction(instruction.id)}
                  title="Remove step"
                >
                  <X size={12} />
                </button>
                <textarea
                  value={instruction.text}
                  onChange={(e) => updateInstruction(instruction.id, { text: e.target.value })}
                  className="instruction-bubble-text"
                  placeholder="Enter instruction step..."
                  rows={2}
                />
              </div>
            </div>
          ))}
          
          {/* Add new instruction timeline item */}
          <div className="timeline-item add-timeline-item">
            <div className="timeline-connector">
              <div className="add-step-circle">
                <Plus size={16} />
              </div>
            </div>
            <div className="add-instruction-bubble">
              <div className="add-instruction-inputs">
                <textarea
                  placeholder="Enter instruction step..."
                  value={newInstructionText}
                  onChange={(e) => setNewInstructionText(e.target.value)}
                  className="add-instruction-textarea"
                  rows={3}
                />
                <button 
                  className="add-instruction-confirm-btn"
                  onClick={handleAddInstruction}
                  disabled={!newInstructionText.trim()}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RecipePanel