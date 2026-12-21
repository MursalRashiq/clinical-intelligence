import { css } from "./styles";
import { HeartbeatIcon } from "./Logo";

export const Footer = () => (
  <footer style={{ background: "#0c1629", color: "rgba(255,255,255,.4)", padding: "40px 60px 28px" }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, paddingBottom: 28, borderBottom: "1px solid rgba(255,255,255,.07)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: `linear-gradient(135deg, ${css.blue}, ${css.teal})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <HeartbeatIcon size={16} />
        </div>
        <span style={{ fontFamily: "Fraunces, serif", fontSize: 18, color: "white", fontWeight: 700 }}>TakeCare</span>
      </div>
      <div style={{ display: "flex", gap: 20 }}>
        {["Home", "Doctors", "About", "Privacy", "Contact"].map(l => (
          <a key={l} href="#" style={{ fontSize: 13, color: "rgba(255,255,255,.36)", textDecoration: "none" }}>{l}</a>
        ))}
      </div>
    </div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12 }}>
      <span>© 2025 TakeCare — All Rights Reserved</span>
      <div style={{ display: "flex", gap: 6 }}>
        {["Visa", "Mastercard", "UPI", "PayPal"].map(p => (
          <div key={p} style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 6, padding: "4px 10px", fontSize: 11, fontWeight: 600 }}>{p}</div>
        ))}
      </div>
    </div>
  </footer>
);
