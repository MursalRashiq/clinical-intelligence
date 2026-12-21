import { useState } from "react";
import { css } from "../../styles";
import { HeartbeatIcon } from "../../Logo";
import { StatItem } from "./StatItem";

export const Hero = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <div style={{
      padding: "80px 60px 0",
      background: "linear-gradient(160deg, #f4f7fe 0%, #eaf0fd 60%, #e0edfb 100%)",
      display: "flex", alignItems: "flex-end", gap: 60,
      minHeight: 600, overflow: "hidden", position: "relative",
    }}>
      {/* dot grid */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: "radial-gradient(rgba(21,96,232,.05) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }} />

      {/* Text */}
      <div style={{ flex: 1, paddingBottom: 80, position: "relative", zIndex: 1 }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 7,
          background: css.blueLight, border: `1px solid rgba(21,96,232,.15)`,
          borderRadius: 100, padding: "6px 14px", fontSize: 12, fontWeight: 700, color: css.blue, marginBottom: 22,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: css.teal, display: "inline-block" }} />
          Online Medical Center
        </div>

        <h1 style={{ fontFamily: "Fraunces, serif", fontSize: "clamp(36px,4.5vw,56px)", fontWeight: 700, color: css.text, lineHeight: 1.12, marginBottom: 18 }}>
          Find the Best<br />
          <em style={{ fontStyle: "italic", color: css.blue }}>Doctors</em> Near You
        </h1>

        <p style={{ fontSize: 16, color: css.sub, lineHeight: 1.7, maxWidth: 440, marginBottom: 34 }}>
          Book appointments with verified specialists, manage prescriptions, and take control of your health — all in one place.
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <a href="doctors.html" style={{
            padding: "14px 30px", border: "none", borderRadius: 12,
            background: `linear-gradient(135deg, ${css.blue}, ${css.blue2})`,
            color: "white", fontSize: 15, fontWeight: 700, textDecoration: "none",
            boxShadow: "0 6px 22px rgba(21,96,232,.28)",
            display: "inline-flex", alignItems: "center", gap: 8,
          }}>
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            Find a Doctor
          </a>
          <a href="register.html" style={{
            padding: "14px 28px", border: `1.5px solid ${css.border}`, borderRadius: 12,
            background: "white", color: css.text, fontSize: 15, fontWeight: 600, textDecoration: "none",
            display: "inline-flex", alignItems: "center", gap: 8,
          }}>
            Register Free
          </a>
        </div>

        <div style={{ display: "flex", gap: 28, marginTop: 40 }}>
          <StatItem num="500+" label="Doctors" />
          <StatItem num="12K+" label="Patients" />
          <StatItem num="98%" label="Satisfaction" />
          <StatItem num="24/7" label="Support" />
        </div>
      </div>

      {/* Doctor photo */}
      <div style={{ flexShrink: 0, width: 380, position: "relative", zIndex: 1 }}>
        {/* Floating badge */}
        <div style={{
          position: "absolute", bottom: 40, left: -20, zIndex: 2,
          background: "white", borderRadius: 14, padding: "12px 18px",
          display: "flex", alignItems: "center", gap: 10,
          boxShadow: "0 8px 28px rgba(21,96,232,.14)",
          animation: "float-y 4s ease-in-out infinite",
        }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: css.blueLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <HeartbeatIcon size={17} color={css.blue} />
          </div>
          <div>
            <div style={{ fontFamily: "Fraunces, serif", fontSize: 17, fontWeight: 700, color: css.text }}>Next Slot</div>
            <div style={{ fontSize: 11, color: css.sub }}>Today 2:00 PM</div>
          </div>
        </div>

        {!imgError ? (
          <img
            src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=600&q=85&fit=crop&crop=faces,top"
            alt="Doctor"
            onError={() => setImgError(true)}
            style={{ width: "100%", display: "block", objectFit: "cover", objectPosition: "top center", borderRadius: "24px 24px 0 0", boxShadow: "-12px -12px 40px rgba(21,96,232,.1)" }}
          />
        ) : (
          <div style={{ width: "100%", height: 420, background: "linear-gradient(160deg,#c8d9f8,#a0bef5)", borderRadius: "24px 24px 0 0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 80 }}>👨‍⚕️</div>
        )}
      </div>

      <style>{`@keyframes float-y{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}`}</style>
    </div>
  );
};
