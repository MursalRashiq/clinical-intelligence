import { css } from "../../../components/styles";
import { Navbar } from "../../../components/Navbar";
import { Hero } from "../../../components/patients/home/Hero";
import { SpecialtyCard } from "../../../components/patients/home/SpecialtyCard";
import { DoctorCard } from "../../../components/patients/home/DoctorCard";
import { CtaBanner } from "../../../components/patients/home/CtaBanner";
import { Footer } from "../../../components/Footer";
import { BookModal } from "../../../components/patients/home/BookModal";
import { useAppSelector } from "../../../app/hooks";

export default function App() {
  const specialties = useAppSelector(state => state.patient.specialties);
  const doctors = useAppSelector(state => state.patient.doctors);
  const bookingDoctorName = useAppSelector(state => state.patient.bookingDoctorName);

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", color: css.text, background: "white", overflowX: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

      <Navbar />

      <Hero />

      {/* Specialties */}
      <div style={{ padding: "72px 60px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.2px", color: css.blue, marginBottom: 10 }}>Browse by</div>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: "clamp(26px,3vw,36px)", fontWeight: 700, color: css.text, marginBottom: 8, lineHeight: 1.2 }}>
          Our <em style={{ fontStyle: "italic", color: css.blue }}>Specialities</em>
        </div>
        <div style={{ fontSize: 15, color: css.sub, marginBottom: 40, maxWidth: 480, lineHeight: 1.6 }}>Find the right specialist for your health needs quickly and easily.</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
          {specialties.map(s => <SpecialtyCard key={s.name} spec={s} />)}
        </div>
      </div>

      {/* Doctors */}
      <div id="doctors" style={{ padding: "0 60px 72px", background: "white" }}>
        <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.2px", color: css.blue, marginBottom: 10 }}>Top Rated</div>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: "clamp(26px,3vw,36px)", fontWeight: 700, color: css.text, marginBottom: 8, lineHeight: 1.2 }}>
          Meet Our <em style={{ fontStyle: "italic", color: css.blue }}>Doctors</em>
        </div>
        <div style={{ fontSize: 15, color: css.sub, marginBottom: 36, lineHeight: 1.6 }}>Trusted specialists ready to help you feel better, faster.</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
          {doctors.map(d => <DoctorCard key={d.id} doctor={d} />)}
        </div>
        <div style={{ textAlign: "center", marginTop: 36 }}>
          <a href="doctors.html" style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "14px 28px", border: `1.5px solid ${css.border}`, borderRadius: 12,
            background: "white", color: css.text, fontSize: 15, fontWeight: 600, textDecoration: "none",
          }}>View All Doctors →</a>
        </div>
      </div>

      <CtaBanner />
      <Footer />

      {bookingDoctorName && <BookModal />}
    </div>
  );
}