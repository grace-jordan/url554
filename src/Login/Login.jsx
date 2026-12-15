import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';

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
    <div>
      <p>
        <Link to="/" id="link">Home</Link>
      </p>
      <h1>Login Here</h1>
      <form id="loginForm" onSubmit={handleSubmit}>
        {/* Updated label to satisfy your requirement for username or email */}
        <label htmlFor="loginIdentity">Username or Email:</label>
        <input type="text" id="loginIdentity" name="loginIdentity" required />
        <br />
        
        <label htmlFor="password">Password:</label>
        <input type="password" id="password" name="password" required />
        <br />
        
        <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Signing in...' : 'Login'}</button>
      </form>
      {message && <p role="alert">{message}</p>}
      <p>
        Don't have an account? <Link to="/register">Register here</Link>
      </p>
    </div>
  );
}

export default Login;