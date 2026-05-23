import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Recommendations = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState(null);
  const [meals, setMeals] = useState([]);
  
  const [inputs, setInputs] = useState({
    mealType: 'Lunch',
    numberOfMeals: 1,
    includeIngredient: '',
    excludeIngredient: ''
  });

  const [expandedMeal, setExpandedMeal] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const prefRes = await axios.get('http://localhost:5000/api/meals/preferences');
      const goalRes = await axios.get('http://localhost:5000/api/meals/goals');
      setProfile({ preferences: prefRes.data, goals: goalRes.data });
    } catch (err) {
      toast.error('Failed to load profile');
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setMeals([]);
    try {
      const res = await axios.post('http://localhost:5000/api/gemini/recommend', inputs);
      setMeals(res.data);
      toast.success('AI Meal Plan Generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate recommendations');
    } finally {
      setLoading(false);
    }
  };

  const saveMeal = async (meal) => {
    try {
      await axios.post('http://localhost:5000/api/meals/save', meal);
      toast.success('Meal plan saved to history!');
    } catch (err) {
      toast.error('Failed to save meal');
    }
  };

  const getMealTypeColor = (type) => {
    switch (type) {
      case 'Breakfast': return '#fdcb6e';
      case 'Lunch': return '#00b894';
      case 'Dinner': return '#0984e3';
      case 'Snack': return '#6c5ce7';
      default: return '#00b894';
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f6fa', padding: '40px' }}>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: '20px', backgroundColor: 'transparent', color: '#2d3436', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
        ← Back to Dashboard
      </button>

      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {/* Input Panel */}
        <div className="glass-card" style={{ padding: '40px', background: 'linear-gradient(135deg, #ffffff, #f9f9f9)', border: 'none' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h1 style={{ fontSize: '2rem', marginBottom: '10px' }}>🤖 AI Meal Recommendation Engine</h1>
            <p style={{ color: '#636e72' }}>Powered by Google Gemini AI</p>
          </div>

          {profile && (
            <div style={{ backgroundColor: '#f1f2f6', padding: '20px', borderRadius: '16px', marginBottom: '30px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', textAlign: 'center' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#636e72', marginBottom: '5px' }}>Diet Type</div>
                <div style={{ fontWeight: 600, color: '#00b894' }}>{profile.preferences.dietType}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#636e72', marginBottom: '5px' }}>Cuisine</div>
                <div style={{ fontWeight: 600, color: '#00b894' }}>{profile.preferences.cuisine}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#636e72', marginBottom: '5px' }}>Calorie Target</div>
                <div style={{ fontWeight: 600, color: '#00b894' }}>{profile.goals.calories} kcal</div>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#636e72', marginBottom: '5px' }}>Allergies</div>
                <div style={{ fontWeight: 600, color: '#e17055', fontSize: '0.8rem' }}>{profile.preferences.allergies.join(', ') || 'None'}</div>
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600 }}>Meal Type</label>
              <div style={{ display: 'flex', gap: '10px' }}>
                {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(type => (
                  <button 
                    key={type}
                    onClick={() => setInputs({ ...inputs, mealType: type })}
                    style={{ 
                      flex: 1, 
                      padding: '10px', 
                      borderRadius: '10px', 
                      backgroundColor: inputs.mealType === type ? getMealTypeColor(type) : 'white',
                      color: inputs.mealType === type ? 'white' : '#636e72',
                      border: `1px solid ${inputs.mealType === type ? 'transparent' : '#ddd'}`,
                      fontSize: '0.85rem'
                    }}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600 }}>Number of Recipes: {inputs.numberOfMeals}</label>
              <input 
                type="range" 
                min="1" 
                max="5" 
                value={inputs.numberOfMeals} 
                onChange={(e) => setInputs({ ...inputs, numberOfMeals: parseInt(e.target.value) })} 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginTop: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600 }}>Include Ingredient (Optional)</label>
              <input 
                type="text" 
                placeholder="e.g. Avocado, Spinach" 
                value={inputs.includeIngredient}
                onChange={(e) => setInputs({ ...inputs, includeIngredient: e.target.value })}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600 }}>Exclude Ingredient (Optional)</label>
              <input 
                type="text" 
                placeholder="e.g. Onions, Cilantro" 
                value={inputs.excludeIngredient}
                onChange={(e) => setInputs({ ...inputs, excludeIngredient: e.target.value })}
              />
            </div>
          </div>

          <button 
            className="btn-primary" 
            style={{ width: '100%', marginTop: '40px', padding: '18px', fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
            onClick={handleGenerate}
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="loading-spinner" style={{ borderLeftColor: 'white', width: '24px', height: '24px' }}></div>
                <span>Gemini AI is crafting your perfect meal plan...</span>
              </>
            ) : (
              <>✨ Generate AI Meal Plan</>
            )}
          </button>
        </div>

        {/* Meal Cards Display */}
        <div style={{ marginTop: '50px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {meals.map((meal, index) => (
            <div key={index} className="glass-card" style={{ backgroundColor: 'white', overflow: 'hidden', borderTop: `8px solid ${getMealTypeColor(meal.mealType)}` }}>
              <div style={{ padding: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                  <div>
                    <h2 style={{ fontSize: '1.6rem', marginBottom: '5px' }}>{meal.mealName}</h2>
                    <span style={{ backgroundColor: '#f1f2f6', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', color: '#636e72', fontWeight: 600 }}>{meal.cuisine}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {meal.allergenFree.map(tag => (
                      <span key={tag} style={{ fontSize: '0.75rem', color: '#00b894', fontWeight: 700 }}>✅ {tag.toUpperCase()}</span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '20px', color: '#636e72', fontSize: '0.9rem', marginBottom: '20px' }}>
                  <span>⏱️ Prep: {meal.prepTime}</span>
                  <span>🍳 Cook: {meal.cookTime}</span>
                  <span>🍽️ Servings: {meal.servings}</span>
                </div>

                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '25px' }}>
                  <span style={{ padding: '8px 15px', borderRadius: '12px', backgroundColor: '#ffeaa7', color: '#d35400', fontWeight: 700, fontSize: '0.85rem' }}>🔥 {meal.calories} kcal</span>
                  <span style={{ padding: '8px 15px', borderRadius: '12px', backgroundColor: '#fab1a0', color: '#e17055', fontWeight: 700, fontSize: '0.85rem' }}>💪 {meal.protein}g protein</span>
                  <span style={{ padding: '8px 15px', borderRadius: '12px', backgroundColor: '#81ecec', color: '#0097e6', fontWeight: 700, fontSize: '0.85rem' }}>🍞 {meal.carbs}g carbs</span>
                  <span style={{ padding: '8px 15px', borderRadius: '12px', backgroundColor: '#55efc4', color: '#00b894', fontWeight: 700, fontSize: '0.85rem' }}>🥑 {meal.fat}g fat</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ border: '1px solid #f1f2f6', borderRadius: '12px', overflow: 'hidden' }}>
                    <button 
                      onClick={() => setExpandedMeal(expandedMeal === `${index}-ing` ? null : `${index}-ing`)}
                      style={{ width: '100%', padding: '15px', textAlign: 'left', backgroundColor: '#fcfcfc', display: 'flex', justifyContent: 'space-between' }}
                    >
                      <span style={{ fontWeight: 700 }}>📋 Ingredients List</span>
                      <span>{expandedMeal === `${index}-ing` ? '▲' : '▼'}</span>
                    </button>
                    {expandedMeal === `${index}-ing` && (
                      <div style={{ padding: '20px', borderTop: '1px solid #f1f2f6' }}>
                        <ul style={{ paddingLeft: '20px' }}>
                          {meal.ingredients.map((ing, i) => <li key={i} style={{ marginBottom: '8px' }}>{ing.item}: <strong>{ing.amount}</strong></li>)}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div style={{ border: '1px solid #f1f2f6', borderRadius: '12px', overflow: 'hidden' }}>
                    <button 
                      onClick={() => setExpandedMeal(expandedMeal === `${index}-ins` ? null : `${index}-ins`)}
                      style={{ width: '100%', padding: '15px', textAlign: 'left', backgroundColor: '#fcfcfc', display: 'flex', justifyContent: 'space-between' }}
                    >
                      <span style={{ fontWeight: 700 }}>👨‍🍳 Step-by-step Instructions</span>
                      <span>{expandedMeal === `${index}-ins` ? '▲' : '▼'}</span>
                    </button>
                    {expandedMeal === `${index}-ins` && (
                      <div style={{ padding: '20px', borderTop: '1px solid #f1f2f6' }}>
                        <ol style={{ paddingLeft: '20px' }}>
                          {meal.instructions.map((step, i) => <li key={i} style={{ marginBottom: '12px' }}>{step}</li>)}
                        </ol>
                      </div>
                    )}
                  </div>

                  <div style={{ border: '1px solid #f1f2f6', borderRadius: '12px', overflow: 'hidden' }}>
                    <button 
                      onClick={() => setExpandedMeal(expandedMeal === `${index}-hb` ? null : `${index}-hb`)}
                      style={{ width: '100%', padding: '15px', textAlign: 'left', backgroundColor: '#fcfcfc', display: 'flex', justifyContent: 'space-between' }}
                    >
                      <span style={{ fontWeight: 700 }}>💡 Health Benefits</span>
                      <span>{expandedMeal === `${index}-hb` ? '▲' : '▼'}</span>
                    </button>
                    {expandedMeal === `${index}-hb` && (
                      <div style={{ padding: '20px', borderTop: '1px solid #f1f2f6', color: '#636e72' }}>{meal.healthBenefits}</div>
                    )}
                  </div>

                  <div style={{ border: '1px solid #f1f2f6', borderRadius: '12px', overflow: 'hidden' }}>
                    <button 
                      onClick={() => setExpandedMeal(expandedMeal === `${index}-tips` ? null : `${index}-tips`)}
                      style={{ width: '100%', padding: '15px', textAlign: 'left', backgroundColor: '#fcfcfc', display: 'flex', justifyContent: 'space-between' }}
                    >
                      <span style={{ fontWeight: 700 }}>🔖 Chef's Tips</span>
                      <span>{expandedMeal === `${index}-tips` ? '▲' : '▼'}</span>
                    </button>
                    {expandedMeal === `${index}-tips` && (
                      <div style={{ padding: '20px', borderTop: '1px solid #f1f2f6', color: '#636e72' }}>{meal.tips}</div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
                  <button onClick={() => saveMeal(meal)} className="btn-primary" style={{ flex: 1, padding: '12px', background: 'linear-gradient(135deg, #0984e3, #6c5ce7)' }}>💾 Save Meal Plan</button>
                  <button onClick={handleGenerate} style={{ flex: 1, padding: '12px', borderRadius: '50px', backgroundColor: '#f1f2f6', color: '#636e72', fontWeight: 700 }}>🔄 Regenerate</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Recommendations;
