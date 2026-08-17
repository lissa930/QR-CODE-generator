import { Phone, Mail, MessageCircle } from "lucide-react";

function ProfileCard() {
  return (
    <div className="hero-card">
      <div className="qr-placeholder">
        QR
      </div>

      <h2>John Banda</h2>
      <p>Software Developer</p>

      <div className="card-info">
        <span>
          <Phone size={16} />
          +265 99 123 4567
        </span>

        <span>
          <Mail size={16} />
          john@example.com
        </span>

        <span>
          <MessageCircle size={16} />
          WhatsApp
        </span>
      </div>
    </div>
  );
}

export default ProfileCard;