
import { Link } from "react-router-dom";

function Navbar({ token, onLogout }) {
  return (
    <header className="navbar">
      <div className="logo">
        QR<span>Profile</span>
      </div>

      <nav>
        <a href="/#features">Features</a>
        <a href="/#how-it-works">How it works</a>

        {!token ? (
          <>
            <Link to="/login" className="login-btn">
              Login
            </Link>

            <Link to="/register" className="login-btn">
              Register
            </Link>
          </>
        ) : (
          <button
            className="login-btn"
            onClick={onLogout}
          >
            Logout
          </button>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
