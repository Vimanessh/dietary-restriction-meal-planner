import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [preferences, setPreferences] = useState({
    dietType: 'No Restriction',
    allergies: [],
    cuisine: 'Any',
    mealsPerDay: 3
  });

  const [macroGoals, setMacroGoals] = useState({
    calories: 2000,
    protein: 150,
    carbs: 200,
    fat: 65,
    water: 2.5
  });

  const [stats, setStats] = useState({
    mealsPlannedToday: 0,
    caloriesRemaining: 2000,
    allergiesAvoided: 0,
    aiSuggestionsUsed: 0
  });

  const [savedMeals, setSavedMeals] = useState([]);
  const [loading, setLoading] = useState(true);

  const todayMeals = savedMeals.filter(m => new Date(m.savedAt).toDateString() === new Date().toDateString());
  const breakfast = todayMeals.find(m => m.mealType === 'Breakfast');
  const lunch = todayMeals.find(m => m.mealType === 'Lunch');
  const dinner = todayMeals.find(m => m.mealType === 'Dinner');

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const [prefRes, goalRes, historyRes] = await Promise.all([
        axios.get('http://localhost:5000/api/meals/preferences'),
        axios.get('http://localhost:5000/api/meals/goals'),
        axios.get('http://localhost:5000/api/meals/history')
      ]);
      
      if (prefRes.data) setPreferences(prefRes.data);
      if (goalRes.data) {
        setMacroGoals(goalRes.data);
        setStats(prev => ({ ...prev, caloriesRemaining: goalRes.data.calories }));
      }
      if (historyRes.data) {
        setSavedMeals(historyRes.data);
        setStats(prev => ({ 
          ...prev, 
          mealsPlannedToday: historyRes.data.filter(m => new Date(m.savedAt).toDateString() === new Date().toDateString()).length,
          aiSuggestionsUsed: historyRes.data.length,
          allergiesAvoided: prefRes.data.allergies.length * historyRes.data.length
        }));
      }
    } catch (err) {
      console.error('Error fetching user data', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrefChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      const updatedAllergies = checked 
        ? [...preferences.allergies, value]
        : preferences.allergies.filter(a => a !== value);
      setPreferences({ ...preferences, allergies: updatedAllergies });
    } else {
      setPreferences({ ...preferences, [name]: value });
    }
  };

  const handleGoalChange = (e) => {
    setMacroGoals({ ...macroGoals, [e.target.name]: e.target.value });
  };

  const savePreferences = async () => {
    try {
      await axios.post('http://localhost:5000/api/meals/preferences', preferences);
      toast.success('Preferences saved!');
    } catch (err) {
      toast.error('Failed to save preferences');
    }
  };

  const saveGoals = async () => {
    try {
      await axios.post('http://localhost:5000/api/meals/goals', macroGoals);
      toast.success('Macro goals saved!');
      setStats(prev => ({ ...prev, caloriesRemaining: macroGoals.calories }));
    } catch (err) {
      toast.error('Failed to save goals');
    }
  };

  const dietTypes = ['Vegan', 'Vegetarian', 'Keto', 'Paleo', 'Mediterranean', 'Gluten-Free', 'Diabetic', 'No Restriction'];
  const allergiesList = [
    { label: '🥜 Peanuts', value: 'Peanuts' },
    { label: '🌾 Gluten', value: 'Gluten' },
    { label: '🥛 Dairy', value: 'Dairy' },
    { label: '🥚 Eggs', value: 'Eggs' },
    { label: '🐟 Fish', value: 'Fish' },
    { label: '🦐 Shellfish', value: 'Shellfish' },
    { label: '🌰 Tree Nuts', value: 'Tree Nuts' },
    { label: '🫘 Soy', value: 'Soy' }
  ];
  const cuisines = ['Indian', 'Italian', 'Mexican', 'Chinese', 'American', 'Mediterranean', 'Japanese', 'Thai', 'Any'];

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="loading-spinner"></div></div>;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f6fa' }}>
      {/* Navbar */}
      <nav style={{ backgroundColor: '#2d3436', color: 'white', padding: '15px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 1000 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.8rem' }}>🥗</span>
          <h2 style={{ fontSize: '1.4rem', color: '#00b894' }}>NutriPlan AI</h2>
        </div>
        <div style={{ fontSize: '1.1rem' }}>Hello, {user?.name}! 👋</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#00b894', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{user?.name?.[0]}</div>
          <button onClick={logout} style={{ backgroundColor: '#e17055', color: 'white', padding: '8px 16px', borderRadius: '8px' }}>Logout</button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="gradient-bg" style={{ padding: '60px 40px', color: 'white', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>Your Personal AI Nutrition Assistant</h1>
        <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>Tell us your dietary needs and we'll plan your perfect meals</p>
      </div>

      <div style={{ maxWidth: '1200px', margin: '-40px auto 40px', padding: '0 20px', display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '30px' }}>
        
        {/* Quick Stats */}
        <div style={{ gridColumn: 'span 12', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center', backgroundColor: 'white' }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🍽️</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0984e3' }}>{stats.mealsPlannedToday}</div>
            <div style={{ color: '#636e72', fontSize: '0.9rem' }}>Meals Planned Today</div>
          </div>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center', backgroundColor: 'white' }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🔥</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#e17055' }}>{stats.caloriesRemaining}</div>
            <div style={{ color: '#636e72', fontSize: '0.9rem' }}>Calories Remaining</div>
          </div>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center', backgroundColor: 'white' }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>✅</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00b894' }}>{stats.allergiesAvoided}</div>
            <div style={{ color: '#636e72', fontSize: '0.9rem' }}>Allergies Avoided</div>
          </div>
          <div className="glass-card" style={{ padding: '20px', textAlign: 'center', backgroundColor: 'white' }}>
            <div style={{ fontSize: '2rem', marginBottom: '10px' }}>🤖</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#6c5ce7' }}>{stats.aiSuggestionsUsed}</div>
            <div style={{ color: '#636e72', fontSize: '0.9rem' }}>AI Suggestions Used</div>
          </div>
        </div>

        {/* Dietary Preferences Form */}
        <div style={{ gridColumn: 'span 7' }} className="glass-card">
          <div style={{ padding: '30px', backgroundColor: 'white', borderRadius: '24px' }}>
            <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>⚙️ Set Your Dietary Profile</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Diet Type</label>
                <select name="dietType" value={preferences.dietType} onChange={handlePrefChange}>
                  {dietTypes.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Allergies</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                  {allergiesList.map(allergy => (
                    <div key={allergy.value} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem' }}>
                      <input 
                        type="checkbox" 
                        value={allergy.value} 
                        checked={preferences.allergies.includes(allergy.value)}
                        onChange={handlePrefChange}
                        style={{ width: 'auto' }}
                      />
                      <span>{allergy.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Cuisine Preference</label>
                  <select name="cuisine" value={preferences.cuisine} onChange={handlePrefChange}>
                    {cuisines.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600 }}>Meals Per Day: {preferences.mealsPerDay}</label>
                  <input type="range" name="mealsPerDay" min="1" max="6" value={preferences.mealsPerDay} onChange={handlePrefChange} />
                </div>
              </div>

              <button onClick={savePreferences} className="btn-primary" style={{ width: '100%', marginTop: '10px' }}>Save Preferences</button>
            </div>
          </div>
        </div>

        {/* Macro Nutrient Goals */}
        <div style={{ gridColumn: 'span 5' }} className="glass-card">
          <div style={{ padding: '30px', backgroundColor: 'white', borderRadius: '24px' }}>
            <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>📊 Daily Macro Goals</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem' }}>🔥 Calories Target (kcal)</label>
                <input type="number" name="calories" value={macroGoals.calories} onChange={handleGoalChange} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem' }}>💪 Protein (g)</label>
                  <input type="number" name="protein" value={macroGoals.protein} onChange={handleGoalChange} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem' }}>🍞 Carbs (g)</label>
                  <input type="number" name="carbs" value={macroGoals.carbs} onChange={handleGoalChange} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem' }}>🥑 Fat (g)</label>
                  <input type="number" name="fat" value={macroGoals.fat} onChange={handleGoalChange} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '0.9rem' }}>💧 Water (L)</label>
                  <input type="number" step="0.1" name="water" value={macroGoals.water} onChange={handleGoalChange} />
                </div>
              </div>

              {/* Progress Bars (Visual only for now) */}
              <div style={{ marginTop: '10px' }}>
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '3px' }}>
                    <span>Calories</span>
                    <span>0 / {macroGoals.calories} kcal</span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: '0%', backgroundColor: '#e17055' }}></div>
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '3px' }}>
                    <span>Protein</span>
                    <span>0 / {macroGoals.protein}g</span>
                  </div>
                  <div style={{ height: '8px', backgroundColor: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: '0%', backgroundColor: '#0984e3' }}></div>
                  </div>
                </div>
              </div>

              <button onClick={saveGoals} className="btn-primary" style={{ width: '100%', marginTop: '10px', background: 'linear-gradient(135deg, #0984e3, #6c5ce7)' }}>Save Goals</button>
            </div>
          </div>
        </div>

        {/* Today's Meal Plan Summary */}
        <div style={{ gridColumn: 'span 12' }} className="glass-card">
          <div style={{ padding: '30px', backgroundColor: 'white', borderRadius: '24px' }}>
            <h3 style={{ marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '10px' }}>📅 Today's Planned Meals</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
              <div style={{ padding: '15px', borderRadius: '16px', border: '1px solid #fdcb6e', backgroundColor: '#fff9e6' }}>
                <div style={{ color: '#d35400', fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '5px' }}>🍳 BREAKFAST</div>
                {breakfast ? (
                  <>
                    <div style={{ fontWeight: 600 }}>{breakfast.mealName}</div>
                    <div style={{ fontSize: '0.8rem', color: '#636e72' }}>{breakfast.calories} kcal | {breakfast.protein}g P</div>
                  </>
                ) : (
                  <div style={{ color: '#636e72', fontSize: '0.8rem' }}>Not planned yet</div>
                )}
              </div>
              <div style={{ padding: '15px', borderRadius: '16px', border: '1px solid #00b894', backgroundColor: '#e6fff9' }}>
                <div style={{ color: '#00b894', fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '5px' }}>🥗 LUNCH</div>
                {lunch ? (
                  <>
                    <div style={{ fontWeight: 600 }}>{lunch.mealName}</div>
                    <div style={{ fontSize: '0.8rem', color: '#636e72' }}>{lunch.calories} kcal | {lunch.protein}g P</div>
                  </>
                ) : (
                  <div style={{ color: '#636e72', fontSize: '0.8rem' }}>Not planned yet</div>
                )}
              </div>
              <div style={{ padding: '15px', borderRadius: '16px', border: '1px solid #0984e3', backgroundColor: '#e6f3ff' }}>
                <div style={{ color: '#0984e3', fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '5px' }}>🍽️ DINNER</div>
                {dinner ? (
                  <>
                    <div style={{ fontWeight: 600 }}>{dinner.mealName}</div>
                    <div style={{ fontSize: '0.8rem', color: '#636e72' }}>{dinner.calories} kcal | {dinner.protein}g P</div>
                  </>
                ) : (
                  <div style={{ color: '#636e72', fontSize: '0.8rem' }}>Not planned yet</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Cards */}
        <div style={{ gridColumn: 'span 12', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
          <div className="glass-card" style={{ padding: '40px', backgroundColor: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🤖</div>
            <h2>Get AI Meal Recommendations</h2>
            <p style={{ color: '#636e72', margin: '15px 0 25px' }}>Let Gemini AI create your personalized meal plan based on your profile.</p>
            <button onClick={() => navigate('/recommendations')} className="btn-primary" style={{ padding: '15px 40px', fontSize: '1.1rem' }}>Generate Meals →</button>
          </div>
          <div className="glass-card" style={{ padding: '40px', backgroundColor: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📋</div>
            <h2>View Saved Meal Plans</h2>
            <p style={{ color: '#636e72', margin: '15px 0 25px' }}>Browse your previously saved meal plans and tracking history.</p>
            <button onClick={() => navigate('/history')} className="btn-primary" style={{ padding: '15px 40px', fontSize: '1.1rem', background: 'linear-gradient(135deg, #0984e3, #6c5ce7)' }}>View History ({savedMeals.length}) →</button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
