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
    
    
    const totalClicks = urls.reduce((sum, url) => sum + (url.clicks || 0), 0);

    const copyUrl = (text) => {
        navigator.clipboard?.writeText(text).then(() => setMessage('Copied to clipboard.'));
    };

    return (
        <div className="landing">
            <div className="orb orbA"></div>
            <div className="orb orbB"></div>

            <header className="topBar">
                <div className="topBarInner">
                    <h1 className="brand">URL Shortener</h1>
                    <div className="userControls">
                        {isAuthenticated
                            ? <button type="button" className="logoutButton" onClick={logout}>Log out</button>
                            : <Link to="/login" id="Login" className="logoutButton">Login / Register</Link>}
                    </div>
                </div>
            </header>

            <main className="mainContent">
                <section className="hero">
                    <span className="heroBadge">Fast &amp; simple</span>
                    <h2>Welcome to URL Shortener</h2>
                    <p>Shorten your URLs with ease and share them with the world!</p>
                </section>

                <div className="statGrid">
                    <div className="statCard"><p>Total links</p><h3>{urls.length}</h3></div>
                    <div className="statCard"><p>Total clicks</p><h3>{totalClicks}</h3></div>
                    <div className="statCard"><p>Active</p><h3>{urls.length}</h3></div>
                </div>

                <div className="longToShort" style={{ gridTemplateColumns: '1fr 140px' }}>
                    <input
                        id="longToShort"
                        type="text"
                        placeholder="Enter your long URL here"
                        value={inputUrl}
                        onChange={(e) => setInputUrl(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && inputUrl.trim() && !isLoading) shortenUrl(); }}
                    />
                    <button onClick={shortenUrl} disabled={isLoading || !inputUrl.trim()}>
                        {isLoading ? 'Shortening...' : 'Shorten'}
                    </button>
                </div>

                {shortenedUrl && (
                    <p className="message success">Short URL: <a href={shortenedUrl}>{shortenedUrl}</a></p>
                )}
                {message && <p className="message error" role="alert">{message}</p>}

                <div className="row">
                    {['all', 'active', 'inactive'].map((name) => (
                        <button key={name} className={filter === name ? 'isActive' : ''} onClick={() => setFilter(name)}>
                            {name.charAt(0).toUpperCase() + name.slice(1)}
                        </button>
                    ))}
                </div>

                <div className="urlList">
                    {!isAuthenticated ? (
                        <p className="stateText">Log in to save and manage your links.</p>
                    ) : filteredUrls.length === 0 ? (
                        <p className="stateText">No links to show yet.</p>
                    ) : (
                        <table className="container">
                            <thead>
                                <tr>
                                    <th>Short URL</th>
                                    <th>Original URL</th>
                                    <th>Status</th>
                                    <th>Date Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUrls.map((url) => (
                                    <tr key={url.id}>
                                        <td><a className="shortUrlLink" href={url.shortUrl}>{url.shortUrl}</a></td>
                                        <td><a className="originalUrlLink" href={url.originalUrl}>{url.originalUrl}</a></td>
                                        <td><span className="badge bg-success">active</span></td>
                                        <td>{new Date(url.createdAt).toLocaleDateString()}</td>
                                        <td className="actions">
                                            <button className="copyButton" onClick={() => copyUrl(url.shortUrl)}>Copy</button>
                                            <button className="deleteButton" onClick={() => deleteUrl(url.id)}>Delete</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </main>
        </div>
    );
}
export default Landing;
