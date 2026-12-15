import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import '../logReg/logReg.css';

function Login() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setIsSubmitting(true);
    const formData = new FormData(event.currentTarget);
    try {
      const { token } = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identity: formData.get('loginIdentity'),
          password: formData.get('password'),
        }),
      });
      localStorage.setItem('token', token);
      navigate('/');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="authPage">
      <header className="authTopBar">
        <div className="authTopBarInner">
          <h1 className="authBrand">URL Shortener</h1>
          <Link to="/" id="link" className="backHomeLink">Home</Link>
        </div>
      </header>
      <main className="authMain">
        <div className="authCard">
          <h2>Log in</h2>
          <p className="authSubtext">Welcome back. Sign in to manage your links.</p>
          {message && <p className="authNotice authNoticeError" role="alert">{message}</p>}
          <form className="authForm" id="loginForm" onSubmit={handleSubmit}>
        {/* Updated label to satisfy your requirement for username or email */}
        <label htmlFor="loginIdentity">Username or Email:</label>
        <input type="text" id="loginIdentity" name="loginIdentity" required />
                
        <label htmlFor="password">Password:</label>
        <input type="password" id="password" name="password" required />
                
        <button type="submit" className="authSubmitButton" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Login'}</button>
      </form>
          <p className="authSubtext" style={{ marginTop: 16 }}>
            Don't have an account? <Link to="/register">Register here</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default Login;