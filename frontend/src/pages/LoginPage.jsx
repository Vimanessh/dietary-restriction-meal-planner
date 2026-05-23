import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!isLogin && formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      setLoading(false);
      return;
    }

    const result = isLogin 
      ? await login(formData.email, formData.password)
      : await register(formData.name, formData.email, formData.password);

    if (result.success) {
      toast.success(isLogin ? 'Welcome back!' : 'Account created successfully!');
      navigate('/dashboard');
    } else {
      toast.error(result.message);
    }
    setLoading(false);
  };

  const foodEmojis = ['🥗', '🥑', '🍎', '🥦', '🍋', '🫐'];

  return (
    <div className="gradient-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
      {/* Floating Emojis */}
      {foodEmojis.map((emoji, index) => (
        <div 
          key={index} 
          className="floating-emoji" 
          style={{ 
            top: `${Math.random() * 80 + 10}%`, 
            left: `${Math.random() * 80 + 10}%`, 
            animationDelay: `${index * 1.5}s`,
            opacity: 0.6
          }}
        >
          {emoji}
        </div>
      ))}

      <div className="glass-card" style={{ width: '420px', padding: '40px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ fontSize: '4rem', marginBottom: '10px' }}>🥗</div>
          <h1 style={{ 
            background: 'linear-gradient(135deg, #00b894, #0984e3)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent',
            fontSize: '2.5rem',
            marginBottom: '5px'
          }}>NutriPlan AI</h1>
          <p style={{ color: '#636e72', fontSize: '1rem', fontWeight: 500 }}>Smart Meals for a Healthier You</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '15px', fontSize: '0.8rem', color: '#00b894' }}>
            <span>✅ Allergy Safe</span>
            <span>📊 Macro Tracking</span>
            <span>🤖 AI Powered</span>
          </div>
        </div>

        <div style={{ marginTop: '20px' }}>
          <h2 style={{ marginBottom: '25px', textAlign: 'center' }}>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {!isLogin && (
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            )}
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#b2bec3' }}>📧</span>
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#b2bec3' }}>🔒</span>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                style={{ paddingLeft: '40px' }}
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', color: '#00b894', fontSize: '0.8rem' }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {!isLogin && (
              <input
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            )}

            {isLogin && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input type="checkbox" id="remember" style={{ width: 'auto' }} />
                <label htmlFor="remember" style={{ fontSize: '0.9rem', color: '#636e72' }}>Remember Me</label>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '10px' }}>
              {loading ? <div className="loading-spinner" style={{ margin: '0 auto', width: '20px', height: '20px' }}></div> : (isLogin ? 'Login' : 'Sign Up')}
            </button>
          </form>

          <div style={{ textAlign: 'center', margin: '20px 0', color: '#b2bec3', fontSize: '0.9rem' }}>— OR —</div>
          
          <button 
            onClick={() => setIsLogin(!isLogin)}
            style={{ width: '100%', background: 'none', color: '#00b894', fontWeight: 600 }}
          >
            {isLogin ? "Don't have an account? Create one" : "Already have an account? Login"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
