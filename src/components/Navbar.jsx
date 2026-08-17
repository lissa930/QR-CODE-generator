function Navbar() {
  return (
    <header className="navbar">
      <div className="logo">
        QR<span>Profile</span>
      </div>

      <nav>
        <a href="#features">Features</a>
        <a href="#how-it-works">How it works</a>
        <button className="login-btn">Login</button>
      </nav>
    </header>
  );
}

export default Navbar;