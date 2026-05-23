const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  preferences: {
    dietType: { type: String, default: 'No Restriction' },
    allergies: [String],
    cuisine: { type: String, default: 'Any' },
    mealsPerDay: { type: Number, default: 3 }
  },
  macroGoals: {
    calories: { type: Number, default: 2000 },
    protein: { type: Number, default: 150 },
    carbs: { type: Number, default: 200 },
    fat: { type: Number, default: 65 },
    water: { type: Number, default: 2.5 }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
