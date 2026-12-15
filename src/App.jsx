import './App.css'
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Landing from './Landing/landing';
import Login from './Login/Login';
import Registration from './Register/Register';

function App() {

// Changed the original react + vite to this
  return (
    <>
    <Router>
      <Routes>
        <Route path="/" element={<Landing/>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Registration/>} />
        {/* This route works by having the pages connected to each other, so it will
        first go to the landing page as directed, and then a /login at the end
        of the url will lead to the login/regis page */}
       {/* <Route path="/profile" element={<Profile/>} />*/}
      </Routes>
    </Router>

    </>
  );
}

export default App
