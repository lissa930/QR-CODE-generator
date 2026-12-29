import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";

function ProfileQR({ id }) {
  const [show, setShow] = useState(false);
  const boxRef = useRef(null);

  // The address the QR code opens when scanned
  const url = `${window.location.origin}/profile/${id}`;

  function downloadQR() {
    const canvas = boxRef.current.querySelector("canvas");
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `qrprofile-${id}.png`;
    link.click();
  }

  if (!show) {
    return (
      <button type="button" className="primary-btn" onClick={() => setShow(true)}>
        Create QR Code
      </button>
    );
  }

  return (
    <div ref={boxRef} style={{ textAlign: "center" }}>
      <QRCodeCanvas
        value={url}
        size={512}
        marginSize={4}
        style={{ width: 220, height: 220 }}
      />
      <p style={{ margin: "8px 0", overflowWrap: "anywhere" }}>{url}</p>
      <button type="button" className="primary-btn" onClick={downloadQR}>
        Download QR Code
      </button>
    </div>
  );
}

export default ProfileQR;