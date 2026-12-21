import { css } from "./styles";

export const HeartbeatIcon = ({ size = 20, color = "white" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

export const Logo = () => (
  <a href="#" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", marginRight: "auto" }}>
    <div style={{
      width: 38, height: 38, borderRadius: 10,
      background: `linear-gradient(135deg, ${css.blue}, ${css.teal})`,
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 4px 12px rgba(21,96,232,.25)",
    }}>
      <HeartbeatIcon size={19} />
    </div>
    <span style={{ fontFamily: "Fraunces, serif", fontSize: 20, fontWeight: 700, color: css.text }}>
      Take<span style={{ color: css.blue }}>Care</span>
    </span>
  </a>
);
