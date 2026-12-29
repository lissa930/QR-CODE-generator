import ProfileCard from "./ProfileCard";

function Hero({ onCreateProfile }) {
  return (
    <section className="hero">
      <div className="hero-content">
        <p className="eyebrow">YOUR DIGITAL IDENTITY</p>

        <h1>
          One QR code.
          <br />
          <span>Everything about you.</span>
        </h1>

        <p className="hero-text">
          Create one digital profile for your personal and business
          information. Share it instantly with a single QR code.
        </p>

        <div className="hero-buttons">
          <button className="primary-btn" onClick={onCreateProfile}>
            Create My Profile
          </button>

          <button className="secondary-btn">
            See How It Works
          </button>
        </div>
      </div>

      <ProfileCard />
    </section>
  );
}

export default Hero;