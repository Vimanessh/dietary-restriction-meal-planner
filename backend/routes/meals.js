const express = require('express');
const router = express.Router();
const User = require('../models/User');
const MealPlan = require('../models/MealPlan');
const authMiddleware = require('../middleware/authMiddleware');

// @route   POST /api/meals/preferences
// @desc    Save user dietary preferences
router.post('/preferences', authMiddleware, async (req, res) => {
  try {
    const { dietType, allergies, cuisine, mealsPerDay } = req.body;
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.preferences = { dietType, allergies, cuisine, mealsPerDay };
    await user.save();

    res.json(user.preferences);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET /api/meals/preferences
// @desc    Fetch user dietary preferences
router.get('/preferences', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user.preferences);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST /api/meals/goals
// @desc    Save user macro goals
router.post('/goals', authMiddleware, async (req, res) => {
  try {
    const { calories, protein, carbs, fat, water } = req.body;
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.macroGoals = { calories, protein, carbs, fat, water };
    await user.save();

    res.json(user.macroGoals);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET /api/meals/goals
// @desc    Fetch user macro goals
router.get('/goals', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user.macroGoals);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET /api/meals/history
// @desc    Fetch saved meal plans
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const meals = await MealPlan.find({ userId: req.user.userId }).sort({ savedAt: -1 });
    res.json(meals);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST /api/meals/save
// @desc    Save a specific meal plan
router.post('/save', authMiddleware, async (req, res) => {
  try {
    const mealData = { ...req.body, userId: req.user.userId };
    const mealPlan = new MealPlan(mealData);
    await mealPlan.save();
    res.json(mealPlan);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
