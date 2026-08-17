import { UserRound, BriefcaseBusiness, ShieldCheck } from "lucide-react";

function Features() {
  return (
    <section id="features" className="features">
      <h2>Everything in one profile</h2>

      <div className="feature-grid">
        <div className="feature">
          <div className="feature-icon">
            <UserRound size={28} strokeWidth={1.8} />
          </div>

          <h3>Personal</h3>

          <p>
            Share your name, location and information
            you choose to make public.
          </p>
        </div>

        <div className="feature">
          <div className="feature-icon">
            <BriefcaseBusiness size={28} strokeWidth={1.8} />
          </div>

          <h3>Business</h3>

          <p>
            Add your company, job title, industry and
            professional information.
          </p>
        </div>

        <div className="feature">
          <div className="feature-icon">
            <ShieldCheck size={28} strokeWidth={1.8} />
          </div>

          <h3>Privacy</h3>

          <p>
            You decide which information you want to
            share on your public profile.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Features;