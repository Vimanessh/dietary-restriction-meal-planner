import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const HistoryPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('All');
  const [expandedMeal, setExpandedMeal] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/meals/history');
      setHistory(res.data);
    } catch (err) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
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

  const filteredHistory = filter === 'All' 
    ? history 
    : history.filter(meal => meal.mealType === filter);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><div className="loading-spinner"></div></div>;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f6fa', padding: '40px' }}>
      <button onClick={() => navigate('/dashboard')} style={{ marginBottom: '20px', backgroundColor: 'transparent', color: '#2d3436', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
        ← Back to Dashboard
      </button>

      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>📋 Your Saved Meal Plans</h1>
          <p style={{ color: '#636e72' }}>Browse and manage your nutritional history</p>
        </div>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '30px' }}>
          {['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack'].map(type => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              style={{
                padding: '10px 20px',
                borderRadius: '50px',
                backgroundColor: filter === type ? (type === 'All' ? '#2d3436' : getMealTypeColor(type)) : 'white',
                color: filter === type ? 'white' : '#636e72',
                fontWeight: 600,
                border: '1px solid #ddd'
              }}
            >
              {type}
            </button>
          ))}
        </div>

        {filteredHistory.length === 0 ? (
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center', backgroundColor: 'white' }}>
            <div style={{ fontSize: '3rem', marginBottom: '20px' }}>📭</div>
            <h2>No saved meals found</h2>
            <p style={{ color: '#636e72', marginTop: '10px' }}>Start by generating some AI meal plans!</p>
            <button onClick={() => navigate('/recommendations')} className="btn-primary" style={{ marginTop: '20px' }}>Go to AI Recommendations</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {filteredHistory.map((meal, index) => (
              <div key={meal._id} className="glass-card" style={{ backgroundColor: 'white', overflow: 'hidden', borderLeft: `8px solid ${getMealTypeColor(meal.mealType)}` }}>
                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '0.8rem', color: '#636e72', marginBottom: '4px' }}>{new Date(meal.savedAt).toLocaleDateString()} at {new Date(meal.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      <h3 style={{ fontSize: '1.3rem' }}>{meal.mealName}</h3>
                      <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                        <span style={{ fontSize: '0.8rem', backgroundColor: '#f1f2f6', padding: '2px 8px', borderRadius: '4px' }}>{meal.cuisine}</span>
                        <span style={{ fontSize: '0.8rem', color: getMealTypeColor(meal.mealType), fontWeight: 700 }}>{meal.mealType}</span>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#e17055' }}>{meal.calories} kcal</div>
                      <button 
                        onClick={() => setExpandedMeal(expandedMeal === meal._id ? null : meal._id)}
                        style={{ color: '#0984e3', background: 'none', fontSize: '0.9rem', marginTop: '5px' }}
                      >
                        {expandedMeal === meal._id ? 'Hide Details ▲' : 'Show Details ▼'}
                      </button>
                    </div>
                  </div>

                  {expandedMeal === meal._id && (
                    <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #f1f2f6', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                      <div>
                        <h4 style={{ marginBottom: '10px' }}>📋 Ingredients</h4>
                        <ul style={{ fontSize: '0.9rem', paddingLeft: '20px' }}>
                          {meal.ingredients.map((ing, i) => <li key={i} style={{ marginBottom: '5px' }}>{ing.item}: <strong>{ing.amount}</strong></li>)}
                        </ul>
                      </div>
                      <div>
                        <h4 style={{ marginBottom: '10px' }}>👨‍🍳 Instructions</h4>
                        <ol style={{ fontSize: '0.9rem', paddingLeft: '20px' }}>
                          {meal.instructions.map((step, i) => <li key={i} style={{ marginBottom: '8px' }}>{step}</li>)}
                        </ol>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
