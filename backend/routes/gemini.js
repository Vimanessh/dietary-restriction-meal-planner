const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require("@google/generative-ai");
const authMiddleware = require('../middleware/authMiddleware');
const User = require('../models/User');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// @route   POST /api/gemini/recommend
// @desc    Get AI meal recommendations
router.post('/recommend', authMiddleware, async (req, res) => {
  try {
    const { mealType, numberOfMeals, includeIngredient, excludeIngredient } = req.body;
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { dietType, allergies, cuisine, mealsPerDay } = user.preferences;
    const { calories, protein, carbs, fat } = user.macroGoals;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `
You are a professional nutritionist and chef AI assistant.
Generate ${numberOfMeals} detailed meal recommendations 
strictly following these requirements:

DIETARY RESTRICTIONS:
- Diet Type: ${dietType}
- Allergies to STRICTLY AVOID: ${allergies.join(', ') || 'None'}
- Cuisine Preference: ${cuisine}
- Meal Type: ${mealType}

MACRO NUTRIENT GOALS (per meal):
- Total Calories: around ${Math.round(calories / mealsPerDay)} kcal
- Protein: around ${Math.round(protein / mealsPerDay)}g
- Carbohydrates: max ${Math.round(carbs / mealsPerDay)}g
- Fat: max ${Math.round(fat / mealsPerDay)}g

${includeIngredient ? `Must include ingredient: ${includeIngredient}` : ''}
${excludeIngredient ? `Must NOT include: ${excludeIngredient}` : ''}

IMPORTANT: 
- NEVER suggest meals containing allergens listed above
- All meals must fit within the macro targets
- Be specific with portion sizes in grams

Return ONLY a valid JSON array (no markdown, no backticks, no text before or after):
[
  {
    "mealName": "Example Meal Name",
    "mealType": "${mealType}",
    "cuisine": "Example Cuisine",
    "prepTime": "15 mins",
    "cookTime": "25 mins",
    "servings": 1,
    "calories": 420,
    "protein": 45,
    "carbs": 12,
    "fat": 18,
    "fiber": 3,
    "ingredients": [
      { "item": "Ingredient 1", "amount": "200g" },
      { "item": "Ingredient 2", "amount": "1 tbsp" }
    ],
    "instructions": [
      "Step 1: ...",
      "Step 2: ..."
    ],
    "allergenFree": ["gluten-free", "dairy-free"],
    "healthBenefits": "High protein, heart-healthy fats",
    "tips": "Can be meal prepped for 3 days"
  }
]
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Attempt to parse JSON
    try {
      const mealPlans = JSON.parse(text);
      res.json(mealPlans);
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', text);
      res.status(500).json({ message: 'Failed to generate meal plan. AI response was not valid JSON.', raw: text });
    }

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
