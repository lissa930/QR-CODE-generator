import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import ProfileForm from "./components/ProfileForm";
import PublicProfile from "./components/publicProfile";
import Login from "./components/login";
import Register from "./components/register";


// Sends a logged-in user to their profile, or to the create page
function MyProfile({ token, onExpired }) {
  const navigate = useNavigate();
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL}/api/me/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) return onExpired();
        if (!res.ok) throw new Error();
        const { profileId } = await res.json();
        navigate(profileId ? `/profile/${profileId}` : "/create", { replace: true });
      })
      .catch(() => setMessage("Unable to reach the server."));
  }, [token, navigate, onExpired]);

  return <p role="status">{message}</p>;
}

function Site() {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  function handleLogin(newToken) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  }

  // Also used when the login has expired
  const [logout] = useState(() => () => {
    localStorage.removeItem("token");
    setToken(null);
  });

  function handleLogout() {
    logout();
    navigate("/");
  }

  const home = (
    <>
      <Hero onCreateProfile={() => navigate(token ? "/my-profile" : "/register")} />
      <Features />
    </>
  );
  const loginFirst = <Navigate to="/login" replace />;

  return (
    <div className="app">
      <Navbar token={token} onLogout={handleLogout} />
      <main>
        <Routes>
          <Route path="/" element={home} />
          <Route path="/login" element={<Login onAuthSuccess={handleLogin} />} />
          <Route path="/register" element={<Register onAuthSuccess={handleLogin} />} />
          <Route path="/my-profile" element={token ? <MyProfile token={token} onExpired={logout} /> : loginFirst} />
          <Route path="/create" element={token ? <ProfileForm token={token} /> : loginFirst} />
          <Route path="/profile/:id/edit" element={token ? <ProfileForm token={token} /> : loginFirst} />
          <Route path="/profile/:id" element={<PublicProfile token={token} />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Site />
    </BrowserRouter>
  );
}

export default App;