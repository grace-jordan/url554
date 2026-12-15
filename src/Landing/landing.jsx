import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import './landing.css';


function Landing() {

    const [filter, setFilter] = useState("all");
    const [inputUrl, setInputUrl] = useState("");
    const [urls, setUrls] = useState([]);
    const [shortenedUrl, setShortenedUrl] = useState("");
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(Boolean(localStorage.getItem('token')));
    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!token) {
            setUrls([]);
            return;
        }

        apiRequest('/urls', { token })
            .then(({ urls: savedUrls }) => setUrls(savedUrls))
            .catch((error) => {
                setMessage(error.message);
                if (error.message.includes('sign in') || error.message.includes('session')) {
                    localStorage.removeItem('token');
                    setIsAuthenticated(false);
                }
            });
    }, [token]);

    const shortenUrl = async () => {
        setMessage("");
        setShortenedUrl("");
        setIsLoading(true);
        try {
            const { url } = await apiRequest('/urls', {
                method: 'POST',
                token,
                body: JSON.stringify({ originalUrl: inputUrl }),
            });
            setShortenedUrl(url.shortUrl);
            setInputUrl("");
            if (token) setUrls((currentUrls) => [url, ...currentUrls]);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteUrl = async (id) => {
        try {
            await apiRequest(`/urls/${id}`, { method: 'DELETE', token });
            setUrls((currentUrls) => currentUrls.filter((url) => url.id !== id));
        } catch (error) {
            setMessage(error.message);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setUrls([]);
    };

    // added a section that filters the urls based on their status
    // should decide if we want to have this feature
    const filteredUrls = filter === "inactive" ? [] : urls;
    
    
    return (
        
        <div className="landing">
            <p>
                {/*This is the link that leads to the login / registration page*/}
                {isAuthenticated ? <button type="button" onClick={logout}>Log out</button> : <Link to="/login" id="Login">Login / Register</Link>}<br></br>
                {/*<Link to="/login" id="Register">Register</Link>*/}

            </p>
            
            <h1>Welcome to URL Shortener</h1>
            <p>Shorten your URLs with ease and share them with the world!</p>
       
            <div className="longToShort">
                <input 
                    id='longToShort'
                    type="text" 
                    placeholder="Enter your long URL here" 
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                />
                <button onClick={shortenUrl} disabled={isLoading || !inputUrl.trim()}>
                    {isLoading ? 'Shortening...' : 'Shorten'}
                </button>
            </div>
            {shortenedUrl && <p>Short URL: <a href={shortenedUrl}>{shortenedUrl}</a></p>}
            {message && <p role="alert">{message}</p>}

            <div className="urlList">
                <Container>
                    {/* Filters */}
                    <div>
                        <button onClick={() => setFilter("all")}>All</button>
                        <button onClick={() => setFilter("active")}>Active</button>
                        <button onClick={() => setFilter("inactive")}>Inactive</button>
                    </div>

                    {/* Header */}
                    <Row>
                        <Col><h4>Short URL</h4></Col>
                        <Col><h4>Original URL</h4></Col>
                        <Col><h4>Status</h4></Col>
                        <Col><h4>Date Created</h4></Col>
                        <Col><h4>Actions</h4></Col>
                    </Row>

                    {/* Saved links are associated with the signed-in account. */}
                    {filteredUrls.map((url) => (
                        <Row key={url.id}>
                        <Col><a href={url.shortUrl}>{url.shortUrl}</a></Col>
                        <Col><a href={url.originalUrl}>{url.originalUrl}</a></Col>
                        <Col><span className="badge bg-success">active</span></Col>
                        <Col>{new Date(url.createdAt).toLocaleDateString()}</Col>
                        <Col>
                            <button onClick={() => deleteUrl(url.id)}>Delete</button>
                        </Col>
                        </Row>
                    ))}
                </Container>

        
            </div>
        </div>


            
    );
}
export default Landing;
