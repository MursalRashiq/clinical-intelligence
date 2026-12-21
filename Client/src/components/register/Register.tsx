import { useState, useCallback, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { registerUser, clearError } from "../../features/authSlice";

// ─── Types ────────────────────────────────────────────────────────────────────

type Gender = "male" | "female" | "other";

interface RegistrationFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  gender: Gender | "";
  bloodGroup: string;
  password: string;
  confirmPassword: string;
  termsAccepted: boolean;
}

interface CountryCode {
  flag: string;
  code: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const COUNTRY_CODES: CountryCode[] = [
  { flag: "🇮🇳", code: "+91" },
  { flag: "🇺🇸", code: "+1" },
  { flag: "🇬🇧", code: "+44" },
  { flag: "🇦🇺", code: "+61" },
  { flag: "🇦🇪", code: "+971" },
  { flag: "🇨🇦", code: "+1" },
];

const BLOOD_GROUPS = ["A+", "A−", "B+", "B−", "AB+", "AB−", "O+", "O−"] as const;

const INITIAL_FORM: RegistrationFormValues = {
  firstName:       "",
  lastName:        "",
  email:           "",
  phone:           "",
  dob:             "",
  gender:          "",
  bloodGroup:      "",
  password:        "",
  confirmPassword: "",
  termsAccepted:   false,
};

// ─── Theme ────────────────────────────────────────────────────────────────────

const t = {
  blue: "#1560e8",
  blue2: "#0d4bc4",
  teal: "#00bfa5",
  blueLight: "#e8f0fe",
  blueXLight: "#f4f7fe",
  text: "#0f1c2e",
  sub: "#5a6a80",
  border: "#dde6f5",
  bg: "#f4f7fe",
} as const;

// ─── Small reusable pieces ────────────────────────────────────────────────────

const HeartbeatIcon = ({ size = 20, color = "white" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
  </svg>
);

const GoogleIcon = () => (
  <svg width={20} height={20} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

// Icon inside input field
const FieldIcon = ({ path, extra }: { path: React.ReactNode; extra?: React.ReactNode }) => (
  <svg
    viewBox="0 0 24 24" fill="none" stroke={t.sub} strokeWidth="2"
    style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)", width: 16, height: 16, pointerEvents: "none" }}
  >
    {path}
    {extra}
  </svg>
);

interface FieldWrapperProps {
  label: string;
  labelNote?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

const FieldWrapper = ({ label, labelNote, children, style }: FieldWrapperProps) => (
  <div style={{ marginBottom: 15, flex: 1, ...style }}>
    <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".9px", color: t.sub, marginBottom: 6 }}>
      {label}
      {labelNote && (
        <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, color: "#9ab", marginLeft: 6 }}>
          {labelNote}
        </span>
      )}
    </label>
    {children}
  </div>
);

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 13px 12px 40px",
  border: `1.5px solid ${t.border}`,
  borderRadius: 11,
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontSize: 14,
  color: t.text,
  background: t.bg,
  outline: "none",
  transition: "border .2s, background .2s",
  appearance: "none" as const,
};

// ─── Toast ────────────────────────────────────────────────────────────────────

interface ToastState {
  message: string;
  visible: boolean;
  isError: boolean;
}

const Toast = ({ toast }: { toast: ToastState }) => (
  <div style={{
    position: "fixed",
    bottom: 28,
    left: "50%",
    transform: `translateX(-50%) translateY(${toast.visible ? "0" : "80px"})`,
    background: "#0f1c2e",
    color: "white",
    borderRadius: 12,
    padding: "14px 24px",
    fontSize: 14,
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    gap: 10,
    boxShadow: "0 8px 32px rgba(0,0,0,.2)",
    transition: "transform .4s cubic-bezier(.34,1.56,.64,1)",
    zIndex: 99,
    whiteSpace: "nowrap",
  }}>
    <div style={{
      width: 22, height: 22, borderRadius: "50%",
      background: toast.isError ? "#ef4444" : "#16a34a",
      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
    }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" width={12} height={12}>
        {toast.isError
          ? <><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></>
          : <polyline points="20 6 9 17 4 12" />
        }
      </svg>
    </div>
    <span>{toast.message}</span>
  </div>
);

// ─── Left Panel ───────────────────────────────────────────────────────────────

const LeftPanel = () => {
  const [imgError, setImgError] = useState(false);

  return (
    <div style={{
      flex: 1, position: "relative", overflow: "hidden",
      background: "linear-gradient(155deg,#061440 0%,#0b2d9e 38%,#1560e8 68%,#1591d4 100%)",
    }}>
      {/* dot grid */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage: "radial-gradient(rgba(255,255,255,.07) 1px,transparent 1px)",
        backgroundSize: "26px 26px",
        maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%,black,transparent)",
      }} />

      {/* Rings */}
      {[
        { width: 740, height: 740, top: -260, left: -260 },
        { width: 480, height: 480, top: -110, left: -70 },
      ].map((r, i) => (
        <div key={i} style={{
          position: "absolute", borderRadius: "50%",
          border: "1px solid rgba(255,255,255,.08)", pointerEvents: "none",
          width: r.width, height: r.height, top: r.top, left: r.left,
        }} />
      ))}

      {/* ✚ crosses */}
      {[
        { top: "7%", right: "9%", left: "auto", bottom: "auto", delay: ".2s" },
        { top: "25%", right: "28%", left: "auto", bottom: "auto", delay: "1.4s" },
        { bottom: "30%", right: "5%", top: "auto", left: "auto", delay: "2.1s" },
        { bottom: "12%", left: "16%", top: "auto", right: "auto", delay: ".9s" },
      ].map((pos, i) => (
        <span key={i} style={{
          position: "absolute", color: "rgba(255,255,255,.14)", fontSize: 16,
          animation: `twinkle 3.5s ease-in-out ${pos.delay} infinite`,
          top: pos.top, right: pos.right, bottom: pos.bottom, left: pos.left,
        }}>✚</span>
      ))}

      {/* Logo */}
      <Link to="/" style={{ position: "absolute", top: 34, left: 38, zIndex: 4, display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(255,255,255,.14)", border: "1.5px solid rgba(255,255,255,.22)", display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(10px)" }}>
          <HeartbeatIcon size={20} />
        </div>
        <span style={{ fontFamily: "Fraunces, serif", fontSize: 22, color: "white", fontWeight: 700 }}>TakeCare</span>
      </Link>

      {/* Floating badges */}
      {[
        { cls: "fb1", top: "20%", right: "6%", bottom: "auto", iconBg: "#e8f0fe", icon: "🏥", num: "500+", lbl: "Verified Doctors", delay: "0s" },
        { cls: "fb2", top: "42%", right: "5%", bottom: "auto", iconBg: "#e0f7f4", icon: "⭐", num: "12K+", lbl: "Happy Patients", delay: "2s" },
      ].map(({ cls, top, right, iconBg, icon, num, lbl, delay }) => (
        <div key={cls} style={{
          position: "absolute", background: "rgba(255,255,255,.94)", borderRadius: 14,
          backdropFilter: "blur(10px)", boxShadow: "0 8px 30px rgba(0,0,0,.15)",
          display: "flex", alignItems: "center", gap: 10, padding: "11px 15px",
          animation: `bob 5s ease-in-out ${delay} infinite`, top, right,
        }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: iconBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>{icon}</div>
          <div>
            <div style={{ fontFamily: "Fraunces, serif", fontSize: 18, fontWeight: 700, color: t.text }}>{num}</div>
            <div style={{ fontSize: 11, color: t.sub, marginTop: 1 }}>{lbl}</div>
          </div>
        </div>
      ))}

      {/* Doctor photo */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        {!imgError ? (
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=600&q=90&fit=crop&crop=faces,top"
            alt="Doctor"
            onError={() => setImgError(true)}
            style={{ width: "80%", maxWidth: 420, objectFit: "cover", objectPosition: "top center", display: "block", filter: "drop-shadow(0 -20px 55px rgba(0,0,0,.32))", animation: "rise .9s ease both" }}
          />
        ) : (
          <div style={{ width: "80%", maxWidth: 420, height: 500, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90 }}>👩⚕️</div>
        )}
      </div>

      {/* Bottom overlay */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 3, padding: "30px 40px", background: "linear-gradient(to top,rgba(4,12,46,.92) 0%,transparent 100%)" }}>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: 24, color: "white", fontWeight: 700, lineHeight: 1.3, marginBottom: 6 }}>
          Join <em style={{ fontStyle: "italic", color: "rgba(255,255,255,.55)" }}>Thousands</em> of<br />Patients Today
        </div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,.45)", lineHeight: 1.65, marginBottom: 16 }}>
          Create your free account and get instant access to the best healthcare professionals near you.
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["🔒 Secure & Private", "⚡ Instant Access", "💊 Free to Register"].map((chip) => (
            <div key={chip} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.18)", borderRadius: 100, padding: "6px 14px", backdropFilter: "blur(10px)" }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,.85)" }}>{chip}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes twinkle{0%,100%{opacity:.15;transform:scale(1)}50%{opacity:.65;transform:scale(1.3)}}
        @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
        @keyframes rise{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:translateY(0)}}
      `}</style>
    </div>
  );
};

// ─── Phone Field ──────────────────────────────────────────────────────────────

interface PhoneFieldProps {
  value: string;
  onChange: (val: string) => void;
}

const PhoneField = ({ value, onChange }: PhoneFieldProps) => {
  const [codeIdx, setCodeIdx] = useState(0);
  const [focused, setFocused] = useState(false);

  const cycleCode = () => setCodeIdx((i) => (i + 1) % COUNTRY_CODES.length);
  const current = COUNTRY_CODES[codeIdx];

  return (
    <div style={{
      display: "flex",
      border: `1.5px solid ${focused ? t.blue : t.border}`,
      borderRadius: 11, overflow: "hidden",
      background: focused ? t.blueXLight : t.bg,
      transition: "border .2s, background .2s",
    }}>
      <button
        type="button"
        onClick={cycleCode}
        style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 12px", borderRight: `1.5px solid ${t.border}`, fontSize: 13, fontWeight: 700, color: t.sub, cursor: "pointer", background: "white", whiteSpace: "nowrap", flexShrink: 0, border: "none" }}
        title="Tap to change country"
      >
        <span>{current.flag}</span>
        <span>{current.code}</span>
        <svg width={10} height={10} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <input
        type="tel"
        value={value}
        placeholder="98765 43210"
        maxLength={15}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{ flex: 1, border: "none", background: "transparent", padding: "12px 13px", fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: 14, color: t.text, outline: "none" }}
      />
    </div>
  );
};

// ─── Gender Selector ──────────────────────────────────────────────────────────

interface GenderSelectorProps {
  value: string;
  onChange: (val: string) => void;
}

const GenderSelector = ({ value, onChange }: GenderSelectorProps) => {
  const options: { val: string; label: string }[] = [
    { val: "male", label: "♂ Male" },
    { val: "female", label: "♀ Female" },
    { val: "other", label: "⚧ Other" },
  ];

  return (
    <div style={{ display: "flex", gap: 9 }}>
      {options.map(({ val, label }) => {
        const checked = value === val;
        return (
          <label key={val} style={{
            flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            padding: "11px 8px", borderRadius: 11, fontSize: 13, fontWeight: 600,
            cursor: "pointer", transition: "all .2s",
            border: `1.5px solid ${checked ? t.blue : t.border}`,
            color: checked ? t.blue : t.sub,
            background: checked ? t.blueLight : t.bg,
          }}>
            <input
              type="radio"
              name="gender"
              value={val}
              checked={checked}
              onChange={() => onChange(val)}
              style={{ position: "absolute", opacity: 0, width: 0, height: 0 }}
            />
            {label}
          </label>
        );
      })}
    </div>
  );
};

// ─── Registration Form ────────────────────────────────────────────────────────

interface RegistrationFormProps {
  onShowToast: (msg: string, isError?: boolean) => void;
}

const RegistrationForm = ({ onShowToast }: RegistrationFormProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error, registrationEmail } = useAppSelector((state) => state.auth);
  const [form, setForm] = useState<RegistrationFormValues>(INITIAL_FORM);

  console.log("RegistrationForm rendering. Loading:", loading, "RegistrationEmail:", registrationEmail);

  useEffect(() => {
    if (registrationEmail) {
      navigate("/otp");
    }
  }, [registrationEmail, navigate]);

  useEffect(() => {
    if (error) {
      onShowToast(error, true);
      dispatch(clearError());
    }
  }, [error, onShowToast, dispatch]);

  const set = useCallback(<K extends keyof RegistrationFormValues>(key: K, val: RegistrationFormValues[K]) => {
    setForm((f) => ({ ...f, [key]: val }));
  }, []);

  const maxDob = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return d.toISOString().split("T")[0];
  })();

  const handleGoogle = () => {
    onShowToast("Redirecting to Google…");
    setTimeout(() => (window.location.href = "/dashboard.html"), 1600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Registration form submitted:", form);
    
    if (!form.firstName || !form.lastName) { 
      console.log("Validation failed: name missing");
      onShowToast("Please enter your first and last name", true); 
      return; 
    }
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { 
      console.log("Validation failed: invalid email");
      onShowToast("Please enter a valid email address", true); 
      return; 
    }
    if (!form.phone || form.phone.replace(/\s/g, "").length < 7) { 
      console.log("Validation failed: phone missing or too short");
      onShowToast("Please enter a valid phone number", true); 
      return; 
    }
    if (!form.password || form.password.length < 6) { 
      console.log("Validation failed: password too short");
      onShowToast("Password must be at least 6 characters", true); 
      return; 
    }
    if (form.password !== form.confirmPassword) { 
      console.log("Validation failed: password mismatch");
      onShowToast("Passwords do not match", true); 
      return; 
    }
    if (!form.termsAccepted) { 
      console.log("Validation failed: terms not accepted");
      onShowToast("Please accept the Terms of Service", true); 
      return; 
    }

    console.log("Dispatching registerUser...");
    dispatch(registerUser({
      FName: form.firstName,
      LName: form.lastName,
      Email: form.email,
      PhoneNo: form.phone,
      DateOfBirth: form.dob,
      Gender: form.gender,
      BloodGroup: form.bloodGroup,
      Password: form.password,
      ConfirmPassword: form.confirmPassword
    }));
  };

  const userIcon = (
    <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>
  );
  const calIcon = (
    <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>
  );
  const emailIcon = (
    <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></>
  );
  const bloodIcon = <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />;
  const lockIcon = (
    <><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>
  );

  return (
    <div style={{ width: 500, flexShrink: 0, background: "white", display: "flex", flexDirection: "column", overflowY: "auto", position: "relative" }}>
      {/* top accent */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: `linear-gradient(90deg, ${t.blue}, ${t.teal})`, zIndex: 1 }} />

      <div style={{ padding: "44px 50px 36px", flex: 1 }}>

        {/* Project badge */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 7, background: t.blueLight, border: "1px solid rgba(21,96,232,.15)", borderRadius: 100, padding: "5px 14px", fontSize: 12, fontWeight: 700, color: t.blue, marginBottom: 16 }}>
          <HeartbeatIcon size={13} color={t.blue} />
          TakeCare — Online Medical Center
        </div>

        <div style={{ fontFamily: "Fraunces, serif", fontSize: 28, fontWeight: 700, color: t.text, lineHeight: 1.15, marginBottom: 5 }}>
          Patient <span style={{ color: t.blue }}>Registration</span>
        </div>
        <div style={{ fontSize: 14, color: t.sub, marginBottom: 26, lineHeight: 1.55 }}>
          Create your free account to book appointments and manage your health journey.
        </div>

        {/* Google */}
        <button type="button" onClick={handleGoogle} style={{ width: "100%", padding: "13px 14px", border: `1.5px solid ${t.border}`, borderRadius: 12, background: "white", fontFamily: "inherit", fontSize: 14, fontWeight: 600, color: t.text, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 18 }}>
          <GoogleIcon />
          Continue with Google
        </button>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 20 }}>
          <div style={{ flex: 1, height: 1, background: t.border }} />
          <div style={{ fontSize: 12, fontWeight: 600, color: t.sub, whiteSpace: "nowrap" }}>or fill in your details</div>
          <div style={{ flex: 1, height: 1, background: t.border }} />
        </div>

        <form onSubmit={handleSubmit} noValidate>

          {/* First + Last name */}
          <div style={{ display: "flex", gap: 14 }}>
            <FieldWrapper label="First Name">
              <div style={{ position: "relative" }}>
                <FieldIcon path={userIcon} />
                <input type="text" value={form.firstName} placeholder="Jane" onChange={(e) => set("firstName", e.target.value)} style={inputStyle} />
              </div>
            </FieldWrapper>
            <FieldWrapper label="Last Name">
              <div style={{ position: "relative" }}>
                <FieldIcon path={userIcon} />
                <input type="text" value={form.lastName} placeholder="Smith" onChange={(e) => set("lastName", e.target.value)} style={inputStyle} />
              </div>
            </FieldWrapper>
          </div>

          {/* Email */}
          <FieldWrapper label="Email Address">
            <div style={{ position: "relative" }}>
              <FieldIcon path={emailIcon} />
              <input type="email" value={form.email} placeholder="jane@example.com" onChange={(e) => set("email", e.target.value)} style={inputStyle} />
            </div>
          </FieldWrapper>

          {/* Phone */}
          <FieldWrapper label="Phone Number">
            <PhoneField value={form.phone} onChange={(v) => set("phone", v)} />
          </FieldWrapper>

          {/* DOB + Gender */}
          <div style={{ display: "flex", gap: 14 }}>
            <FieldWrapper label="Date of Birth">
              <div style={{ position: "relative" }}>
                <FieldIcon path={calIcon} />
                <input type="date" value={form.dob} max={maxDob} onChange={(e) => set("dob", e.target.value)} style={{ ...inputStyle, paddingLeft: 40 }} />
              </div>
            </FieldWrapper>
            <FieldWrapper label="Gender">
              <GenderSelector value={form.gender} onChange={(v) => set("gender", v as Gender)} />
            </FieldWrapper>
          </div>

          {/* Blood group */}
          <FieldWrapper label="Blood Group" labelNote="(optional)">
            <div style={{ position: "relative" }}>
              <FieldIcon path={bloodIcon} />
              <div style={{ position: "absolute", right: 13, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: t.sub, pointerEvents: "none" }}>▾</div>
              <select value={form.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)} style={{ ...inputStyle, paddingRight: 32 }}>
                <option value="">Select blood group</option>
                {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
          </FieldWrapper>

          {/* Password fields */}
          <div style={{ display: "flex", gap: 14 }}>
            <FieldWrapper label="Password">
              <div style={{ position: "relative" }}>
                <FieldIcon path={lockIcon} />
                <input type="password" value={form.password} placeholder="••••••••" onChange={(e) => set("password", e.target.value)} style={inputStyle} />
              </div>
            </FieldWrapper>
            <FieldWrapper label="Confirm Password">
              <div style={{ position: "relative" }}>
                <FieldIcon path={lockIcon} />
                <input type="password" value={form.confirmPassword} placeholder="••••••••" onChange={(e) => set("confirmPassword", e.target.value)} style={inputStyle} />
              </div>
            </FieldWrapper>
          </div>

          {/* Terms */}
          <div style={{ background: t.bg, border: `1.5px solid ${t.border}`, borderRadius: 12, padding: "14px 16px", marginBottom: 20, display: "flex", gap: 11, alignItems: "flex-start" }}>
            <input
              type="checkbox"
              checked={form.termsAccepted}
              onChange={(e) => set("termsAccepted", e.target.checked)}
              style={{ width: 16, height: 16, accentColor: t.blue, cursor: "pointer", flexShrink: 0, marginTop: 2 }}
            />
            <div style={{ fontSize: 13, color: t.sub, lineHeight: 1.6 }}>
              I agree to TakeCare's{" "}
              <a href="#" style={{ color: t.blue, fontWeight: 600, textDecoration: "none" }}>Terms of Service</a>{" "}
              and{" "}
              <a href="#" style={{ color: t.blue, fontWeight: 600, textDecoration: "none" }}>Privacy Policy</a>.
              I consent to my health data being stored securely for care purposes.
            </div>
          </div>

          {/* Submit */}
          <button type="submit" disabled={loading} style={{ width: "100%", padding: 14, border: "none", borderRadius: 12, background: loading ? "#cbd5e1" : `linear-gradient(135deg, ${t.blue}, ${t.blue2})`, color: "white", fontFamily: "inherit", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", boxShadow: loading ? "none" : "0 6px 22px rgba(21,96,232,.28)", display: "flex", alignItems: "center", justifyContent: "center", gap: 9 }}>
            {loading ? (
              <span>Registering...</span>
            ) : (
              <>
                <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                  <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
                </svg>
                Create My Patient Account
              </>
            )}
          </button>

        </form>
      </div>

      {/* Sign in strip */}
      <div style={{ padding: "18px 50px 26px", borderTop: `1px solid ${t.border}`, background: t.bg, textAlign: "center", fontSize: 14, color: t.sub }}>
        Already have an account?{" "}
        <Link to="/login" style={{ color: t.blue, fontWeight: 700, textDecoration: "none", marginLeft: 5 }}>
          Login →
        </Link>
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

const RegisterPage = () => {
  const [toast, setToast] = useState<{ message: string; visible: boolean; isError: boolean }>({
    message: "", visible: false, isError: false,
  });

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, visible: true, isError });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 3500);
  }, []);

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <LeftPanel />
      <RegistrationForm onShowToast={showToast} />
      <Toast toast={toast} />
    </div>
  );
};

export default RegisterPage;
