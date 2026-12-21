import { useState } from "react";
import { css } from "../../styles";
import type { BookingForm } from "../types";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { setBookingDoctor } from "../../../features/patientSlice";

export const BookModal = () => {
  const doctorName = useAppSelector(state => state.patient.bookingDoctorName);
  const timeSlots = useAppSelector(state => state.patient.timeSlots);
  const visitTypes = useAppSelector(state => state.patient.visitTypes);
  const dispatch = useAppDispatch();

  const [form, setForm] = useState<BookingForm>({ firstName: "", lastName: "", date: "", timeSlot: "2:00 PM", visitType: "📹 Video Call" });
  const [confirmed, setConfirmed] = useState(false);

  if (!doctorName) return null;

  const handleClose = () => {
    dispatch(setBookingDoctor(null));
  };

  const today = new Date().toISOString().split("T")[0];

  const handleConfirm = () => {
    setConfirmed(true);
    setTimeout(() => {
      handleClose();
      setConfirmed(false);
    }, 2400);
  };

  return (
    <div onClick={handleClose} style={{
      position: "fixed", inset: 0, background: "rgba(12,22,41,.5)", zIndex: 500,
      display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(5px)",
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "white", borderRadius: 20, padding: 36, width: "100%", maxWidth: 440,
        boxShadow: "0 24px 64px rgba(0,0,0,.18)", position: "relative",
        animation: "pop .3s ease both",
      }}>
        <button onClick={handleClose} style={{ position: "absolute", top: 14, right: 14, width: 30, height: 30, border: `1.5px solid ${css.border}`, borderRadius: 8, background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: css.sub, fontSize: 14 }}>✕</button>

        <h3 style={{ fontFamily: "Fraunces, serif", fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Book Appointment</h3>
        <p style={{ fontSize: 14, color: css.blue, fontWeight: 600, marginBottom: 18 }}>with {doctorName}</p>

        <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
          {(["firstName", "lastName"] as const).map((field, i) => (
            <div key={field} style={{ flex: 1 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".9px", color: css.sub, marginBottom: 6 }}>{i === 0 ? "First Name" : "Last Name"}</label>
              <input type="text" placeholder={i === 0 ? "Jane" : "Smith"} value={form[field]}
                onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                style={{ width: "100%", padding: "12px 13px", border: `1.5px solid ${css.border}`, borderRadius: 10, fontFamily: "inherit", fontSize: 14, color: css.text, background: css.bg, outline: "none" }} />
            </div>
          ))}
        </div>

        {[
          { label: "Date", type: "date", field: "date" as const, min: today },
        ].map(({ label, type, field, min }) => (
          <div key={field} style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".9px", color: css.sub, marginBottom: 6 }}>{label}</label>
            <input type={type} min={min} value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
              style={{ width: "100%", padding: "12px 13px", border: `1.5px solid ${css.border}`, borderRadius: 10, fontFamily: "inherit", fontSize: 14, color: css.text, background: css.bg, outline: "none" }} />
          </div>
        ))}

        {[
          { label: "Time Slot", field: "timeSlot" as const, options: timeSlots },
          { label: "Visit Type", field: "visitType" as const, options: visitTypes },
        ].map(({ label, field, options }) => (
          <div key={field} style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".9px", color: css.sub, marginBottom: 6 }}>{label}</label>
            <select value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
              style={{ width: "100%", padding: "12px 13px", border: `1.5px solid ${css.border}`, borderRadius: 10, fontFamily: "inherit", fontSize: 14, color: css.text, background: css.bg, outline: "none", appearance: "none" }}>
              {options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        ))}

        <button onClick={handleConfirm} style={{
          width: "100%", padding: 13, border: "none", borderRadius: 11,
          background: `linear-gradient(135deg, ${css.blue}, ${css.blue2})`,
          color: "white", fontFamily: "inherit", fontSize: 14, fontWeight: 700, cursor: "pointer",
          boxShadow: "0 5px 18px rgba(21,96,232,.25)",
        }}>Confirm Appointment</button>

        {confirmed && (
          <div style={{ marginTop: 11, padding: 11, borderRadius: 9, textAlign: "center", fontSize: 13, fontWeight: 600, background: "#e0f7f4", border: "1.5px solid #86efdb", color: "#007a64" }}>
            ✓ Booked! A confirmation will be sent to your email.
          </div>
        )}
        <style>{`@keyframes pop{from{opacity:0;transform:translateY(18px) scale(.97)}to{opacity:1;transform:none}}`}</style>
      </div>
    </div>
  );
};
