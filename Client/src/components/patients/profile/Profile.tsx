import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { css as t } from "../../styles";
import { Navbar } from "../../Navbar";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { getProfile, logoutUser } from "../../../features/authSlice";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PatientInfo {
  firstName: string;
  lastName: string;
  dob: string;
  phone: string;
  email: string;
  bloodGroup: string;
}

interface Address {
  id: number;
  label: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

interface Patient {
  name: string;
  patientId: string;
  gender: string;
  age: string;
  avatar: string;
  info: PatientInfo;
  addresses: Address[];
}

type NavItem = "Dashboard" | "My Appointments" | "Wallet" | "Invoices" | "Message" | "Settings" | "Change Password" | "Logout";

// ─── Mock Data ────────────────────────────────────────────────────────────────

const PATIENT: Patient = {
  name:      "Mursal Rashik",
  patientId: "PT254654",
  gender:    "Female",
  age:       "21 years 8 Months",
  avatar:    "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&q=80&fit=crop&crop=faces",
  info: {
    firstName:  "Mursal",
    lastName:   "Rashik",
    dob:        "08/05/2003",
    phone:      "8921642524",
    email:      "Mursal@Gmail.Com",
    bloodGroup: "A+",
  },
  addresses: [
    {
      id: 1,
      label:   "Palakkad, Alathur",
      city:    "Palakkad",
      state:   "Kerala",
      country: "India",
      pincode: "678664",
    },
  ],
};

// ─── Icons ────────────────────────────────────────────────────────────────────

const Icon = ({ path, size = 16, color = t.sub }: { path: React.ReactNode; size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {path}
  </svg>
);

const icons = {
  heartbeat:   <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>,
  dashboard:   <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>,
  calendar:    <><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></>,
  wallet:      <><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 3H8a2 2 0 0 0-2 2v2h12V5a2 2 0 0 0-2-2z"/><circle cx="16" cy="14" r="1" fill="currentColor"/></>,
  invoice:     <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/></>,
  message:     <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></>,
  settings:    <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
  key:         <><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></>,
  logout:      <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
  person:      <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
  mappin:      <><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
  edit:        <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
  trash:       <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
  bell:        <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>,
  users:       <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
  plus:        <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
  chevronRight:<polyline points="9 18 15 12 9 6"/>,
  home:        <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
};

// ─── Hero Banner ─────────────────────────────────────────────────────────────

const HeroBanner = ({ label }: { label: string }) => (
  <div style={{ background: `linear-gradient(135deg, #071b54 0%, ${t.blue} 55%, #1a9ed4 100%)`, padding: "28px 40px 32px", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,.06) 1px, transparent 1px)", backgroundSize: "22px 22px", pointerEvents: "none" }} />
    {/* crosses */}
    {[{ top: "15%", left: "6%" }, { top: "60%", left: "18%" }, { top: "20%", right: "8%" }, { top: "65%", right: "15%" }].map((pos, i) => (
      <span key={i} style={{ position: "absolute", color: "rgba(255,255,255,.12)", fontSize: 14, ...pos }}>✚</span>
    ))}
    <div style={{ position: "relative", zIndex: 1 }}>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "rgba(255,255,255,.6)", marginBottom: 12 }}>
        <Icon path={icons.chevronRight} size={13} color="rgba(255,255,255,.4)" />
        <a href="/" style={{ color: "rgba(255,255,255,.6)", textDecoration: "none" }}>Home</a>
        <Icon path={icons.chevronRight} size={13} color="rgba(255,255,255,.4)" />
        <span style={{ color: "white", fontWeight: 600 }}>{label.toLowerCase()}</span>
      </div>
      <h1 style={{ fontFamily: "Fraunces, serif", fontSize: 28, fontWeight: 700, color: "white", marginBottom: 6 }}>{label}</h1>
      <p style={{ fontSize: 13, color: "rgba(255,255,255,.55)" }}>Book appointments with 500+ verified specialists across the country</p>
    </div>
  </div>
);

// ─── Sidebar ─────────────────────────────────────────────────────────────────

interface SidebarProps {
  patient: Patient;
  activeNav: NavItem;
  onNav: (item: NavItem) => void;
}

const navItems: { label: NavItem; icon: React.ReactNode; badge?: number }[] = [
  { label: "Dashboard",       icon: icons.dashboard  },
  { label: "My Appointments", icon: icons.calendar   },
  { label: "Wallet",          icon: icons.wallet     },
  { label: "Invoices",        icon: icons.invoice    },
  { label: "Message",         icon: icons.message, badge: 1 },
  { label: "Settings",        icon: icons.settings   },
  { label: "Change Password", icon: icons.key        },
  { label: "Logout",          icon: icons.logout     },
];

const Sidebar = ({ patient, activeNav, onNav }: SidebarProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);

  const handleNav = (label: NavItem) => {
    if (label === "Logout") {
      dispatch(logoutUser());
      navigate("/login");
      return;
    }
    onNav(label);
  };

  return (
    <div style={{ width: 220, flexShrink: 0, background: "white", border: `1.5px solid ${t.border}`, borderRadius: 16, overflow: "hidden", alignSelf: "flex-start", position: "sticky", top: 80 }}>
      {/* Patient card */}
      <div style={{ padding: "24px 16px 16px", textAlign: "center", borderBottom: `1px solid ${t.border}` }}>
        {/* Cover */}
        <div style={{ height: 72, background: `linear-gradient(135deg, ${t.blue}, #0a3ca0)`, borderRadius: 10, marginBottom: -28, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,.08) 1px, transparent 1px)", backgroundSize: "14px 14px" }} />
          {/* Medical cross pattern */}
          {[20, 60, 100, 145].map((x) => (
            <div key={x} style={{ position: "absolute", top: "50%", left: x, transform: "translateY(-50%)", color: "rgba(255,255,255,.15)", fontSize: 10 }}>✚</div>
          ))}
        </div>
        {/* Avatar */}
        <div style={{ position: "relative", display: "inline-block", marginBottom: 8 }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", border: "3px solid white", overflow: "hidden", background: t.blueLight, boxShadow: "0 3px 10px rgba(0,0,0,.12)" }}>
            {!imgError ? (
              <img src={patient.avatar} alt={patient.name} onError={() => setImgError(true)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>👩</div>
            )}
          </div>
          <div style={{ position: "absolute", bottom: 2, right: 2, width: 12, height: 12, background: "#16a34a", borderRadius: "50%", border: "2px solid white" }} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 14, color: t.text, marginBottom: 2 }}>{patient.name}</div>
        <div style={{ fontSize: 11, color: t.sub, marginBottom: 4 }}>Patient ID : {patient.patientId}</div>
        <div style={{ fontSize: 11, color: t.sub, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: t.blue, display: "inline-block" }} />
          {patient.gender} · {patient.age}
        </div>
      </div>

      {/* Nav */}
      <div style={{ padding: "8px 0" }}>
        {navItems.map(({ label, icon, badge }) => {
          const isActive = activeNav === label;
          return (
            <button key={label} onClick={() => handleNav(label)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", border: "none", background: isActive ? t.blueLight : "transparent", cursor: "pointer", textAlign: "left", borderLeft: `3px solid ${isActive ? t.blue : "transparent"}`, transition: "all .15s" }}>
              <Icon path={icon} size={15} color={isActive ? t.blue : t.sub} />
              <span style={{ fontSize: 13, fontWeight: isActive ? 700 : 500, color: isActive ? t.blue : t.sub, flex: 1 }}>{label}</span>
              {badge && (
                <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#f59e0b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "white" }}>{badge}</div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ─── Info Grid Cell ───────────────────────────────────────────────────────────

const InfoCell = ({ label, value, flex = 1 }: { label: string; value: string; flex?: number }) => (
  <div style={{ flex, minWidth: 120 }}>
    <div style={{ fontSize: 11, color: t.sub, fontWeight: 600, marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>{label}</div>
    <div style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{value}</div>
  </div>
);

// ─── Section Header ───────────────────────────────────────────────────────────

const SectionHeader = ({ icon, title, lastUpdated, onEdit, onDelete }: { icon: React.ReactNode; title: string; lastUpdated?: string; onEdit?: () => void; onDelete?: () => void }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Icon path={icon} size={15} color={t.blue} />
      <span style={{ fontSize: 13, fontWeight: 700, color: t.text, textTransform: "uppercase", letterSpacing: ".8px" }}>{title}</span>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      {lastUpdated && <span style={{ fontSize: 11, color: t.sub }}>LAST UPDATED: {lastUpdated}</span>}
      {onEdit && <button onClick={onEdit} style={{ background: "none", border: "none", cursor: "pointer", color: t.sub, padding: 4 }}><Icon path={icons.edit} size={13} color={t.sub} /></button>}
      {onDelete && <button onClick={onDelete} style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444", padding: 4 }}><Icon path={icons.trash} size={13} color="#ef4444" /></button>}
    </div>
  </div>
);

// ─── Personal Info Section ────────────────────────────────────────────────────

const PersonalInfoSection = ({ patient }: { patient: Patient }) => {
  const [avatarError, setAvatarError] = useState(false);

  return (
    <div style={{ background: "white", border: `1.5px solid ${t.border}`, borderRadius: 14, padding: 24, marginBottom: 20 }}>
      <SectionHeader icon={icons.person} title="Personal Information" lastUpdated="24/05/2023" onEdit={() => {}} onDelete={() => {}} />

      {/* Photo row */}
      <div style={{ background: t.bg, border: `1.5px solid ${t.border}`, borderRadius: 12, padding: 16, marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: t.sub, fontWeight: 600, marginBottom: 12 }}>Profile Photo</div>
        <div style={{ position: "relative", display: "inline-block" }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", overflow: "hidden", background: t.blueLight, border: `2px solid ${t.border}` }}>
            {!avatarError ? (
              <img src={patient.avatar} alt={patient.name} onError={() => setAvatarError(true)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>👩</div>
            )}
          </div>
          <div style={{ position: "absolute", bottom: 2, right: 2, width: 14, height: 14, background: "#16a34a", borderRadius: "50%", border: "2px solid white" }} />
        </div>
      </div>

      {/* Action buttons */}
      <button style={{ width: "100%", padding: "11px", border: "none", borderRadius: 10, background: `linear-gradient(135deg, ${t.blue}, ${t.blue2})`, color: "white", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 10, boxShadow: "0 4px 14px rgba(21,96,232,.25)" }}>
        <Icon path={icons.users} size={14} color="white" />
        REFER FRIENDS
      </button>
      <button style={{ width: "100%", padding: "11px", border: `1.5px solid #fca5a5`, borderRadius: 10, background: "#fff0f0", color: "#ef4444", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
        <Icon path={icons.trash} size={14} color="#ef4444" />
        DELETE ACCOUNT
      </button>

      {/* Info grid */}
      <div style={{ marginTop: 20, background: "white", border: `1.5px solid ${t.border}`, borderRadius: 12, padding: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: t.text, marginBottom: 16 }}>Information</div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 14, paddingBottom: 14, borderBottom: `1px solid ${t.border}` }}>
          <InfoCell label="First Name"    value={patient.info.firstName} />
          <InfoCell label="Last Name"     value={patient.info.lastName}  />
          <InfoCell label="Date of Birth" value={patient.info.dob}       />
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <InfoCell label="Phone Number"  value={patient.info.phone}      />
          <InfoCell label="Email Address" value={patient.info.email}      />
          <InfoCell label="Blood Group"   value={patient.info.bloodGroup} />
        </div>
      </div>
    </div>
  );
};

// ─── Address Section ──────────────────────────────────────────────────────────

interface AddressSectionProps {
  addresses: Address[];
  onAddNew: () => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

const AddressSection = ({ addresses, onAddNew, onEdit, onDelete }: AddressSectionProps) => (
  <div style={{ background: "white", border: `1.5px solid ${t.border}`, borderRadius: 14, padding: 24 }}>
    <SectionHeader icon={icons.mappin} title="Address" />

    {/* Add new address */}
    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
      <button onClick={onAddNew} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, color: t.blue }}>
        <Icon path={icons.plus} size={13} color={t.blue} />
        ADD NEW ADDRESS
      </button>
    </div>

    {addresses.map((addr) => (
      <div key={addr.id} style={{ border: `1.5px solid ${t.border}`, borderRadius: 12, overflow: "hidden", marginBottom: 14 }}>
        {/* Address header */}
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: t.sub, textTransform: "uppercase", letterSpacing: ".5px" }}>Address</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => onEdit(addr.id)} style={{ background: "none", border: "none", cursor: "pointer" }}><Icon path={icons.edit} size={13} color={t.sub} /></button>
            <button onClick={() => onDelete(addr.id)} style={{ background: "none", border: "none", cursor: "pointer" }}><Icon path={icons.trash} size={13} color="#ef4444" /></button>
          </div>
        </div>
        <div style={{ padding: "10px 16px 0", fontWeight: 600, fontSize: 14, color: t.text, borderBottom: `1px solid ${t.border}`, paddingBottom: 12 }}>
          {addr.label}
        </div>
        {/* Grid */}
        <div style={{ padding: 16 }}>
          <div style={{ display: "flex", gap: 24, marginBottom: 14 }}>
            <InfoCell label="City"  value={addr.city}  />
            <InfoCell label="State" value={addr.state} />
          </div>
          <div style={{ display: "flex", gap: 24 }}>
            <Icon path={icons.mappin} size={13} color={t.sub} />
            <InfoCell label="Country" value={addr.country} />
            <InfoCell label="Pincode" value={addr.pincode} />
          </div>
        </div>
      </div>
    ))}
  </div>
);

// ─── Profile Tab ──────────────────────────────────────────────────────────────

const ProfileTab = ({ patient }: { patient: Patient }) => {
  const [addresses, setAddresses] = useState<Address[]>(patient.addresses);

  const handleAddNew = () => {
    alert("Add new address form would open here.");
  };

  const handleDeleteAddress = (id: number) => {
    if (confirm("Delete this address?")) setAddresses((a) => a.filter((x) => x.id !== id));
  };

  return (
    <div>
      {/* Profile tab pill */}
      <div style={{ marginBottom: 20 }}>
        <span style={{ display: "inline-block", padding: "6px 18px", background: t.blueLight, color: t.blue, border: `1.5px solid ${t.blue}`, borderRadius: 8, fontSize: 13, fontWeight: 700 }}>Profile</span>
      </div>

      <PersonalInfoSection patient={patient} />
      <AddressSection
        addresses={addresses}
        onAddNew={handleAddNew}
        onEdit={(id) => alert(`Edit address ${id}`)}
        onDelete={handleDeleteAddress}
      />
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const ProfilePage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, loading, token } = useAppSelector((state) => state.auth);
  const [activeNav, setActiveNav] = useState<NavItem>("Dashboard");

  useEffect(() => {
    if (!token) {
      navigate("/login");
    } else if (!user) {
      dispatch(getProfile());
    }
  }, [token, user, navigate, dispatch]);

  if (loading && !user) {
    return (
      <div style={{ minHeight: "100vh", background: t.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 40, height: 40, border: `3px solid ${t.blueLight}`, borderTopColor: t.blue, borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 16px" }} />
          <div style={{ fontSize: 14, fontWeight: 600, color: t.sub }}>Loading profile...</div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (!user) return null;

  // Map backend user to UI Patient interface
  const patientData: Patient = {
    name: `${user.FName} ${user.LName}`,
    patientId: user._id.substring(0, 8).toUpperCase(),
    gender: user.Gender || "Not Specified",
    age: user.DateOfBirth ? `${new Date().getFullYear() - new Date(user.DateOfBirth).getFullYear()} Years` : "N/A",
    avatar: user.Image || PATIENT.avatar,
    info: {
      firstName: user.FName,
      lastName: user.LName,
      dob: user.DateOfBirth || "N/A",
      phone: user.PhoneNo || "N/A",
      email: user.Email,
      bloodGroup: user.BloodGroup || "N/A",
    },
    addresses: PATIENT.addresses, // Use mock for now or fetch if available
  };

  return (
    <div style={{ minHeight: "100vh", background: t.bg, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@400;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

      <Navbar />
      <HeroBanner label="Profile" />

      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "28px 24px 60px", display: "flex", gap: 24, alignItems: "flex-start" }}>
        <Sidebar patient={patientData} activeNav={activeNav} onNav={setActiveNav} />

        <div style={{ flex: 1, minWidth: 0 }}>
          {activeNav === "Dashboard" || activeNav === "My Appointments" ? (
            <ProfileTab patient={patientData} />
          ) : (
            <div style={{ background: "white", border: `1.5px solid ${t.border}`, borderRadius: 14, padding: 40, textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 14 }}>🚧</div>
              <div style={{ fontFamily: "Fraunces, serif", fontSize: 20, fontWeight: 700, color: t.text, marginBottom: 8 }}>{activeNav}</div>
              <div style={{ fontSize: 14, color: t.sub }}>This section is coming soon.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
