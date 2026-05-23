const mongoose = require('mongoose');

const mealPlanSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mealName: { type: String, required: true },
  mealType: { type: String, required: true },
  cuisine: { type: String, required: true },
  calories: { type: Number, required: true },
  protein: { type: Number, required: true },
  carbs: { type: Number, required: true },
  fat: { type: Number, required: true },
  ingredients: [{
    item: { type: String, required: true },
    amount: { type: String, required: true }
  }],
  instructions: [String],
  allergenFree: [String],
  healthBenefits: String,
  tips: String,
  savedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MealPlan', mealPlanSchema);
