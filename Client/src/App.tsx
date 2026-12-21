import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/patients/home";
import Register from "./pages/patients/Register";
import Login from "./pages/patients/Login";
import Otp from "./pages/patients/otp";
import Profile from "./pages/patients/Profile";

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/otp" element={<Otp />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App;