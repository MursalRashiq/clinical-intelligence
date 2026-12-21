import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { verifyOtp, clearError } from '../../../features/authSlice';

const OtpPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { registrationEmail, loading, error: apiError, token } = useAppSelector((state) => state.auth);
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [secs, setSecs] = useState(59);
  const [isSuccessLocal, setIsSuccessLocal] = useState(false);
  const [hasInputError, setHasInputError] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (token) {
      setIsSuccessLocal(true);
      setTimeout(() => {
        navigate('/profile');
      }, 3000);
    }
  }, [token, navigate]);

  useEffect(() => {
    if (apiError) {
      setHasInputError(true);
      setTimeout(() => {
        setHasInputError(false);
        dispatch(clearError());
      }, 2000);
    }
  }, [apiError, dispatch]);

  useEffect(() => {
    if (!registrationEmail && !token) {
      navigate('/register');
    }
  }, [registrationEmail, token, navigate]);

  useEffect(() => {
    let interval: any;
    if (secs > 0 && !isSuccessLocal) {
      interval = setInterval(() => setSecs(s => s - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [secs, isSuccessLocal]);

  const resetTimer = () => setSecs(59);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    if (val && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = [...otp];
    pasted.split('').forEach((char, i) => {
      newOtp[i] = char;
    });
    setOtp(newOtp);
    const focusIndex = Math.min(pasted.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  const isComplete = otp.every(Boolean);

  const handleVerify = () => {
    const code = otp.join('');
    if (code.length < 6) return;
    
    if (registrationEmail) {
      dispatch(verifyOtp({ Email: registrationEmail, otp: code }));
    }
  };

  return (
    <div className="otp-container">
      <style>{`
        .otp-container {
          --blue:#1560e8; --blue2:#0d4bc4;
          --teal:#00bfa5;
          --blue-light:#e8f0fe; --blue-xlight:#f4f7fe;
          --text:#0f1c2e; --sub:#5a6a80; --border:#dde6f5;
          --bg:#f4f7fe;
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: var(--text);
          background: var(--bg);
          min-height: 100vh;
        }

        /* NAVBAR */
        .otp-container nav {
          position:fixed; top:0; left:0; right:0; z-index:10;
          background:rgba(255,255,255,.95); backdrop-filter:blur(16px);
          border-bottom:1px solid var(--border);
          height:66px; padding:0 48px;
          display:flex; align-items:center; justify-content:space-between;
        }
        .logo { display:flex; align-items:center; gap:10px; text-decoration:none; }
        .logo-icon { width:36px; height:36px; border-radius:10px; background:linear-gradient(135deg,var(--blue),var(--teal)); display:flex; align-items:center; justify-content:center; box-shadow:0 3px 10px rgba(21,96,232,.25); }
        .logo-icon svg { width:18px; height:18px; stroke:white; stroke-width:2.5; }
        .logo-name { font-family:'Fraunces',serif; font-size:20px; font-weight:700; color:var(--text); }
        .logo-name span { color:var(--blue); }
        .nav-back { display:flex; align-items:center; gap:6px; font-size:14px; font-weight:600; color:var(--sub); text-decoration:none; transition:color .2s; }
        .nav-back:hover { color:var(--blue); }
        .nav-back svg { width:16px; height:16px; }

        /* PAGE */
        .page-content {
          min-height:100vh;
          display:flex; align-items:center; justify-content:center;
          padding:90px 24px 60px;
        }

        /* CARD */
        .card {
          background:white; border:1.5px solid var(--border);
          border-radius:24px; padding:48px 44px;
          width:100%; max-width:440px;
          box-shadow:0 8px 40px rgba(21,96,232,.08);
          text-align:center;
          position:relative; overflow:hidden;
        }
        .card::before { content:''; position:absolute; top:0; left:0; right:0; height:4px; background:linear-gradient(90deg,var(--blue),var(--teal)); }

        /* Icon */
        .otp-icon {
          width:76px; height:76px; border-radius:50%;
          background:var(--blue-light);
          display:flex; align-items:center; justify-content:center;
          margin:0 auto 22px;
          animation:pulse-ring 3s ease-in-out infinite;
        }
        @keyframes pulse-ring {
          0%,100% { box-shadow:0 0 0 0 rgba(21,96,232,.12); }
          50% { box-shadow:0 0 0 14px rgba(21,96,232,.04); }
        }
        .otp-icon svg { width:34px; height:34px; stroke:var(--blue); stroke-width:2; }

        /* Heading */
        .otp-title { font-family:'Fraunces',serif; font-size:26px; font-weight:700; color:var(--text); margin-bottom:8px; }
        .otp-title span { color:var(--blue); }
        .otp-sub { font-size:14px; color:var(--sub); line-height:1.65; margin-bottom:8px; }
        .otp-email {
          display:inline-flex; align-items:center; gap:6px;
          background:var(--blue-light); border-radius:100px;
          padding:5px 14px; font-size:13px; font-weight:700; color:var(--blue);
          margin-bottom:32px;
        }
        .otp-email svg { width:13px; height:13px; stroke:var(--blue); }

        /* OTP inputs */
        .otp-inputs { display:flex; gap:12px; justify-content:center; margin-bottom:10px; }
        .otp-box {
          width:56px; height:64px;
          border:2px solid var(--border); border-radius:14px;
          background:var(--bg);
          font-family:'Fraunces',serif; font-size:28px; font-weight:700;
          color:var(--text); text-align:center; outline:none;
          transition:all .2s; caret-color:var(--blue);
        }
        .otp-box:focus { border-color:var(--blue); background:var(--blue-xlight); box-shadow:0 0 0 4px rgba(21,96,232,.1); }
        .otp-box.filled { border-color:var(--blue); background:var(--blue-light); color:var(--blue); }
        .otp-box.error { border-color:#ef4444; background:#fff0f0; animation:shake .35s ease; }
        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-5px)} 75%{transform:translateX(5px)} }

        /* Timer */
        .timer-row { font-size:13px; color:var(--sub); margin-bottom:28px; height:20px; }
        .timer-row span { font-weight:700; color:var(--blue); }
        .resend-btn { background:none; border:none; font-family:'Plus Jakarta Sans',sans-serif; font-size:13px; font-weight:700; color:var(--blue); cursor:pointer; text-decoration:underline; }
        .resend-btn:hover { color:var(--blue2); }

        /* Verify button */
        .btn-verify {
          width:100%; padding:14px; border:none; border-radius:12px;
          background:linear-gradient(135deg,var(--blue),var(--blue2));
          color:white; font-family:'Plus Jakarta Sans',sans-serif;
          font-size:15px; font-weight:700; cursor:pointer;
          box-shadow:0 5px 20px rgba(21,96,232,.28);
          transition:all .22s;
          display:flex; align-items:center; justify-content:center; gap:8px;
          margin-bottom:18px;
        }
        .btn-verify:hover { transform:translateY(-2px); box-shadow:0 8px 26px rgba(21,96,232,.36); }
        .btn-verify:disabled { background:#c8d5e8; box-shadow:none; cursor:not-allowed; transform:none; }
        .btn-verify svg { width:16px; height:16px; }

        /* Change email */
        .change-link { font-size:13px; color:var(--sub); }
        .change-link a { color:var(--blue); font-weight:700; text-decoration:none; margin-left:4px; }
        .change-link a:hover { text-decoration:underline; }

        /* Success state */
        .success-overlay {
          position:absolute; inset:0; background:white; border-radius:24px;
          display:flex; flex-direction:column; align-items:center; justify-content:center;
          padding:48px;
          animation:fadein .4s ease both;
        }
        @keyframes fadein { from{opacity:0;transform:scale(.97)} to{opacity:1;transform:scale(1)} }
        .success-circle {
          width:84px; height:84px; border-radius:50%;
          background:linear-gradient(135deg,#00bfa5,#00a896);
          display:flex; align-items:center; justify-content:center;
          margin-bottom:22px;
          box-shadow:0 8px 28px rgba(0,191,165,.3);
          animation:pop-in .5s cubic-bezier(.34,1.56,.64,1) both .1s;
        }
        @keyframes pop-in { from{transform:scale(0)} to{transform:scale(1)} }
        .success-circle svg { width:36px; height:36px; stroke:white; stroke-width:3; }
        .success-title { font-family:'Fraunces',serif; font-size:26px; font-weight:700; color:var(--text); margin-bottom:8px; }
        .success-sub { font-size:14px; color:var(--sub); line-height:1.6; margin-bottom:28px; }
        .btn-dashboard {
          padding:13px 32px; border:none; border-radius:12px;
          background:linear-gradient(135deg,var(--blue),var(--blue2));
          color:white; font-family:'Plus Jakarta Sans',sans-serif;
          font-size:14px; font-weight:700; cursor:pointer; text-decoration:none;
          box-shadow:0 5px 18px rgba(21,96,232,.28); transition:all .2s;
        }
        .btn-dashboard:hover { transform:translateY(-2px); }

        /* Footer */
        .otp-container footer {
          position:fixed; bottom:0; left:0; right:0;
          background:white; border-top:1px solid var(--border);
          padding:13px 48px;
          display:flex; align-items:center; justify-content:space-between;
          font-size:12px; color:var(--sub);
        }
        .otp-container footer a { color:var(--blue); text-decoration:none; font-weight:600; }
        .otp-container footer a:hover { text-decoration:underline; }

        @media(max-width:500px) {
          .card { padding:36px 24px; }
          .otp-box { width:46px; height:56px; font-size:22px; }
          .otp-container nav, .otp-container footer { padding-left:20px; padding-right:20px; }
        }
      `}</style>
      
      {/* NAVBAR */}
      <nav>
        <Link className="logo" to="/">
          <div className="logo-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg></div>
          <div className="logo-name">Take<span>Care</span></div>
        </Link>
        <Link className="nav-back" to="/login">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          Back to Login
        </Link>
      </nav>

      {/* PAGE */}
      <div className="page-content">
        <div className="card">

          {/* Success overlay */}
          {isSuccessLocal && (
            <div className="success-overlay">
              <div className="success-circle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div className="success-title">Verified!</div>
              <div className="success-sub">Your account has been successfully verified. Welcome to TakeCare.</div>
              <div style={{ fontSize: '13px', color: 'var(--blue)', fontWeight: 700 }}>Redirecting to profile...</div>
            </div>
          )}

          {/* Icon */}
          <div className="otp-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
          </div>

          <div className="otp-title">Check Your <span>Email</span></div>
          <div className="otp-sub">We've sent a 6-digit verification code to</div>
          <div className="otp-email">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            {registrationEmail || 'your email'}
          </div>

          {/* OTP boxes */}
          <div className="otp-inputs">
            {otp.map((digit, i) => (
              <input
                key={i}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(e, i)}
                onKeyDown={e => handleKeyDown(e, i)}
                onPaste={handlePaste}
                ref={el => { inputRefs.current[i] = el; }}
                className={`otp-box ${digit ? 'filled' : ''} ${hasInputError ? 'error' : ''}`}
              />
            ))}
          </div>

          {apiError && <div style={{ color: '#ef4444', fontSize: '12px', marginBottom: '10px', fontWeight: 600 }}>{apiError}</div>}

          {/* Timer */}
          <div className="timer-row">
            {secs > 0 ? (
              <>Resend code in <span>00:{String(secs).padStart(2, '0')}</span></>
            ) : (
              <button className="resend-btn" onClick={resetTimer}>Resend Code</button>
            )}
          </div>

          {/* Verify */}
          <button className="btn-verify" disabled={!isComplete || loading} onClick={handleVerify}>
            {loading ? (
              <span>Verifying...</span>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                Verify Account
              </>
            )}
          </button>

          <div className="change-link">
            Wrong email?
            <Link to="/register">Change email address</Link>
          </div>

        </div>
      </div>

      {/* FOOTER */}
      <footer>
        <span>© 2025 TakeCare — All Rights Reserved</span>
        <span><Link to="#">Help</Link> &nbsp;·&nbsp; <Link to="#">Privacy Policy</Link></span>
      </footer>

    </div>
  );
};

export default OtpPage;
