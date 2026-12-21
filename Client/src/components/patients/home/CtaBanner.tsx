import { css } from "../../styles";

export const CtaBanner = () => (
  <div style={{
    margin: "0 60px 72px",
    background: "linear-gradient(135deg, #071b54 0%, #1560e8 50%, #1a9ed4 100%)",
    borderRadius: 24, padding: "56px 64px",
    display: "flex", alignItems: "center", justifyContent: "space-between", gap: 32,
    position: "relative", overflow: "hidden",
  }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,.06) 1px, transparent 1px)", backgroundSize: "22px 22px", pointerEvents: "none" }} />
    <div style={{ position: "relative", zIndex: 1 }}>
      <div style={{ fontFamily: "Fraunces, serif", fontSize: "clamp(22px,2.5vw,32px)", fontWeight: 700, color: "white", lineHeight: 1.25, marginBottom: 10 }}>
        Your Health is Our<br /><em style={{ fontStyle: "italic", color: "rgba(255,255,255,.6)" }}>Top Priority</em>
      </div>
      <div style={{ fontSize: 14, color: "rgba(255,255,255,.6)", lineHeight: 1.6 }}>Join thousands of patients who trust TakeCare.</div>
    </div>
    <div style={{ display: "flex", gap: 12, flexShrink: 0, position: "relative", zIndex: 1 }}>
      <a href="register.html" style={{ padding: "13px 26px", border: "none", borderRadius: 11, background: "white", color: css.blue, fontSize: 14, fontWeight: 700, textDecoration: "none", transition: "all .2s" }}>Get Started Free</a>
      <a href="#doctors" style={{ padding: "13px 26px", border: "1.5px solid rgba(255,255,255,.35)", borderRadius: 11, background: "transparent", color: "white", fontSize: 14, fontWeight: 600, textDecoration: "none" }}>Browse Doctors</a>
    </div>
  </div>
);
