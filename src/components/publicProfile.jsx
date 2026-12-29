import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import ProfileQR from "./ProfileQR";

// Keys match the column names in your MySQL profiles table
const DETAILS = {
  phone: "Phone",
  email: "Email",
  whatsapp: "WhatsApp",
  company: "Company",
  job_title: "Job title",
  industry: "Industry",
  business_email: "Business email",
};

const SOCIALS = {
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  facebook: "Facebook",
  instagram: "Instagram",
};

function PublicProfile({ token }) {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [myId, setMyId] = useState(null);

  // Find out which profile belongs to the logged-in user
  useEffect(() => {
    if (!token) return;
    fetch(`${import.meta.env.VITE_API_URL}/api/me/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setMyId(data.profileId))
      .catch(() => setMyId(null));
  }, [token]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/profiles/${encodeURIComponent(id)}`,
          { signal: controller.signal }
        );
        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Unable to load this profile.");
          return;
        }
        setProfile(data.profile);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to reach the server. Please try again.");
        }
      }
    }

    loadProfile();
    return () => controller.abort();
  }, [id]);

  if (error) return <p role="alert">{error}</p>;
  if (!profile) return <p role="status">Loading profile...</p>;

  const socials = Object.entries(SOCIALS).filter(([key]) =>
    /^https?:\/\//i.test(profile[key] || "")
  );

  return (
    <section className="public-profile">
      <div className="profile-form-header">
        <h1>{profile.display_name}</h1>
        <p>{profile.full_name}</p>
        {profile.bio && <p>{profile.bio}</p>}
      </div>

      <div className="profile-form">
        <dl>
          {Object.entries(DETAILS)
            .filter(([key]) => profile[key])
            .map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{profile[key]}</dd>
              </div>
            ))}
        </dl>

        {socials.map(([key, label]) => (
          <p key={key}>
            <a href={profile[key]} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          </p>
        ))}

        {token && String(myId) === id && (
          <Link to={`/profile/${id}/edit`}>Edit Profile</Link>
        )}
        {token && String(myId) === id && <ProfileQR id={id} />}
      </div>
    </section>
  );
}

export default PublicProfile;