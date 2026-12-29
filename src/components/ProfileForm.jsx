import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { UserRound, Phone, Mail, BriefcaseBusiness, Share2 } from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL}/api/profiles`;

// form field name -> database column name
const COLUMNS = {
  fullName: "full_name",
  displayName: "display_name",
  bio: "bio",
  phone: "phone",
  email: "email",
  whatsapp: "whatsapp",
  company: "company",
  jobTitle: "job_title",
  industry: "industry",
  businessEmail: "business_email",
  linkedin: "linkedin",
  tiktok: "tiktok",
  facebook: "facebook",
  instagram: "instagram",
};

const SOCIALS = ["linkedin", "tiktok", "facebook", "instagram"];

const EMPTY = Object.fromEntries(Object.keys(COLUMNS).map((key) => [key, ""]));

function ProfileForm({ token }) {
  const navigate = useNavigate();
  const { id } = useParams(); // has a value only on the edit page
  const isEditing = Boolean(id);

  const [profile, setProfile] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loaded, setLoaded] = useState(false);

  // When editing, fill the form with the saved details
  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    async function loadProfile() {
      try {
        const response = await fetch(`${API_URL}/${id}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Failed to load profile");

        const data = await response.json();
        setProfile(
          Object.fromEntries(
            Object.entries(COLUMNS).map(([field, column]) => [
              field,
              data.profile[column] || "",
            ])
          )
        );
        setLoaded(true);
      } catch (error) {
        if (error.name !== "AbortError") {
          setMessage("Unable to load your profile. Refresh the page.");
        }
      }
    }

    loadProfile();
    return () => controller.abort();
  }, [id]);

  function handleChange(event) {
    const { name, value } = event.target;
    setProfile((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  }

  function validateForm() {
    const newErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^(?:\+265|265|0)?[1-9]\d{8}$/; // Malawi numbers

    if (!profile.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    } else if (profile.fullName.trim().length < 2) {
      newErrors.fullName = "Name must have at least 2 characters.";
    }

    if (!profile.displayName.trim()) {
      newErrors.displayName = "Display name is required.";
    }

    if (profile.bio.length > 250) {
      newErrors.bio = "Bio cannot exceed 250 characters.";
    }

    if (profile.email && !emailPattern.test(profile.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (profile.businessEmail && !emailPattern.test(profile.businessEmail)) {
      newErrors.businessEmail = "Enter a valid business email.";
    }

    ["phone", "whatsapp"].forEach((field) => {
      const number = profile[field].replace(/[\s-]/g, "");
      if (profile[field] && !phonePattern.test(number)) {
        newErrors[field] = "Enter a valid Malawi phone number.";
      }
    });

    SOCIALS.forEach((field) => {
      if (profile[field] && !/^https?:\/\/\S+$/i.test(profile[field])) {
        newErrors[field] = "Enter a valid URL starting with https://";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (!validateForm()) return;

    try {
      const response = await fetch(isEditing ? `${API_URL}/${id}` : API_URL, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      navigate(`/profile/${data.profileId}`);
    } catch (error) {
      console.error("Error saving profile:", error);
      setMessage(error.message || "Unable to save your profile.");
    }
  }

  // Builds one label + input + error message
  function renderField(name, label, placeholder, type = "text") {
    return (
      <div className="form-group">
        <label htmlFor={name}>
          {name === "businessEmail" && <Mail size={18} />}
          {label}
        </label>
        <input
          id={name}
          name={name}
          type={type}
          value={profile[name]}
          onChange={handleChange}
          placeholder={placeholder}
        />
        {errors[name] && <small className="error">{errors[name]}</small>}
      </div>
    );
  }

  return (
    <section className="profile-form-section">
      <div className="profile-form-header">
        <p className="eyebrow">
          {isEditing ? "EDIT YOUR PROFILE" : "WELCOME TO QRPROFILE"}
        </p>
        <h1>
          {isEditing ? "Update your details." : "Create your digital profile."}
        </h1>
        <p>
          Add your personal, contact, business and social information.
          You decide what you want to share.
        </p>
      </div>

      <form className="profile-form" onSubmit={handleSubmit} noValidate>
        <div className="form-section">
          <div className="form-section-heading">
            <UserRound size={22} />
            <h2>Personal</h2>
          </div>
          {renderField("fullName", "Full Name *", "Enter your full name")}
          {renderField("displayName", "Display Name *", "How should your name appear?")}
          <div className="form-group">
            <label htmlFor="bio">Bio</label>
            <textarea
              id="bio"
              name="bio"
              rows="4"
              maxLength="250"
              value={profile.bio}
              onChange={handleChange}
              placeholder="Tell people a little about yourself"
            />
            <small>{profile.bio.length}/250 characters</small>
            {errors.bio && <small className="error">{errors.bio}</small>}
          </div>
        </div>

        <div className="form-section">
          <div className="form-section-heading">
            <Phone size={22} />
            <h2>Contact</h2>
          </div>
          {renderField("phone", "Phone Number", "+265 ...", "tel")}
          {renderField("email", "Email", "you@example.com", "email")}
          {renderField("whatsapp", "WhatsApp", "+265 ...", "tel")}
        </div>

        <div className="form-section">
          <div className="form-section-heading">
            <BriefcaseBusiness size={22} />
            <h2>Business</h2>
          </div>
          {renderField("company", "Company", "Company or organization")}
          {renderField("jobTitle", "Job Title", "e.g. Software Developer")}
          {renderField("industry", "Industry", "e.g. Technology")}
          {renderField("businessEmail", "Business Email", "business@example.com", "email")}
        </div>

        <div className="form-section">
          <div className="form-section-heading">
            <Share2 size={22} />
            <h2>Social Links</h2>
          </div>
          {SOCIALS.map((field) => (
            <div key={field}>
              {renderField(field, field.charAt(0).toUpperCase() + field.slice(1), "https://...", "url")}
            </div>
          ))}
        </div>

        {message && <p role="status">{message}</p>}

        <button
          type="submit"
          className="primary-btn profile-submit"
          disabled={isEditing && !loaded}
        >
          {isEditing ? "Save Changes" : "Create My Profile"}
        </button>
      </form>
    </section>
  );
}

export default ProfileForm;