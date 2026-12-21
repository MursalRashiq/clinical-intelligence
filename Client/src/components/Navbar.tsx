import { css } from "./styles";
import { Logo } from "./Logo";
import { Link } from "react-router-dom";

export const Navbar = () => (
  <nav style={{
    position: "sticky", top: 0, zIndex: 100,
    background: "rgba(255,255,255,.96)", backdropFilter: "blur(16px)",
    borderBottom: `1px solid ${css.border}`,
    height: 66, padding: "0 60px",
    display: "flex", alignItems: "center", gap: 28,
  }}>
    <Logo />
    <div style={{ display: "flex", gap: 4 }}>
      {["Home", "Doctors", "About", "Contact"].map((link) => (
        <a key={link} href={link === "Doctors" ? "#doctors" : "#"}
          style={{ fontSize: 14, fontWeight: 500, color: css.sub, textDecoration: "none", padding: "6px 12px", borderRadius: 8, transition: "all .2s" }}
          onMouseEnter={e => { (e.target as HTMLElement).style.color = css.blue; (e.target as HTMLElement).style.background = css.blueLight; }}
          onMouseLeave={e => { (e.target as HTMLElement).style.color = css.sub; (e.target as HTMLElement).style.background = "transparent"; }}
        >{link}</a>
      ))}
    </div>
    <div style={{ display: "flex", gap: 8 }}>
      <Link to="/login" style={{
        padding: "8px 20px", border: `1.5px solid ${css.blue}`, borderRadius: 8,
        background: "white", color: css.blue, fontSize: 14, fontWeight: 600, textDecoration: "none",
      }}>Login</Link>
      <Link to="/register" style={{
        padding: "8px 20px", border: "none", borderRadius: 8,
        background: `linear-gradient(135deg, ${css.blue}, ${css.blue2})`,
        color: "white", fontSize: 14, fontWeight: 600, textDecoration: "none",
        boxShadow: "0 3px 12px rgba(21,96,232,.25)",
      }}>Sign Up</Link>
    </div>
  </nav>
);
