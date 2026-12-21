import { useState, useEffect, useMemo, useCallback } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import doctorService from "../../services/DoctorService";
import { FRONTEND_ROUTES } from "../../utils/constants";
import { Link, useNavigate } from "react-router-dom";
import patientService from "../../services/PatientService";
import type { Doctor } from "../../types/user.type";

// ─── SVG Icons ───────────────────────────────────────────────────────────────

const SearchIcon = ({ size = 18 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: size, height: size, flexShrink: 0 }}>
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);
const PinIcon = ({ size = 12 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: size, height: size, flexShrink: 0 }}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
  </svg>
);
const ClockIcon = ({ size = 12 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: size, height: size, flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
  </svg>
);
const CalIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18, flexShrink: 0 }}>
    <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);
const XIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
const FilterIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}>
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);
const ChevronDownIcon = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: size, height: size }}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
const ChevronLeftIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}>
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const ChevronRightIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}>
    <polyline points="9 18 15 12 9 6" />
  </svg>
);
const SortIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="9" y2="18" />
  </svg>
);
const StarIcon = ({ filled = true, size = 14 }: { filled?: boolean; size?: number }) => (
  <svg viewBox="0 0 24 24" fill={filled ? "#f59e0b" : "none"} stroke="#f59e0b" strokeWidth="2" style={{ width: size, height: size }}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);
const GridIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
  </svg>
);
const ListIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
    <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getLocalDateString = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const getSpecialtyColor = (spec: string) => {
  const s = spec?.toLowerCase() || "";
  if (s.includes("cardio")) return { bg: "#fff3ee", color: "#c2410c" };
  if (s.includes("neuro")) return { bg: "#f0fdf4", color: "#15803d" };
  if (s.includes("pediatr")) return { bg: "#fef9ec", color: "#b45309" };
  if (s.includes("psych")) return { bg: "#e8f0fe", color: "#1560e8" };
  if (s.includes("ortho")) return { bg: "#fdf4ff", color: "#7c3aed" };
  if (s.includes("derm")) return { bg: "#fff1f2", color: "#be123c" };
  if (s.includes("gyne") || s.includes("obs")) return { bg: "#fdf2f8", color: "#9d174d" };
  if (s.includes("ophthal") || s.includes("eye")) return { bg: "#eff6ff", color: "#1d4ed8" };
  if (s.includes("ent") || s.includes("ear")) return { bg: "#f0fdf4", color: "#166534" };
  return { bg: "#f3f4f6", color: "#374151" };
};

function convertTo12h(t: string) {
  if (!t) return t;
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${ampm}`;
}

const SPECIALTIES = [
  "All Specialties", "Cardiology", "Neurologist", "Pediatrician", "Psychiatrist",
  "Orthopedic", "Dermatology", "Gynecologist", "Ophthalmologist", "ENT Specialist",
  "General Physician", "Urologist", "Endocrinologist", "Oncologist", "Radiologist",
];
const LANGUAGES = ["English", "Hindi", "Bengali", "Tamil", "Telugu", "Marathi", "Gujarati", "Kannada", "Urdu"];
const HOSPITALS = ["All Hospitals", "Apollo Hospital", "Fortis Healthcare", "AIIMS", "Max Healthcare", "Medanta", "Columbia Asia"];

const SORT_OPTIONS = [
  { value: "rating-desc", label: "Highest Rated" },
  { value: "rating-asc", label: "Lowest Rated" },
  { value: "fee-asc", label: "Fee: Low to High" },
  { value: "fee-desc", label: "Fee: High to Low" },
  { value: "experience-desc", label: "Most Experienced" },
  { value: "experience-asc", label: "Least Experienced" },
  { value: "name-asc", label: "Name: A – Z" },
  { value: "name-desc", label: "Name: Z – A" },
  { value: "available-desc", label: "Available First" },
  { value: "booked-desc", label: "Most Booked" },
];

// ─── DoctorCard ───────────────────────────────────────────────────────────────

function DoctorCard({ doc, onBook, listView = false }: { doc: Doctor; onBook: (id: string, name: string) => void; listView?: boolean }) {
  const [imgOk, setImgOk] = useState(true);
  const [todaySlots, setTodaySlots] = useState<{ startTime: string; endTime: string }[] | null>(null);

  useEffect(() => {
    if (!doc.id) return;
    const fetchSlots = async () => {
      try {
        const todayStr = getLocalDateString();
        const res = await doctorService.getAvailableSlots(doc.id, todayStr);
        let slotsData: any[] = [];
        if (Array.isArray(res)) slotsData = res;
        else if (res?.data && Array.isArray(res.data)) slotsData = res.data;
        else if (res?.data?.data && Array.isArray(res.data.data)) slotsData = res.data.data;
        else if (res?.data?.availableSlots) slotsData = res.data.availableSlots;
        else if (res?.slots) slotsData = res.slots;
        else if (res?.availableSlots) slotsData = res.availableSlots;
        const available = slotsData.filter((s: any) => s.isAvailable !== false);
        setTodaySlots(available);
      } catch {
        setTodaySlots([]);
      }
    };
    fetchSlots();
  }, [doc.id]);

  if (listView) {
    return (
      <div className="doc-card-list" style={{ animationDelay: doc.animDelay }}>
        <div className="dcl-photo-wrap">
          {imgOk && doc.photo ? (
            <img className="dcl-photo" src={doc.photo} alt={doc.name} onError={() => setImgOk(false)} />
          ) : (
            <div className="dcl-photo-ph"><span style={{ fontSize: 42 }}>{doc.emoji}</span></div>
          )}
          <div className={`doc-avail-pill ${doc.available ? "available" : "unavailable"}`}>
            <div className="doc-avail-dot" />
            {doc.available ? "Available" : "Busy"}
          </div>
        </div>
        <div className="dcl-body">
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>
              <div className="doc-spec-tag" style={{ background: doc.specialtyColor.bg, color: doc.specialtyColor.color }}>
                {doc.specialty}
              </div>
              <div className="doc-name" style={{ fontSize: 18, marginTop: 4 }}>{doc.name}</div>
              <div className="doc-meta">
                <div className="doc-meta-row"><PinIcon />{doc.location}</div>
                <div className="doc-meta-row"><ClockIcon />{doc.duration}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#fffbeb", padding: "6px 12px", borderRadius: 10, border: "1px solid #fde68a" }}>
              <StarIcon size={16} />
              <span style={{ fontWeight: 800, fontSize: 16, color: "#92400e" }}>{doc.rating.toFixed(1)}</span>
              <span style={{ fontSize: 12, color: "#a16207" }}>/ 5.0</span>
            </div>
          </div>
          {todaySlots !== null && todaySlots.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
              <span style={{ fontSize: "11px", fontWeight: 700, color: "#0a7c44", width: "100%", marginBottom: 2 }}>Available Today:</span>
              {todaySlots.slice(0, 4).map((s, i) => (
                <span key={i} style={{ background: "#e8f7ee", color: "#0a7c44", padding: "3px 8px", borderRadius: 5, fontSize: "11px", fontWeight: 700 }}>
                  {s.startTime} – {s.endTime}
                </span>
              ))}
              {todaySlots.length > 4 && (
                <span style={{ background: "#f3f4f6", color: "#374151", padding: "3px 8px", borderRadius: 5, fontSize: "11px", fontWeight: 700 }}>
                  +{todaySlots.length - 4} more
                </span>
              )}
            </div>
          )}
        </div>
        <div className="dcl-actions">
          <div>
            <div style={{ fontSize: 11, color: "#5a6a80", fontWeight: 500 }}>Consultation Fee</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#1560e8", fontFamily: "'Fraunces', serif" }}>₹{doc.fee}</div>
          </div>
          <button className="btn-fee">View Profile</button>
          {doc.available ? (
            <button className="btn-book" onClick={() => onBook(doc.id, doc.name)}>Book Now</button>
          ) : (
            <button className="btn-book" disabled>Unavailable</button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="doc-card" style={{ animationDelay: doc.animDelay }}>
      <div className="doc-photo-wrap">
        {imgOk && doc.photo ? (
          <img className="doc-photo" src={doc.photo} alt={doc.name} onError={() => setImgOk(false)} />
        ) : (
          <div className="doc-photo-ph">
            <div style={{ fontSize: 52 }}>{doc.emoji}</div>
            <span style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, color: "rgba(21,96,232,.4)" }}>Photo</span>
          </div>
        )}
        <div className={`doc-avail-pill ${doc.available ? "available" : "unavailable"}`}>
          <div className="doc-avail-dot" />
          {doc.available ? "Available" : "Unavailable"}
        </div>
        <div className="doc-rating-pill">
          <StarIcon size={12} />{doc.rating.toFixed(1)}
        </div>
      </div>
      <div className="doc-body">
        <div className="doc-spec-tag" style={{ background: doc.specialtyColor.bg, color: doc.specialtyColor.color }}>
          {doc.specialty}
        </div>
        <div className="doc-name">{doc.name}</div>
        <div className="doc-meta">
          <div className="doc-meta-row"><PinIcon />{doc.location}</div>
          <div className="doc-meta-row"><ClockIcon />{doc.duration}</div>
          {todaySlots !== null && (
            <div className="doc-meta-row" style={{ marginTop: 4, alignItems: "flex-start" }}>
              <div style={{ marginTop: 2 }}><CalIcon /></div>
              {todaySlots.length > 0 ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  <span style={{ fontSize: "11px", fontWeight: 700, color: "#0a7c44", width: "100%" }}>Available Today:</span>
                  {todaySlots.slice(0, 3).map((s, i) => (
                    <span key={i} style={{ background: "#e8f7ee", color: "#0a7c44", padding: "2px 6px", borderRadius: 4, fontSize: "10px", fontWeight: 700 }}>
                      {s.startTime} – {s.endTime}
                    </span>
                  ))}
                  {todaySlots.length > 3 && (
                    <span style={{ background: "#f3f4f6", color: "#374151", padding: "2px 6px", borderRadius: 4, fontSize: "10px", fontWeight: 700 }}>
                      +{todaySlots.length - 3}
                    </span>
                  )}
                </div>
              ) : (
                <span style={{ fontSize: "11px", fontWeight: 600, color: "#b45309", marginTop: 1 }}>No slots today</span>
              )}
            </div>
          )}
        </div>
        <div className="doc-fee-row">
          <div>
            <div className="doc-fee-label">Consultation Fees</div>
            <div className="doc-fee-val">₹{doc.fee}</div>
          </div>
        </div>
        <div className="doc-card-btns">
          <button className="btn-fee">View Profile</button>
          {doc.available ? (
            <button className="btn-book" onClick={() => onBook(doc.id, doc.name)}>Book Now</button>
          ) : (
            <button className="btn-book" disabled>Unavailable</button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── FilterSection (collapsible) ──────────────────────────────────────────────

function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="filter-section">
      <button className="filter-section-header" onClick={() => setOpen(!open)}>
        <span>{title}</span>
        <span style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform .25s", display: "flex" }}>
          <ChevronDownIcon size={16} />
        </span>
      </button>
      {open && <div className="filter-section-body">{children}</div>}
    </div>
  );
}

// ─── RangeSlider ──────────────────────────────────────────────────────────────

function RangeSlider({ min, max, value, onChange, prefix = "", step = 1 }: {
  min: number; max: number; value: [number, number];
  onChange: (v: [number, number]) => void;
  prefix?: string; step?: number;
}) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#1560e8", background: "#e8f0fe", padding: "2px 8px", borderRadius: 6 }}>
          {prefix}{value[0].toLocaleString()}
        </span>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#1560e8", background: "#e8f0fe", padding: "2px 8px", borderRadius: 6 }}>
          {prefix}{value[1].toLocaleString()}
        </span>
      </div>
      <div style={{ position: "relative", height: 4, background: "#dde6f5", borderRadius: 2, margin: "12px 0" }}>
        <div style={{
          position: "absolute", height: "100%",
          left: `${((value[0] - min) / (max - min)) * 100}%`,
          right: `${100 - ((value[1] - min) / (max - min)) * 100}%`,
          background: "linear-gradient(90deg, #1560e8, #0d4bc4)",
          borderRadius: 2
        }} />
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input type="range" min={min} max={max} step={step} value={value[0]}
          onChange={e => { const v = Number(e.target.value); if (v <= value[1]) onChange([v, value[1]]); }}
          style={{ flex: 1, accentColor: "#1560e8", cursor: "pointer" }}
        />
        <input type="range" min={min} max={max} step={step} value={value[1]}
          onChange={e => { const v = Number(e.target.value); if (v >= value[0]) onChange([value[0], v]); }}
          style={{ flex: 1, accentColor: "#1560e8", cursor: "pointer" }}
        />
      </div>
    </div>
  );
}

// ─── StarRatingFilter ─────────────────────────────────────────────────────────

function StarRatingFilter({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {[0, 5, 4, 3, 2, 1].map(r => (
        <label key={r} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "4px 0" }}>
          <input type="radio" name="rating" checked={value === r} onChange={() => onChange(r)}
            style={{ accentColor: "#1560e8", cursor: "pointer" }}
          />
          {r === 0 ? (
            <span style={{ fontSize: 13, color: "#374151", fontWeight: 500 }}>All Ratings</span>
          ) : (
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              {Array.from({ length: r }).map((_, i) => <StarIcon key={i} size={13} />)}
              {Array.from({ length: 5 - r }).map((_, i) => <StarIcon key={i} filled={false} size={13} />)}
              <span style={{ fontSize: 12, color: "#6b7280", marginLeft: 4 }}>{r}+ stars</span>
            </span>
          )}
        </label>
      ))}
    </div>
  );
}

// ─── BookModal ────────────────────────────────────────────────────────────────

function BookModal({ doctorId, docName, onClose }: { doctorId: string; docName: string; onClose: () => void }) {
  const [confirmed, setConfirmed] = useState(false);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<{ startTime: string; endTime: string }[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [activeDays, setActiveDays] = useState<string[]>([]);
  const today = getLocalDateString();

  useEffect(() => {
    const fetchActiveDays = async () => {
      try {
        const res = await doctorService.getSchedule(doctorId);
        let scheduleData = null;
        if (res?.weeklySchedule) scheduleData = res;
        else if (res?.data?.weeklySchedule) scheduleData = res.data;
        else if (res?.data?.data?.weeklySchedule) scheduleData = res.data.data;
        if (scheduleData?.weeklySchedule) {
          const days = scheduleData.weeklySchedule
            .filter((d: any) => d.slots?.length > 0 && d.enabled)
            .map((d: any) => d.day);
          setActiveDays(days);
        }
      } catch { /* silent */ }
    };
    fetchActiveDays();
  }, [doctorId]);

  useEffect(() => {
    if (!date) { setSlots([]); return; }
    const fetchSlots = async () => {
      setLoadingSlots(true);
      try {
        const res = await doctorService.getAvailableSlots(doctorId, date);
        if (res?.success && Array.isArray(res.data)) {
          const available = res.data.filter((s: any) => s.isAvailable !== false);
          setSlots(available);
          setSelectedSlot(available.length > 0 ? `${available[0].startTime} - ${available[0].endTime}` : "");
        } else { setSlots([]); setSelectedSlot(""); }
      } catch { setSlots([]); }
      setLoadingSlots(false);
    };
    fetchSlots();
  }, [date, doctorId]);

  function confirm() {
    if (!date || !selectedSlot) return;
    setConfirmed(true);
    setTimeout(onClose, 2600);
  }

  return (
    <div className="modal-ov open" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <button className="modal-x" onClick={onClose}><XIcon /></button>
        <h3>Book Appointment</h3>
        <p style={{ color: "#1560e8", fontWeight: 600, fontSize: 14, marginBottom: 18 }}>with {docName}</p>
        <div className="mr">
          <div className="mf"><label>First Name</label><input type="text" placeholder="Jane" /></div>
          <div className="mf"><label>Last Name</label><input type="text" placeholder="Smith" /></div>
        </div>
        <div className="mf"><label>Email</label><input type="email" placeholder="jane@example.com" /></div>
        <div className="mr">
          <div className="mf">
            <label>Preferred Date</label>
            <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="mf">
            <label>Time Slot</label>
            <select disabled={loadingSlots || slots.length === 0} value={selectedSlot} onChange={(e) => setSelectedSlot(e.target.value)}>
              {loadingSlots ? <option value="">Loading slots...</option> :
                slots.length === 0 ? <option value="">No slots available</option> :
                  slots.map(s => {
                    const valStr = `${s.startTime} - ${s.endTime}`;
                    return <option key={valStr} value={valStr}>{convertTo12h(s.startTime)} – {convertTo12h(s.endTime)}</option>;
                  })}
            </select>
          </div>
        </div>
        {activeDays.length > 0 && (
          <div style={{ marginTop: -4, marginBottom: 16, fontSize: "12px", color: "#b45309", background: "#fff8e1", padding: "8px 12px", borderRadius: 8, display: "inline-block", border: "1px solid #fef3c7" }}>
            <strong style={{ fontWeight: 700 }}>Doctor usually available on:</strong> {activeDays.join(", ")}
          </div>
        )}
        <div className="mf">
          <label>Visit Type</label>
          <select>
            <option>📹 Online Video Call</option>
            <option>💬 Online Chat</option>
            <option>🏥 In-Person</option>
          </select>
        </div>
        <div className="mf">
          <label>Reason for Visit</label>
          <textarea rows={2} placeholder="Brief description of your concern…" style={{ resize: "none" }} />
        </div>
        <button className="modal-btn" onClick={confirm} disabled={!date || !selectedSlot || confirmed}>
          {confirmed ? "Booking..." : "Confirm Appointment"}
        </button>
        {confirmed && (
          <div className="modal-ok">✓ Appointment booked! A confirmation will be sent to your email.</div>
        )}
      </div>
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────

function Pagination({ currentPage, totalPages, onPageChange }: {
  currentPage: number; totalPages: number; onPageChange: (p: number) => void;
}) {
  const pages: (number | "...")[] = useMemo(() => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const result: (number | "...")[] = [1];
    if (currentPage > 4) result.push("...");
    const start = Math.max(2, currentPage - 2);
    const end = Math.min(totalPages - 1, currentPage + 2);
    for (let i = start; i <= end; i++) result.push(i);
    if (currentPage < totalPages - 3) result.push("...");
    result.push(totalPages);
    return result;
  }, [currentPage, totalPages]);

  if (totalPages <= 1) return null;

  return (
    <div className="pagination-wrap">
      <button className="pg-btn pg-nav" disabled={currentPage === 1} onClick={() => onPageChange(currentPage - 1)}>
        <ChevronLeftIcon /> <span>Previous</span>
      </button>
      <div className="pg-numbers">
        {pages.map((p, i) =>
          p === "..." ? (
            <span key={`el-${i}`} className="pg-ellipsis">…</span>
          ) : (
            <button key={p} className={`pg-num ${currentPage === p ? "active" : ""}`} onClick={() => onPageChange(p as number)}>
              {p}
            </button>
          )
        )}
      </div>
      <button className="pg-btn pg-nav" disabled={currentPage === totalPages} onClick={() => onPageChange(currentPage + 1)}>
        <span>Next</span> <ChevronRightIcon />
      </button>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function TakeCareDoctors() {
  const navigate = useNavigate();

  // Core state
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalDoctors, setTotalDoctors] = useState(0);
  const [bookDoc, setBookDoc] = useState<{ id: string; name: string } | null>(null);
  const [gridView, setGridView] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Search
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Filters
  const [filterSpecialty, setFilterSpecialty] = useState("");
  const [filterGender, setFilterGender] = useState("");
  const [filterHospital, setFilterHospital] = useState("");
  const [filterLanguages, setFilterLanguages] = useState<string[]>([]);
  const [filterExperience, setFilterExperience] = useState<[number, number]>([0, 40]);
  const [filterFee, setFilterFee] = useState<[number, number]>([0, 5000]);
  const [filterRating, setFilterRating] = useState(0);
  const [filterAvailability, setFilterAvailability] = useState<string[]>([]);
  const [filterConsultType, setFilterConsultType] = useState<string[]>([]);
  const [filterTimeSlot, setFilterTimeSlot] = useState<string[]>([]);
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);

  // Sorting
  const [sortOption, setSortOption] = useState("rating-desc");

  // Sidebar mobile drawer
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 450);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filterSpecialty, filterGender, filterRating, showAvailableOnly, sortOption, pageSize]);

  // Fetch doctors
  const fetchDoctors = useCallback(async (page = 1) => {
    setLoading(true);
    const [sortBy, sortOrder] = sortOption.split("-") as [string, "asc" | "desc"];
    const res = await patientService.getAllDoctors({
      search: debouncedSearch,
      specialty: filterSpecialty,
      hasSlots: showAvailableOnly || undefined,
      minRating: filterRating || undefined,
      sortBy,
      sortOrder,
      page,
      limit: pageSize,
    });
    if (res.success && res.data) {
      const mapped = (res.data.items || res.data.doctors || []).map((d: any, idx: number) => ({
        id: d.id,
        name: `Dr. ${d.name}`,
        specialty: d.speciality || d.specialty || "General",
        location: d.location || "Virtual / Online",
        duration: `${d.experience || 0} Yrs Experience`,
        fee: d.fees || d.fee || 500,
        rating: d.rating || 4.5,
        available: d.available,
        photo: d.image || d.photo || "",
        specialtyColor: getSpecialtyColor(d.speciality || d.specialty),
        animDelay: `${(idx * 0.04).toFixed(2)}s`,
        emoji: "👨‍⚕️",
      }));
      setDoctors(mapped);
      setTotalDoctors(res.data.total || mapped.length);
    } else {
      setDoctors([]);
      setTotalDoctors(0);
    }
    setLoading(false);
  }, [debouncedSearch, filterSpecialty, filterRating, showAvailableOnly, sortOption, pageSize]);

  useEffect(() => {
    fetchDoctors(currentPage);
  }, [fetchDoctors, currentPage]);

  const totalPages = Math.max(1, Math.ceil(totalDoctors / pageSize));
  const showingFrom = totalDoctors === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const showingTo = Math.min(currentPage * pageSize, totalDoctors);

  // Active filters computation
  const activeFilters = useMemo(() => {
    const chips: { label: string; key: string }[] = [];
    if (debouncedSearch) chips.push({ label: `"${debouncedSearch}"`, key: "search" });
    if (filterSpecialty) chips.push({ label: filterSpecialty, key: "specialty" });
    if (filterGender) chips.push({ label: filterGender, key: "gender" });
    if (filterHospital && filterHospital !== "All Hospitals") chips.push({ label: filterHospital, key: "hospital" });
    if (filterRating > 0) chips.push({ label: `${filterRating}+ Stars`, key: "rating" });
    if (showAvailableOnly) chips.push({ label: "Available Only", key: "available" });
    filterLanguages.forEach(l => chips.push({ label: l, key: `lang-${l}` }));
    filterAvailability.forEach(a => chips.push({ label: a, key: `avail-${a}` }));
    filterConsultType.forEach(c => chips.push({ label: c, key: `ctype-${c}` }));
    filterTimeSlot.forEach(t => chips.push({ label: t, key: `time-${t}` }));
    if (filterExperience[0] > 0 || filterExperience[1] < 40) chips.push({ label: `${filterExperience[0]}–${filterExperience[1]} Yrs`, key: "exp" });
    if (filterFee[0] > 0 || filterFee[1] < 5000) chips.push({ label: `₹${filterFee[0]}–₹${filterFee[1]}`, key: "fee" });
    return chips;
  }, [debouncedSearch, filterSpecialty, filterGender, filterHospital, filterRating, showAvailableOnly, filterLanguages, filterAvailability, filterConsultType, filterTimeSlot, filterExperience, filterFee]);

  function removeFilter(key: string) {
    if (key === "search") setSearchQuery("");
    else if (key === "specialty") setFilterSpecialty("");
    else if (key === "gender") setFilterGender("");
    else if (key === "hospital") setFilterHospital("");
    else if (key === "rating") setFilterRating(0);
    else if (key === "available") setShowAvailableOnly(false);
    else if (key === "exp") setFilterExperience([0, 40]);
    else if (key === "fee") setFilterFee([0, 5000]);
    else if (key.startsWith("lang-")) setFilterLanguages(prev => prev.filter(l => l !== key.slice(5)));
    else if (key.startsWith("avail-")) setFilterAvailability(prev => prev.filter(a => a !== key.slice(6)));
    else if (key.startsWith("ctype-")) setFilterConsultType(prev => prev.filter(c => c !== key.slice(6)));
    else if (key.startsWith("time-")) setFilterTimeSlot(prev => prev.filter(t => t !== key.slice(5)));
  }

  function clearAllFilters() {
    setSearchQuery(""); setDebouncedSearch("");
    setFilterSpecialty(""); setFilterGender(""); setFilterHospital("");
    setFilterLanguages([]); setFilterExperience([0, 40]); setFilterFee([0, 5000]);
    setFilterRating(0); setFilterAvailability([]); setFilterConsultType([]);
    setFilterTimeSlot([]); setShowAvailableOnly(false);
  }

  function toggleArray(arr: string[], setArr: React.Dispatch<React.SetStateAction<string[]>>, val: string) {
    setArr(prev => prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val]);
  }

  // ─── Filter Sidebar Content ────────────────────────────────────────────────

  const FilterSidebarContent = () => (
    <div className="filter-sidebar-inner">
      <div className="filter-header-row">
        <span className="filter-title"><FilterIcon /> Filters</span>
        {activeFilters.length > 0 && (
          <button className="filter-clear-btn" onClick={clearAllFilters}>Clear All</button>
        )}
      </div>

      <FilterSection title="Specialty">
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {SPECIALTIES.map(s => (
            <label key={s} className="filter-checkbox-label">
              <input type="radio" name="specialty" checked={(s === "All Specialties" ? "" : s) === filterSpecialty}
                onChange={() => setFilterSpecialty(s === "All Specialties" ? "" : s)}
                style={{ accentColor: "#1560e8" }}
              />
              <span>{s}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Gender" defaultOpen={false}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["Any", "Male", "Female"].map(g => (
            <button key={g}
              className={`filter-pill-btn ${(g === "Any" ? "" : g) === filterGender ? "active" : ""}`}
              onClick={() => setFilterGender(g === "Any" ? "" : g)}
            >{g}</button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Availability" defaultOpen={false}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label className="filter-checkbox-label">
            <input type="checkbox" checked={showAvailableOnly} onChange={e => setShowAvailableOnly(e.target.checked)} style={{ accentColor: "#1560e8" }} />
            <span>Available Only</span>
          </label>
          {["Today", "Tomorrow", "This Week"].map(a => (
            <label key={a} className="filter-checkbox-label">
              <input type="checkbox" checked={filterAvailability.includes(a)} onChange={() => toggleArray(filterAvailability, setFilterAvailability, a)} style={{ accentColor: "#1560e8" }} />
              <span>{a}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Consultation Type" defaultOpen={false}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["Online", "In-Person", "Home Visit"].map(c => (
            <button key={c}
              className={`filter-pill-btn ${filterConsultType.includes(c) ? "active" : ""}`}
              onClick={() => toggleArray(filterConsultType, setFilterConsultType, c)}
            >{c}</button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Preferred Time" defaultOpen={false}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[{ label: "🌅 Morning", val: "Morning" }, { label: "☀️ Afternoon", val: "Afternoon" }, { label: "🌙 Evening", val: "Evening" }].map(({ label, val }) => (
            <label key={val} className="filter-checkbox-label">
              <input type="checkbox" checked={filterTimeSlot.includes(val)} onChange={() => toggleArray(filterTimeSlot, setFilterTimeSlot, val)} style={{ accentColor: "#1560e8" }} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Experience (Years)" defaultOpen={false}>
        <RangeSlider min={0} max={40} value={filterExperience} onChange={setFilterExperience} step={1} />
      </FilterSection>

      <FilterSection title="Consultation Fee (₹)" defaultOpen={false}>
        <RangeSlider min={0} max={5000} value={filterFee} onChange={setFilterFee} prefix="₹" step={50} />
      </FilterSection>

      <FilterSection title="Minimum Rating" defaultOpen={false}>
        <StarRatingFilter value={filterRating} onChange={setFilterRating} />
      </FilterSection>

      <FilterSection title="Language" defaultOpen={false}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {LANGUAGES.map(l => (
            <label key={l} className="filter-checkbox-label">
              <input type="checkbox" checked={filterLanguages.includes(l)} onChange={() => toggleArray(filterLanguages, setFilterLanguages, l)} style={{ accentColor: "#1560e8" }} />
              <span>{l}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Hospital / Clinic" defaultOpen={false}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {HOSPITALS.map(h => (
            <label key={h} className="filter-checkbox-label">
              <input type="radio" name="hospital" checked={(h === "All Hospitals" ? "" : h) === filterHospital}
                onChange={() => setFilterHospital(h === "All Hospitals" ? "" : h)}
                style={{ accentColor: "#1560e8" }}
              />
              <span>{h}</span>
            </label>
          ))}
        </div>
      </FilterSection>
    </div>
  );

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --blue:#1560e8; --blue2:#0d4bc4; --blue3:#0a3ca0;
          --blue-light:#e8f0fe; --blue-xlight:#f4f7fe;
          --teal:#00bfa5; --teal-light:#e0f7f4;
          --orange:#ff6b35; --red:#ef4444;
          --gold:#f59e0b; --text:#0f1c2e; --sub:#5a6a80;
          --border:#dde6f5; --bg:#f0f4fd; --white:#fff;
          --sidebar-w: 272px;
        }
        html { scroll-behavior: smooth; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; color: var(--text); background: var(--bg); overflow-x: hidden; }

        /* ── SEARCH BANNER ── */
        .search-banner {
          background: linear-gradient(135deg, #071d5c 0%, #0d3ba8 40%, #1560e8 75%, #1e88e5 100%);
          padding: 52px 24px 44px; position: relative; overflow: hidden;
        }
        .search-banner::before {
          content: ''; position: absolute; inset: 0;
          background-image: radial-gradient(circle, rgba(255,255,255,.06) 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .sb-ring { position: absolute; border-radius: 50%; border: 1px solid rgba(255,255,255,.07); pointer-events: none; }
        .sb-ring.r1 { width: 560px; height: 560px; top: -220px; right: -80px; }
        .sb-ring.r2 { width: 340px; height: 340px; top: -100px; right: 40px; }
        .sb-ring.r3 { width: 200px; height: 200px; bottom: -80px; left: -60px; }
        @keyframes twinkle { 0%,100%{opacity:.15;transform:scale(1)} 50%{opacity:.5;transform:scale(1.3)} }
        .sb-cross { position: absolute; color: rgba(255,255,255,.2); font-size: 18px; animation: twinkle 3.5s ease-in-out infinite; }
        .sb-cross.c1 { top: 22%; left: 6%; } .sb-cross.c2 { bottom: 22%; left: 18%; animation-delay: 1.2s; }
        .sb-cross.c3 { top: 60%; right: 12%; animation-delay: 2s; }
        .sb-eyebrow { font-size: 12px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: rgba(255,255,255,.55); margin-bottom: 10px; position: relative; z-index: 1; }
        .sb-title { font-family: 'Fraunces', serif; font-size: 34px; color: white; font-weight: 700; margin-bottom: 8px; position: relative; z-index: 1; line-height: 1.2; }
        .sb-sub { font-size: 14px; color: rgba(255,255,255,.65); margin-bottom: 30px; position: relative; z-index: 1; }
        .search-box {
          display: flex; align-items: stretch;
          background: white; border-radius: 16px; overflow: hidden; max-width: 820px;
          box-shadow: 0 16px 48px rgba(0,0,0,.22); position: relative; z-index: 1;
        }
        .sb-field {
          flex: 1; display: flex; align-items: center; gap: 10px;
          padding: 15px 22px; border-right: 1px solid var(--border); color: var(--blue);
          min-width: 0;
        }
        .sb-field:last-of-type { border-right: none; }
        .sb-label { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: var(--sub); display: block; margin-bottom: 3px; }
        .sb-field input, .sb-field select {
          border: none; outline: none; font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 13.5px; color: var(--text); background: transparent; width: 100%;
        }
        .sb-search-btn {
          padding: 15px 32px; border: none;
          background: linear-gradient(135deg, var(--blue), var(--blue2));
          color: white; font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px; font-weight: 700; cursor: pointer;
          display: flex; align-items: center; gap: 8px; transition: all .2s; white-space: nowrap;
          border-radius: 0 16px 16px 0;
        }
        .sb-search-btn:hover { background: linear-gradient(135deg, var(--blue2), var(--blue3)); }

        /* ── BREADCRUMB ── */
        .breadcrumb {
          background: white; border-bottom: 1px solid var(--border);
          padding: 13px 24px; display: flex; align-items: center; gap: 8px;
          font-size: 12.5px; color: var(--sub);
        }
        .breadcrumb a { color: var(--blue); text-decoration: none; font-weight: 600; }
        .breadcrumb a:hover { text-decoration: underline; }
        .breadcrumb .sep { color: #c8d5e8; }

        /* ── MAIN LAYOUT ── */
        .main-layout { display: flex; align-items: flex-start; min-height: calc(100vh - 200px); padding: 0 24px; }

        /* ── FILTER SIDEBAR ── */
        .filter-sidebar {
          width: var(--sidebar-w); flex-shrink: 0;
          position: sticky; top: 20px; max-height: calc(100vh - 40px);
          overflow-y: auto; padding: 0 0 24px; margin-top: 24px; margin-right: 0;
          scrollbar-width: thin; scrollbar-color: #c8d5e8 transparent;
        }
        .filter-sidebar::-webkit-scrollbar { width: 4px; }
        .filter-sidebar::-webkit-scrollbar-thumb { background: #c8d5e8; border-radius: 2px; }
        .filter-sidebar-inner { background: white; border-radius: 16px; border: 1.5px solid var(--border); overflow: hidden; box-shadow: 0 2px 16px rgba(21,96,232,.06); }
        .filter-header-row { display: flex; align-items: center; justify-content: space-between; padding: 16px 18px; border-bottom: 1.5px solid var(--border); background: var(--blue-xlight); }
        .filter-title { font-weight: 800; font-size: 14px; color: var(--text); display: flex; align-items: center; gap: 7px; }
        .filter-clear-btn { font-size: 12px; font-weight: 700; color: var(--red); background: #fee2e2; border: none; cursor: pointer; padding: 4px 10px; border-radius: 6px; transition: all .2s; }
        .filter-clear-btn:hover { background: #fca5a5; }
        .filter-section { border-bottom: 1px solid var(--border); }
        .filter-section:last-child { border-bottom: none; }
        .filter-section-header { width: 100%; display: flex; align-items: center; justify-content: space-between; padding: 13px 18px; background: none; border: none; cursor: pointer; font-size: 13px; font-weight: 700; color: var(--text); font-family: 'Plus Jakarta Sans', sans-serif; transition: background .15s; }
        .filter-section-header:hover { background: var(--blue-xlight); }
        .filter-section-body { padding: 4px 18px 14px; }
        .filter-checkbox-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: 12.5px; color: #374151; padding: 3px 0; transition: color .15s; }
        .filter-checkbox-label:hover { color: var(--blue); }
        .filter-pill-btn { padding: 5px 14px; border-radius: 100px; border: 1.5px solid var(--border); background: white; color: var(--sub); font-size: 12px; font-weight: 600; cursor: pointer; transition: all .2s; font-family: 'Plus Jakarta Sans', sans-serif; }
        .filter-pill-btn:hover { border-color: var(--blue); color: var(--blue); }
        .filter-pill-btn.active { background: var(--blue-light); border-color: var(--blue); color: var(--blue); font-weight: 700; }

        /* ── MOBILE FILTER DRAWER ── */
        .drawer-overlay { position: fixed; inset: 0; background: rgba(9,22,50,.55); z-index: 400; display: none; backdrop-filter: blur(4px); }
        .drawer-overlay.open { display: block; }
        .filter-drawer {
          position: fixed; top: 0; left: -340px; width: 320px; height: 100vh;
          background: white; z-index: 401; box-shadow: 8px 0 32px rgba(0,0,0,.15);
          transition: left .3s cubic-bezier(.4,0,.2,1); overflow-y: auto;
          scrollbar-width: thin; scrollbar-color: #c8d5e8 transparent;
        }
        .filter-drawer.open { left: 0; }
        .filter-drawer-top { display: flex; align-items: center; justify-content: space-between; padding: 18px 20px; border-bottom: 1.5px solid var(--border); background: linear-gradient(135deg, var(--blue), var(--blue2)); }
        .filter-drawer-title { font-size: 16px; font-weight: 800; color: white; display: flex; align-items: center; gap: 8px; }
        .filter-drawer-close { background: rgba(255,255,255,.2); border: none; color: white; cursor: pointer; border-radius: 8px; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; transition: background .2s; }
        .filter-drawer-close:hover { background: rgba(255,255,255,.35); }

        /* ── CONTENT AREA ── */
        .content-area { flex: 1; padding: 24px 0 24px 20px; min-width: 0; }

        /* ── TOOLBAR ── */
        .content-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
        .toolbar-left { display: flex; flex-direction: column; gap: 2px; }
        .results-count { font-family: 'Fraunces', serif; font-size: 19px; font-weight: 700; color: var(--text); }
        .results-count span { color: var(--blue); }
        .results-sub { font-size: 12px; color: var(--sub); }
        .toolbar-right { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .sort-select-wrap { position: relative; display: flex; align-items: center; background: white; border: 1.5px solid var(--border); border-radius: 10px; padding: 0 12px; gap: 7px; color: var(--sub); }
        .sort-select-wrap select { border: none; outline: none; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; font-weight: 600; color: var(--text); background: transparent; cursor: pointer; padding: 9px 4px; appearance: none; }
        .sort-select-wrap::after { content: ''; pointer-events: none; }
        .page-size-wrap { display: flex; align-items: center; gap: 7px; }
        .page-size-label { font-size: 12px; color: var(--sub); font-weight: 500; white-space: nowrap; }
        .page-size-select { border: 1.5px solid var(--border); border-radius: 8px; padding: 7px 10px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; font-weight: 600; color: var(--text); background: white; cursor: pointer; outline: none; }
        .page-size-select:focus { border-color: var(--blue); }
        .view-toggle { display: flex; background: white; border: 1.5px solid var(--border); border-radius: 9px; overflow: hidden; }
        .vt-btn { padding: 8px 11px; border: none; background: transparent; cursor: pointer; color: var(--sub); transition: all .2s; display: flex; align-items: center; }
        .vt-btn.active { background: var(--blue-light); color: var(--blue); }
        .mobile-filter-btn { display: none; align-items: center; gap: 7px; padding: 9px 16px; background: var(--blue); color: white; border: none; border-radius: 10px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; font-weight: 700; cursor: pointer; transition: all .2s; }
        .mobile-filter-btn:hover { background: var(--blue2); }
        .mobile-filter-badge { background: white; color: var(--blue); font-size: 11px; font-weight: 800; padding: 1px 7px; border-radius: 100px; }

        /* ── ACTIVE FILTER CHIPS ── */
        .active-filters-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; min-height: 0; }
        .af-chip { display: inline-flex; align-items: center; gap: 5px; background: var(--blue-light); color: var(--blue); padding: 5px 10px 5px 12px; border-radius: 100px; font-size: 12px; font-weight: 600; border: 1px solid rgba(21,96,232,.2); white-space: nowrap; }
        .af-chip-remove { background: none; border: none; cursor: pointer; color: var(--blue); opacity: .65; display: flex; align-items: center; padding: 0; border-radius: 50%; transition: opacity .15s; }
        .af-chip-remove:hover { opacity: 1; }
        .af-clear-all { font-size: 12px; font-weight: 700; color: var(--red); background: none; border: none; cursor: pointer; padding: 5px 8px; text-decoration: underline; white-space: nowrap; }

        /* ── DOCTOR CARDS ── */
        @keyframes fadein { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        .doctors-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 20px; margin-bottom: 32px; }
        .doctors-list { display: flex; flex-direction: column; gap: 14px; margin-bottom: 32px; }
        .doc-card {
          background: white; border: 1.5px solid var(--border); border-radius: 18px;
          overflow: hidden; transition: all .25s; cursor: pointer;
          animation: fadein .35s ease both;
        }
        .doc-card:hover { box-shadow: 0 12px 40px rgba(21,96,232,.13); transform: translateY(-4px); border-color: rgba(21,96,232,.22); }
        .doc-photo-wrap { position: relative; height: 200px; overflow: hidden; background: linear-gradient(160deg,#c8d9f8,#a0bef5); }
        .doc-photo { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; transition: transform .4s; }
        .doc-card:hover .doc-photo { transform: scale(1.05); }
        .doc-photo-ph { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
        .doc-avail-pill { position: absolute; top: 12px; left: 12px; border-radius: 100px; padding: 4px 10px; font-size: 11px; font-weight: 700; display: flex; align-items: center; gap: 5px; backdrop-filter: blur(8px); }
        .doc-avail-pill.available { background: rgba(16,185,129,.88); color: white; }
        .doc-avail-pill.unavailable { background: rgba(239,68,68,.88); color: white; }
        .doc-avail-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: .85; }
        .doc-rating-pill { position: absolute; top: 12px; right: 12px; background: rgba(255,255,255,.95); backdrop-filter: blur(8px); border-radius: 100px; padding: 5px 10px; display: flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 800; color: var(--text); box-shadow: 0 2px 8px rgba(0,0,0,.1); }
        .doc-body { padding: 16px 18px; }
        .doc-spec-tag { display: inline-block; padding: 3px 10px; border-radius: 100px; font-size: 11px; font-weight: 700; margin-bottom: 8px; }
        .doc-name { font-family: 'Fraunces', serif; font-size: 16.5px; font-weight: 700; color: var(--text); margin-bottom: 6px; line-height: 1.25; }
        .doc-meta { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
        .doc-meta-row { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--sub); }
        .doc-meta-row svg { stroke: var(--blue); }
        .doc-fee-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; padding-top: 11px; border-top: 1px solid var(--border); }
        .doc-fee-label { font-size: 11px; color: var(--sub); font-weight: 500; }
        .doc-fee-val { font-family: 'Fraunces', serif; font-size: 21px; font-weight: 800; color: var(--blue); }
        .doc-card-btns { display: flex; gap: 8px; }
        .btn-fee { flex: 1; padding: 9px 12px; border: 1.5px solid var(--border); border-radius: 9px; background: white; color: var(--text); font-family: 'Plus Jakarta Sans', sans-serif; font-size: 12px; font-weight: 600; cursor: pointer; transition: all .2s; }
        .btn-fee:hover { border-color: var(--blue); color: var(--blue); background: var(--blue-light); }
        .btn-book { flex: 1.4; padding: 9px 12px; border: none; border-radius: 9px; background: linear-gradient(135deg, var(--blue), var(--blue2)); color: white; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 12px; font-weight: 700; cursor: pointer; box-shadow: 0 3px 12px rgba(21,96,232,.25); transition: all .2s; }
        .btn-book:hover { transform: translateY(-1px); box-shadow: 0 5px 18px rgba(21,96,232,.35); }
        .btn-book:disabled { background: #c8d5e8; box-shadow: none; cursor: not-allowed; }

        /* ── LIST VIEW CARD ── */
        .doc-card-list {
          background: white; border: 1.5px solid var(--border); border-radius: 16px;
          display: flex; align-items: stretch; overflow: hidden;
          transition: all .25s; animation: fadein .35s ease both;
        }
        .doc-card-list:hover { box-shadow: 0 8px 32px rgba(21,96,232,.12); border-color: rgba(21,96,232,.22); transform: translateY(-2px); }
        .dcl-photo-wrap { width: 130px; flex-shrink: 0; background: linear-gradient(160deg,#c8d9f8,#a0bef5); position: relative; overflow: hidden; }
        .dcl-photo { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
        .dcl-photo-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
        .dcl-body { flex: 1; padding: 18px 20px; min-width: 0; }
        .dcl-actions { display: flex; flex-direction: column; justify-content: center; align-items: flex-end; gap: 10px; padding: 18px 20px; border-left: 1px solid var(--border); min-width: 170px; }

        /* ── PAGINATION ── */
        .pagination-wrap { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 32px 0 16px; flex-wrap: wrap; }
        .pg-numbers { display: flex; align-items: center; gap: 5px; }
        .pg-num { width: 38px; height: 38px; border-radius: 10px; border: 1.5px solid var(--border); background: white; color: var(--text); font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; transition: all .2s; display: flex; align-items: center; justify-content: center; }
        .pg-num:hover:not(.active) { border-color: var(--blue); color: var(--blue); background: var(--blue-light); }
        .pg-num.active { background: linear-gradient(135deg, var(--blue), var(--blue2)); color: white; border-color: var(--blue); font-weight: 800; box-shadow: 0 4px 14px rgba(21,96,232,.3); }
        .pg-ellipsis { display: flex; align-items: center; justify-content: center; width: 38px; color: var(--sub); font-weight: 600; font-size: 16px; letter-spacing: 1px; }
        .pg-nav { display: flex; align-items: center; gap: 6px; padding: 9px 16px; border-radius: 10px; border: 1.5px solid var(--border); background: white; color: var(--text); font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; transition: all .2s; }
        .pg-nav:hover:not(:disabled) { border-color: var(--blue); color: var(--blue); background: var(--blue-light); }
        .pg-nav:disabled { opacity: .4; cursor: not-allowed; }
        .pg-btn { font-family: 'Plus Jakarta Sans', sans-serif; }
        .pagination-info { text-align: center; font-size: 12.5px; color: var(--sub); padding-bottom: 16px; }
        .pagination-info strong { color: var(--text); font-weight: 700; }

        /* ── EMPTY STATE ── */
        .empty-state { text-align: center; padding: 100px 24px; color: var(--sub); }
        .empty-state-icon { font-size: 60px; margin-bottom: 16px; }
        .empty-state h3 { font-family: 'Fraunces', serif; font-size: 22px; font-weight: 700; color: var(--text); margin-bottom: 8px; }
        .empty-state p { font-size: 14px; color: var(--sub); }

        /* ── LOADING ── */
        .loading-wrap { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 100px 0; gap: 16px; }
        .spinner { width: 44px; height: 44px; border: 4px solid #1560e820; border-top-color: #1560e8; border-radius: 50%; animation: spin 1s linear infinite; }
        .loading-text { font-size: 14px; color: var(--sub); font-weight: 500; }

        /* ── MODAL ── */
        .modal-ov { position: fixed; inset: 0; background: rgba(9,22,50,.55); z-index: 500; display: none; align-items: center; justify-content: center; backdrop-filter: blur(6px); }
        .modal-ov.open { display: flex; }
        @keyframes modalIn { from{opacity:0;transform:translateY(18px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        .modal { background: white; border-radius: 22px; padding: 38px; width: 100%; max-width: 490px; box-shadow: 0 28px 72px rgba(9,22,50,.22); animation: modalIn .3s ease both; position: relative; max-height: 90vh; overflow-y: auto; }
        .modal-x { position: absolute; top: 14px; right: 14px; width: 34px; height: 34px; border: 1.5px solid var(--border); border-radius: 9px; background: white; cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--sub); transition: all .2s; }
        .modal-x:hover { background: #fee2e2; border-color: #fca5a5; color: #ef4444; }
        .modal h3 { font-family: 'Fraunces', serif; font-size: 23px; font-weight: 700; margin-bottom: 5px; }
        .mf { margin-bottom: 14px; }
        .mf label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: var(--sub); margin-bottom: 6px; }
        .mf input, .mf select, .mf textarea { width: 100%; padding: 11px 13px; border: 1.5px solid var(--border); border-radius: 9px; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; color: var(--text); background: var(--bg); outline: none; transition: border .2s; appearance: none; }
        .mf input:focus, .mf select:focus, .mf textarea:focus { border-color: var(--blue); background: var(--blue-xlight); }
        .mr { display: flex; gap: 11px; }
        .mr .mf { flex: 1; }
        .modal-btn { width: 100%; padding: 13px; border: none; border-radius: 11px; background: linear-gradient(135deg, var(--blue), var(--blue2)); color: white; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 5px 20px rgba(21,96,232,.28); transition: transform .15s; }
        .modal-btn:hover { transform: translateY(-2px); }
        .modal-btn:disabled { background: #c8d5e8; box-shadow: none; cursor: not-allowed; transform: none; }
        .modal-ok { margin-top: 11px; padding: 12px; border-radius: 10px; text-align: center; font-size: 13px; font-weight: 600; background: var(--teal-light); border: 1.5px solid #86efdb; color: #007a64; }

        /* ── RESPONSIVE ── */
        @media(max-width:1280px){
          :root { --sidebar-w: 248px; }
        }
        @media(max-width:1024px){
          .doctors-grid { grid-template-columns: repeat(2, 1fr); }
          .filter-sidebar { display: none; }
          .mobile-filter-btn { display: flex !important; }
          .content-area { padding-left: 0; }
        }
        @media(max-width:768px){
          .search-banner { padding: 32px 16px 28px; }
          .search-banner .sb-title { font-size: 24px; }
          .search-box { flex-direction: column; border-radius: 12px; }
          .sb-field { border-right: none; border-bottom: 1px solid var(--border); padding: 12px 16px; }
          .sb-search-btn { border-radius: 0 0 12px 12px; justify-content: center; }
          .breadcrumb { padding: 10px 16px; }
          .main-layout { padding: 0 12px; }
          .content-area { padding: 16px 0; }
          .doctors-grid { grid-template-columns: 1fr; gap: 14px; }
          .doc-card-list { flex-direction: column; }
          .dcl-photo-wrap { width: 100%; height: 180px; }
          .dcl-actions { flex-direction: row; border-left: none; border-top: 1px solid var(--border); padding: 14px 16px; min-width: unset; justify-content: flex-end; flex-wrap: wrap; }
          .pagination-wrap { gap: 5px; }
          .pg-nav span { display: none; }
          .toolbar-right { gap: 8px; }
          .content-toolbar { flex-direction: column; align-items: flex-start; }
        }
        @media(max-width:480px){
          .pg-num, .pg-nav { width: 34px; height: 34px; padding: 7px; font-size: 12px; }
          .pg-ellipsis { width: 24px; }
          .sort-select-wrap select { font-size: 12px; }
        }
      `}</style>

      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,500;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      <Navbar activePage="Doctors" />

      {/* ── SEARCH BANNER ── */}
      <div className="search-banner">
        <div className="sb-ring r1" /><div className="sb-ring r2" /><div className="sb-ring r3" />
        <span className="sb-cross c1">✚</span><span className="sb-cross c2">✚</span><span className="sb-cross c3">✚</span>
        <div className="sb-eyebrow">🏥 Healthcare Marketplace</div>
        <div className="sb-title">Find & Book Top Doctors</div>
        <div className="sb-sub">Verified specialists • Instant appointments • {loading ? "..." : totalDoctors.toLocaleString()}+ doctors available</div>
        <div className="search-box">
          <div className="sb-field" style={{ flex: 2 }}>
            <SearchIcon />
            <div style={{ flex: 1 }}>
              <span className="sb-label">Doctor / Specialty / Condition</span>
              <input type="text" placeholder="e.g. Cardiologist, Dr. Sharma, Heart…"
                value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="sb-field">
            <PinIcon size={18} />
            <div style={{ flex: 1 }}>
              <span className="sb-label">Location</span>
              <input type="text" placeholder="City or State" />
            </div>
          </div>
          <div className="sb-field">
            <CalIcon />
            <div style={{ flex: 1 }}>
              <span className="sb-label">Date</span>
              <input type="date" min={getLocalDateString()} />
            </div>
          </div>
          <button className="sb-search-btn" onClick={() => fetchDoctors(1)}>
            <SearchIcon size={17} />Search
          </button>
        </div>
      </div>

      {/* ── BREADCRUMB ── */}
      <div className="breadcrumb">
        <Link to={FRONTEND_ROUTES.HOME}>Home</Link><span className="sep">›</span>
        <span>Doctors</span><span className="sep">›</span>
        <span>All Specialists</span>
      </div>

      {/* ── MAIN LAYOUT ── */}
      <div className="main-layout">

        {/* ── DESKTOP FILTER SIDEBAR ── */}
        <aside className="filter-sidebar">
          <FilterSidebarContent />
        </aside>

        {/* ── MOBILE FILTER DRAWER ── */}
        <div className={`drawer-overlay ${filterDrawerOpen ? "open" : ""}`} onClick={() => setFilterDrawerOpen(false)} />
        <div className={`filter-drawer ${filterDrawerOpen ? "open" : ""}`}>
          <div className="filter-drawer-top">
            <span className="filter-drawer-title"><FilterIcon /> Filters</span>
            <button className="filter-drawer-close" onClick={() => setFilterDrawerOpen(false)}><XIcon size={16} /></button>
          </div>
          <div style={{ padding: "0 4px" }}>
            <FilterSidebarContent />
          </div>
        </div>

        {/* ── CONTENT ── */}
        <main className="content-area">

          {/* Toolbar */}
          <div className="content-toolbar">
            <div className="toolbar-left">
              <div className="results-count">
                {loading ? "Loading doctors…" : (
                  <>Showing <span>{showingFrom}–{showingTo}</span> of <span>{totalDoctors.toLocaleString()}</span> Doctors</>
                )}
              </div>
              {!loading && <div className="results-sub">Based on your selected filters and location</div>}
            </div>
            <div className="toolbar-right">
              {/* Mobile filter button */}
              <button className="mobile-filter-btn" onClick={() => setFilterDrawerOpen(true)}>
                <FilterIcon /> Filters
                {activeFilters.length > 0 && <span className="mobile-filter-badge">{activeFilters.length}</span>}
              </button>

              {/* Sort */}
              <div className="sort-select-wrap">
                <SortIcon />
                <select value={sortOption} onChange={e => setSortOption(e.target.value)} aria-label="Sort doctors">
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDownIcon />
              </div>

              {/* Page size */}
              <div className="page-size-wrap">
                <span className="page-size-label">Show:</span>
                <select className="page-size-select" value={pageSize} onChange={e => setPageSize(Number(e.target.value))} aria-label="Doctors per page">
                  {[10, 20, 50, 100].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>

              {/* View toggle */}
              <div className="view-toggle">
                <button className={`vt-btn ${gridView ? "active" : ""}`} onClick={() => setGridView(true)} title="Grid view"><GridIcon /></button>
                <button className={`vt-btn ${!gridView ? "active" : ""}`} onClick={() => setGridView(false)} title="List view"><ListIcon /></button>
              </div>
            </div>
          </div>

          {/* Active filter chips */}
          {activeFilters.length > 0 && (
            <div className="active-filters-row">
              {activeFilters.map(chip => (
                <span key={chip.key} className="af-chip">
                  {chip.label}
                  <button className="af-chip-remove" onClick={() => removeFilter(chip.key)} aria-label={`Remove ${chip.label} filter`}>
                    <XIcon size={12} />
                  </button>
                </span>
              ))}
              <button className="af-clear-all" onClick={clearAllFilters}>Clear All</button>
            </div>
          )}

          {/* Doctor listing */}
          {loading ? (
            <div className="loading-wrap">
              <div className="spinner" />
              <span className="loading-text">Finding the best doctors for you…</span>
            </div>
          ) : doctors.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3>No doctors found</h3>
              <p>Try adjusting your filters or search terms to find more results.</p>
              {activeFilters.length > 0 && (
                <button className="btn-book" style={{ marginTop: 20, padding: "10px 24px", borderRadius: 10, width: "auto" }} onClick={clearAllFilters}>
                  Clear All Filters
                </button>
              )}
            </div>
          ) : gridView ? (
            <div className="doctors-grid">
              {doctors.map(doc => (
                <DoctorCard key={doc.id} doc={doc} onBook={(id) => navigate(`/doctors/${id}`)} />
              ))}
            </div>
          ) : (
            <div className="doctors-list">
              {doctors.map(doc => (
                <DoctorCard key={doc.id} doc={doc} onBook={(id) => navigate(`/doctors/${id}`)} listView />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && totalDoctors > 0 && (
            <>
              <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => {
                setCurrentPage(p);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }} />
              <div className="pagination-info">
                Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> &nbsp;·&nbsp; {totalDoctors.toLocaleString()} total doctors
              </div>
            </>
          )}
        </main>
      </div>

      <Footer />

      {/* Book Modal */}
      {bookDoc && <BookModal doctorId={bookDoc.id} docName={bookDoc.name} onClose={() => setBookDoc(null)} />}
    </>
  );
}
