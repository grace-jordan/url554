import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';

function Registration() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    const formData = new FormData(event.currentTarget);
    if (formData.get('email') !== formData.get('confirmEmail')) {
      setMessage('Email addresses do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { token } = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          username: formData.get('newUsername'),
          email: formData.get('email'),
          firstName: formData.get('firstName'),
          lastName: formData.get('lastName'),
          password: formData.get('newPassword'),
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
      <h1>Register Here</h1>
      <form id="registrationForm" onSubmit={handleSubmit}>
        <label htmlFor="newUsername">Username:</label>
        <input type="text" id="newUsername" name="newUsername" required />
        <br />
        
        <label htmlFor="email">Email:</label>
        <input type="email" id="email" name="email" required />
        <br />
        
        <label htmlFor="confirmEmail">Confirm Email:</label>
        <input type="email" id="confirmEmail" name="confirmEmail" required />
        <br />
        
        <label htmlFor="firstName">First Name:</label>
        <input type="text" id="firstName" name="firstName" required />
        <br />
        
        <label htmlFor="lastName">Last Name:</label>
        <input type="text" id="lastName" name="lastName" required />
        <br />
        
        <label htmlFor="newPassword">Password:</label>
        <input type="password" id="newPassword" name="newPassword" required />
        <br />
        
        <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating account...' : 'Register'}</button>
      </form>
      {message && <p role="alert">{message}</p>}
      <p>
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
}

export default Registration;