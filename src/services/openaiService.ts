import OpenAI from 'openai'
import type { Recipe } from '../store/chatStore'

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
})

export interface OpenAIServiceOptions {
  recipe: Recipe
  userMessage: string
  onAddIngredient?: (name: string, amount: string) => void
  onRemoveIngredient?: (name: string) => void
  onAddInstruction?: (text: string) => void
  onUpdateRecipe?: (updates: Partial<Recipe>) => void
  onUpdateDietaryPreferences?: (preferences: string[]) => void
  onToggleDietaryPreference?: (preference: string) => void
  onValidateIngredient?: (ingredientName: string, ingredientType: string) => { isValid: boolean; conflicts: string[]; suggestions?: string[] }
}

export class OpenAIService {
  static async generateRecipeResponse({ recipe, userMessage, onAddIngredient, onRemoveIngredient, onAddInstruction, onUpdateRecipe, onUpdateDietaryPreferences, onToggleDietaryPreference, onValidateIngredient }: OpenAIServiceOptions): Promise<string> {
    try {
      console.log('🤖 OpenAI Service: Processing message:', userMessage)
      console.log('🤖 OpenAI Service: Current recipe:', recipe)
      
      const systemPrompt = `You are a helpful cooking assistant that helps users build recipes. You can:
1. Add ingredients to the recipe
2. Remove ingredients from the recipe
3. Add cooking instructions
4. Update recipe details (cook time, difficulty, etc.)
5. Update dietary preferences (vegetarian, vegan, lowCarb)
6. Validate ingredients against dietary preferences

When users mention ingredients with amounts, use validate_ingredient with both ingredientName, ingredientType, and amount - this will validate and add the ingredient in one step if compatible.
For ingredients mentioned without amounts, use validate_ingredient without amount to check compatibility first, then ask for the amount.
For conflicting ingredients, suggest alternatives that match their dietary preferences.
You can handle multiple actions in sequence - for example, if someone says "I'm vegetarian and want to add 1 cup chicken and 2 cups rice", you should:
1. Update dietary preferences to vegetarian
2. Validate chicken with amount (will conflict and not be added)
3. Suggest alternatives like tofu or beans
4. Validate and add rice with amount (no conflict, will be added automatically)
5. Add appropriate instructions

Always be helpful and provide clear explanations for your actions.

Current recipe context:
${this.buildRecipeContext(recipe)}`

      const tools = [
        {
          type: 'function' as const,
          function: {
            name: 'add_ingredient',
            description: 'Add an ingredient to the recipe',
            parameters: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                  description: 'The name of the ingredient'
                },
                amount: {
                  type: 'string',
                  description: 'The amount/quantity of the ingredient (e.g., "2 cups", "1 lb")'
                }
              },
              required: ['name', 'amount']
            }
          }
        },
        {
          type: 'function' as const,
          function: {
            name: 'remove_ingredient',
            description: 'Remove an ingredient from the recipe by name',
            parameters: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                  description: 'The name of the ingredient to remove'
                }
              },
              required: ['name']
            }
          }
        },
        {
          type: 'function' as const,
          function: {
            name: 'add_instruction',
            description: 'Add a cooking instruction/step to the recipe',
            parameters: {
              type: 'object',
              properties: {
                text: {
                  type: 'string',
                  description: 'The instruction text'
                }
              },
              required: ['text']
            }
          }
        },
        {
          type: 'function' as const,
          function: {
            name: 'toggle_dietary_preference',
            description: 'Toggle a dietary preference on or off based on user request. Use this when user mentions wanting to add or remove dietary restrictions like vegetarian, vegan, low carb, etc.',
            parameters: {
              type: 'object',
              properties: {
                preference: {
                  type: 'string',
                  enum: ['vegetarian', 'vegan', 'lowCarb', 'glutenFree', 'dairyFree', 'nutFree', 'keto', 'paleo'],
                  description: 'The dietary preference to toggle'
                }
              },
              required: ['preference']
            }
          }
        },
        {
          type: 'function' as const,
          function: {
            name: 'validate_ingredient',
            description: 'Validate an ingredient against current dietary preferences and optionally add it if valid',
            parameters: {
              type: 'object',
              properties: {
                ingredientName: {
                  type: 'string',
                  description: 'The name of the ingredient to validate'
                },
                ingredientType: {
                  type: 'string',
                  description: 'The type/category of the ingredient (e.g., meat, dairy, grain)'
                },
                amount: {
                  type: 'string',
                  description: 'Optional amount of the ingredient to add if validation passes'
                }
              },
              required: ['ingredientName', 'ingredientType']
            }
          }
        }
      ]

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        tools,
        tool_choice: 'auto',
        temperature: 0.7,
        max_tokens: 500
      })
      
      console.log('🤖 OpenAI API Response:', completion)
      console.log('🤖 Tool calls:', completion.choices[0]?.message?.tool_calls)

      const message = completion.choices[0]?.message
      let responseText = message?.content || ''

      // Handle function calls
      if (message?.tool_calls) {
        console.log('🤖 Processing tool calls:', message.tool_calls.length)
        for (const toolCall of message.tool_calls) {
          if (toolCall.type === 'function') {
            const functionCall = toolCall.function
            console.log('🤖 Function call:', functionCall.name, functionCall.arguments)
            
            if (functionCall.name === 'add_ingredient' && onAddIngredient) {
              const args = JSON.parse(functionCall.arguments)
              console.log('🤖 Adding ingredient:', args)
              onAddIngredient(args.name, args.amount)
              responseText += `\n\n✅ Added ingredient: ${args.amount} ${args.name}`
            } else if (functionCall.name === 'remove_ingredient' && onRemoveIngredient) {
              const args = JSON.parse(functionCall.arguments)
              console.log('🤖 Removing ingredient:', args)
              onRemoveIngredient(args.name)
              responseText += `\n\n✅ Removed ingredient: ${args.name}`
            } else if (functionCall.name === 'add_instruction' && onAddInstruction) {
              const args = JSON.parse(functionCall.arguments)
              console.log('🤖 Adding instruction:', args)
              onAddInstruction(args.text)
              responseText += `\n\n✅ Added cooking step: "${args.text}"`
            } else if (functionCall.name === 'toggle_dietary_preference' && onToggleDietaryPreference) {
              const args = JSON.parse(functionCall.arguments)
              console.log('🤖 Toggling dietary preference:', args)
              onToggleDietaryPreference(args.preference)
              const prefName = args.preference.replace(/([A-Z])/g, ' $1').toLowerCase()
              responseText += `\n\n✅ Toggled dietary preference: ${prefName}`
            } else if (functionCall.name === 'validate_ingredient' && onValidateIngredient) {
              const args = JSON.parse(functionCall.arguments)
              const validation = onValidateIngredient(args.ingredientName, args.ingredientType)
              if (validation.isValid) {
                // Ask for amount if not provided, or add with default amount
                if (args.amount && onAddIngredient) {
                  onAddIngredient(args.ingredientName, args.amount)
                  responseText += `\n\n✅ Added ingredient: ${args.amount} ${args.ingredientName} (compatible with your dietary preferences)`
                } else {
                  responseText += `\n\n✅ "${args.ingredientName}" is compatible with your dietary preferences! Please specify the amount you'd like to add.`
                }
              } else {
                responseText += `\n\n⚠️ "${args.ingredientName}" conflicts with: ${validation.conflicts.join(', ')}`
                if (validation.suggestions && validation.suggestions.length > 0) {
                  responseText += `\n💡 Suggested alternatives: ${validation.suggestions.join(', ')}`
                }
              }
            }
          }
        }
      }

      return responseText || 'I apologize, but I couldn\'t generate a response. Please try again.'
    } catch (error) {
      console.error('OpenAI API Error:', error)
      
      // Fallback to context-aware response if API fails
      return this.getFallbackResponse(userMessage, recipe)
    }
  }

  private static buildRecipeContext(recipe: Recipe): string {
    const parts: string[] = []
    
    if (recipe.cookTime > 0) {
      parts.push(`Cook Time: ${recipe.cookTime} minutes`)
    }
    
    if (recipe.difficulty) {
      parts.push(`Difficulty: ${recipe.difficulty}`)
    }
    
    const activeDiets = Object.entries(recipe.dietaryPreferences)
      .filter(([_, value]) => value)
      .map(([key, _]) => key.replace(/([A-Z])/g, ' $1').toLowerCase())
    
    if (activeDiets.length > 0) {
      parts.push(`Dietary Preferences: ${activeDiets.join(', ')}`)
    }
    
    if (recipe.ingredients.length > 0) {
      const ingredientList = recipe.ingredients.map(ing => `${ing.amount} ${ing.name}`).join(', ')
      parts.push(`Ingredients: ${ingredientList}`)
    }
    
    if (recipe.instructions.length > 0) {
      const instructionList = recipe.instructions.map((inst, idx) => `${idx + 1}. ${inst.text}`).join('\n')
      parts.push(`Instructions:\n${instructionList}`)
    }
    
    return parts.length > 0 ? parts.join('\n\n') : 'No recipe details added yet.'
  }

  private static getFallbackResponse(userMessage: string, recipe: Recipe): string {
    const lowerMessage = userMessage.toLowerCase()
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return 'Hello! I\'m here to help you create amazing recipes. What would you like to cook today?'
    } else if (lowerMessage.includes('help')) {
      return 'I can help you build recipes by adding ingredients, cooking instructions, and managing dietary preferences. Just tell me what you\'d like to add!'
    } else if (lowerMessage.includes('ingredient')) {
      return 'I\'d be happy to help you add ingredients! Please tell me what ingredient and how much you\'d like to add.'
    } else {
      return 'I\'m here to help you create recipes! You can ask me to add ingredients, cooking steps, or update dietary preferences.'
    }
  }
}