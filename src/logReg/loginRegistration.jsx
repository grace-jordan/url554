import { Link } from 'react-router-dom';

function LoginRegistration() {

  return (
    <div>
      <p>
        <Link to="/" id="link">Home</Link><br />
        {/*link back to the main page*/}
      </p>
        <h1>Login Here </h1>
        <form id="loginForm">
            <label htmlFor="username">Username:</label>
            {/* Have to edit so it can accept both username and an email*/}
            <input type="text" id="username" name="username" required />
            <br />
            <label htmlFor="password">Password:</label>
            <input type="password" id="password" name="password" required />
            <br />
            <button type="submit">Login</button>
        </form>
        
        <h1>Register Here </h1>
        <form id="registrationForm">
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
            <button type="submit">Register</button>
        </form>
    </div>
  );
}

export default LoginRegistration;