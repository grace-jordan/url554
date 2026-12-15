import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import '../logReg/logReg.css';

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
    <div className="authPage">
      <header className="authTopBar">
        <div className="authTopBarInner">
          <h1 className="authBrand">URL Shortener</h1>
          <Link to="/" id="link" className="backHomeLink">Home</Link>
        </div>
      </header>
      <main className="authMain">
        <div className="authCard">
          <h2>Create an account</h2>
          <p className="authSubtext">Sign up to save and manage your shortened links.</p>
          {message && <p className="authNotice authNoticeError" role="alert">{message}</p>}
          <form className="authForm" id="registrationForm" onSubmit={handleSubmit}>
        <label htmlFor="newUsername">Username:</label>
        <input type="text" id="newUsername" name="newUsername" required />
                
        <label htmlFor="email">Email:</label>
        <input type="email" id="email" name="email" required />
                
        <label htmlFor="confirmEmail">Confirm Email:</label>
        <input type="email" id="confirmEmail" name="confirmEmail" required />
                
        <label htmlFor="firstName">First Name:</label>
        <input type="text" id="firstName" name="firstName" required />
                
        <label htmlFor="lastName">Last Name:</label>
        <input type="text" id="lastName" name="lastName" required />
                
        <label htmlFor="newPassword">Password:</label>
        <input type="password" id="newPassword" name="newPassword" required />
                
        <button type="submit" className="authSubmitButton" disabled={isSubmitting}>{isSubmitting ? 'Creating account...' : 'Register'}</button>
      </form>
          <p className="authSubtext" style={{ marginTop: 16 }}>
            Already have an account? <Link to="/login">Login here</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export default Registration;