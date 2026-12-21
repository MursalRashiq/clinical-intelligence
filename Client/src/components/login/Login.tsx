import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { loginUser, clearError } from '../../features/authSlice';

const Login = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error: apiError, token } = useAppSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPw, setLoginPw] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPw, setRegPw] = useState('');
  const [regConfirmPw, setRegConfirmPw] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [termsCheck, setTermsCheck] = useState(false);
  const [imgError, setImgError] = useState(false);

  const [toast, setToast] = useState({ msg: '', show: false });

  useEffect(() => {
    if (token) {
      showToastMsg('Welcome back! Redirecting...');
      setTimeout(() => navigate('/profile'), 1500);
    }
  }, [token, navigate]);

  useEffect(() => {
    if (apiError) {
      showToastMsg(apiError);
      dispatch(clearError());
    }
  }, [apiError, dispatch]);

  const showToastMsg = (msg: string) => {
    setToast({ msg, show: true });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 3000);
  };

  const doLogin = () => {
    if (!loginEmail || !loginPw) {
      showToastMsg('Please fill in all fields');
      return;
    }
    dispatch(loginUser({ Email: loginEmail, Password: loginPw }));
  };

  const doRegister = () => {
    navigate('/register');
  };

  const doGoogle = () => {
    showToastMsg('Redirecting to Google…');
    setTimeout(() => { navigate('/'); }, 1500);
  };

  const getStrength = (val: string) => {
    if (!val) return { score: 0, cls: '', color: 'var(--sub)', text: 'Enter a password' };
    let score = 0;
    if (val.length >= 8) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;
    const levels = [['', 'var(--sub)'], ['weak', '#ef4444'], ['weak', '#ef4444'], ['medium', '#f59e0b'], ['strong', '#16a34a']];
    const lbls = ['', 'Weak', 'Weak', 'Medium', 'Strong'];
    const idx = Math.min(score, 4);
    return { score, cls: levels[idx][0], color: levels[idx][1], text: lbls[idx] };
  };

  const strength = getStrength(regPw);

  const eyeOff = <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>;
  const eyeOn = <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>;

  return (
    <div className="login-container">
      <style>{`
        .login-container {
          --blue:#1560e8; --blue2:#0d4bc4; --blue3:#0a3ca0;
          --blue-light:#e8f0fe; --blue-xlight:#f4f7fe;
          --teal:#00bfa5;
          --text:#0f1c2e; --sub:#5a6a80; --border:#dde6f5;
          --bg:#f4f7fe; --white:#fff;
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: var(--text);
        }
        .page { display:flex; min-height:100vh; }
        .left { flex:1.1; position:relative; overflow:hidden; background:linear-gradient(150deg,#071b54 0%,#0d3aaa 40%,var(--blue) 70%,#1a9ed4 100%); display:flex; flex-direction:column; justify-content:flex-end; }
        .left::before { content:''; position:absolute; inset:0; background-image:radial-gradient(circle,rgba(255,255,255,.065) 1px,transparent 1px); background-size:28px 28px; mask-image:radial-gradient(ellipse 100% 100% at 50% 50%,black 20%,transparent 100%); }
        .l-ring { position:absolute; border-radius:50%; border:1px solid rgba(255,255,255,.09); pointer-events:none; }
        .l-ring.r1 { width:700px; height:700px; top:-200px; left:-200px; }
        .l-ring.r2 { width:480px; height:480px; top:-80px; left:-80px; }
        .l-cross { position:absolute; color:rgba(255,255,255,.14); font-size:18px; animation:twinkle 3.5s ease-in-out infinite; }
        .l-cross.c1 { top:8%; right:12%; animation-delay:0s; }
        .l-cross.c2 { top:22%; right:28%; animation-delay:1.2s; }
        .l-cross.c3 { bottom:28%; right:8%; animation-delay:2s; }
        @keyframes twinkle { 0%,100%{opacity:.2;transform:scale(1)} 50%{opacity:.7;transform:scale(1.25)} }
        .doc-photo-container { position:absolute; inset:0; display:flex; align-items:flex-end; justify-content:center; }
        .doc-photo-img { width:78%; max-width:400px; object-fit:cover; object-position:top center; display:block; filter:drop-shadow(0 -20px 60px rgba(0,0,0,.3)); animation:floatUp .8s ease both; }
        @keyframes floatUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        .doc-photo-ph { width:78%; max-width:400px; height:500px; background:rgba(255,255,255,.06); border-radius:20px 20px 0 0; display:flex; align-items:center; justify-content:center; font-size:100px; }
        .left-logo { display:flex; align-items:center; gap:10px; position:absolute; top:32px; left:40px; z-index:3; text-decoration:none; }
        .l-logo-icon { width:40px; height:40px; border-radius:11px; background:rgba(255,255,255,.15); border:1.5px solid rgba(255,255,255,.2); display:flex; align-items:center; justify-content:center; backdrop-filter:blur(10px); }
        .l-logo-icon svg { width:20px; height:20px; stroke:white; stroke-width:2.5; }
        .l-logo-name { font-family:'Fraunces',serif; font-size:22px; color:white; font-weight:700; }
        .left-content { position:relative; z-index:2; padding:36px 44px; background:linear-gradient(to top,rgba(5,20,65,.88) 0%,transparent 100%); }
        .left-tagline { font-family:'Fraunces',serif; font-size:27px; color:white; font-weight:700; line-height:1.25; margin-bottom:8px; }
        .left-tagline em { font-style:italic; color:rgba(255,255,255,.6); }
        .left-sub { font-size:13px; color:rgba(255,255,255,.52); line-height:1.6; margin-bottom:18px; }
        .left-stats { display:flex; gap:10px; flex-wrap:wrap; }
        .stat-pill { display:flex; align-items:center; gap:8px; background:rgba(255,255,255,.1); border:1px solid rgba(255,255,255,.18); border-radius:100px; padding:8px 16px; backdrop-filter:blur(12px); }
        .stat-pill-icon { font-size:16px; }
        .stat-pill-text { font-size:12px; font-weight:700; color:white; }
        .stat-pill-sub { font-size:10px; color:rgba(255,255,255,.5); }
        .float-badge { position:absolute; top:26%; right:7%; z-index:3; background:rgba(255,255,255,.95); border-radius:14px; padding:12px 16px; display:flex; align-items:center; gap:10px; box-shadow:0 8px 32px rgba(0,0,0,.18); animation:pulse-badge 4s ease-in-out infinite; }
        @keyframes pulse-badge { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        .fb-icon { width:36px; height:36px; border-radius:10px; background:var(--blue-light); display:flex; align-items:center; justify-content:center; }
        .fb-icon svg { width:18px; height:18px; stroke:var(--blue); }
        .fb-num { font-family:'Fraunces',serif; font-size:18px; font-weight:700; color:var(--text); }
        .fb-lbl { font-size:11px; color:var(--sub); font-weight:500; }

        .right { width:480px; flex-shrink:0; background:white; display:flex; flex-direction:column; justify-content:center; padding:48px 48px; overflow-y:auto; position:relative; }
        .right::before { content:''; position:absolute; top:0; left:0; right:0; height:4px; background:linear-gradient(90deg,var(--blue),var(--teal)); }
        .form-badge { display:inline-flex; align-items:center; gap:7px; background:var(--blue-light); border:1px solid rgba(21,96,232,.15); border-radius:100px; padding:5px 14px; font-size:12px; font-weight:700; color:var(--blue); margin-bottom:18px; }
        .form-badge svg { width:13px; height:13px; stroke:var(--blue); }
        .form-title { font-family:'Fraunces',serif; font-size:30px; font-weight:700; color:var(--text); line-height:1.15; margin-bottom:6px; }
        .form-title span { color:var(--blue); }
        .form-sub { font-size:14px; color:var(--sub); margin-bottom:24px; line-height:1.5; }
        .tab-row { display:flex; background:var(--bg); border-radius:12px; padding:5px; gap:4px; margin-bottom:24px; }
        .form-tab { flex:1; padding:10px 14px; border:none; border-radius:9px; background:transparent; font-family:'Plus Jakarta Sans',sans-serif; font-size:13px; font-weight:700; color:var(--sub); cursor:pointer; transition:all .2s; }
        .form-tab.active { background:white; color:var(--blue); box-shadow:0 3px 12px rgba(21,96,232,.12); }
        .field { margin-bottom:15px; }
        .field label { display:block; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.9px; color:var(--sub); margin-bottom:6px; }
        .field-wrap { position:relative; }
        .field-wrap svg.fi { position:absolute; left:14px; top:50%; transform:translateY(-50%); width:16px; height:16px; stroke:var(--sub); pointer-events:none; }
        .field-wrap:focus-within svg.fi { stroke:var(--blue); }
        .field input { width:100%; padding:13px 14px 13px 42px; border:1.5px solid var(--border); border-radius:11px; font-family:'Plus Jakarta Sans',sans-serif; font-size:14px; color:var(--text); background:var(--bg); outline:none; transition:all .2s; }
        .field input::placeholder { color:#b8c8dc; }
        .field input:focus { border-color:var(--blue); background:var(--blue-xlight); }
        .pw-toggle { position:absolute; right:14px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; color:var(--sub); display:flex; align-items:center; padding:0; }
        .pw-toggle:hover { color:var(--blue); }
        .pw-toggle svg { width:16px; height:16px; }
        .pw-strength { display:flex; gap:5px; margin-top:7px; }
        .ps-bar { height:4px; flex:1; border-radius:100px; background:var(--border); transition:background .4s; }
        .ps-bar.weak { background:#ef4444; }
        .ps-bar.medium { background:#f59e0b; }
        .ps-bar.strong { background:#16a34a; }
        .ps-label { font-size:11px; font-weight:600; margin-top:4px; color:var(--sub); }
        .forgot-row { display:flex; justify-content:flex-end; margin-top:-6px; margin-bottom:14px; }
        .forgot-row a { font-size:13px; font-weight:600; color:var(--blue); text-decoration:none; }
        .forgot-row a:hover { text-decoration:underline; }
        .remember-row { display:flex; align-items:center; gap:9px; margin-bottom:18px; }
        .remember-row input[type=checkbox] { width:16px; height:16px; accent-color:var(--blue); cursor:pointer; flex-shrink:0; }
        .remember-row label, .remember-row a { font-size:13px; color:var(--sub); cursor:pointer; line-height:1.4; text-decoration:none; }
        .btn-submit { width:100%; padding:14px; border:none; border-radius:12px; background:linear-gradient(135deg,var(--blue),var(--blue2)); color:white; font-family:'Plus Jakarta Sans',sans-serif; font-size:15px; font-weight:700; cursor:pointer; box-shadow:0 6px 20px rgba(21,96,232,.3); transition:all .2s; display:flex; align-items:center; justify-content:center; gap:8px; margin-bottom:16px; }
        .btn-submit:hover { transform:translateY(-2px); box-shadow:0 10px 28px rgba(21,96,232,.38); }
        .btn-submit svg { width:17px; height:17px; }
        .divider { display:flex; align-items:center; gap:14px; margin-bottom:16px; }
        .div-line { flex:1; height:1px; background:var(--border); }
        .div-text { font-size:12px; font-weight:600; color:var(--sub); white-space:nowrap; }
        .btn-google { width:100%; padding:13px 14px; border:1.5px solid var(--border); border-radius:12px; background:white; font-family:'Plus Jakarta Sans',sans-serif; font-size:14px; font-weight:600; color:var(--text); cursor:pointer; display:flex; align-items:center; justify-content:center; gap:10px; transition:all .2s; margin-bottom:20px; }
        .btn-google:hover { border-color:var(--blue); background:var(--blue-xlight); color:var(--blue); }
        .g-icon { width:20px; height:20px; flex-shrink:0; }
        .signup-row { text-align:center; font-size:14px; color:var(--sub); }
        .signup-row span { color:var(--blue); font-weight:700; cursor:pointer; margin-left:4px; }
        .signup-row span:hover { text-decoration:underline; }
        .toast { position:fixed; bottom:28px; left:50%; transform:translateX(-50%) translateY(80px); background:#0f1c2e; color:white; border-radius:12px; padding:14px 24px; font-size:14px; font-weight:600; display:flex; align-items:center; gap:10px; box-shadow:0 8px 32px rgba(0,0,0,.2); transition:transform .4s cubic-bezier(.34,1.56,.64,1); z-index:99; white-space:nowrap; }
        .toast.show { transform:translateX(-50%) translateY(0); }
        .toast-icon { width:22px; height:22px; border-radius:50%; background:#16a34a; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .toast-icon svg { width:12px; height:12px; stroke:white; stroke-width:3; }
        @media(max-width:900px){ .left{display:none;} .right{width:100%;min-height:100vh;padding:40px 28px;} }
      `}</style>
      
      <div className="page">
        {/* LEFT */}
        <div className="left">
          <div className="l-ring r1"></div><div className="l-ring r2"></div>
          <span className="l-cross c1">✚</span><span className="l-cross c2">✚</span><span className="l-cross c3">✚</span>
          <Link className="left-logo" to="/">
            <div className="l-logo-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            </div>
            <div className="l-logo-name">TakeCare</div>
          </Link>
          <div className="doc-photo-container">
            {!imgError ? (
              <img className="doc-photo-img" src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=600&q=90&fit=crop&crop=faces,top" alt="Doctor" onError={() => setImgError(true)} />
            ) : (
              <div className="doc-photo-ph">👨‍⚕️</div>
            )}
          </div>
          <div className="float-badge">
            <div className="fb-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div><div className="fb-num">12,000+</div><div className="fb-lbl">Happy Patients</div></div>
          </div>
          <div className="left-content">
            <div className="left-tagline">Your Health,<br/><em>Our Priority.</em></div>
            <div className="left-sub">Connect with 500+ verified specialists. Book appointments, track your health — all in one place.</div>
            <div className="left-stats">
              <div className="stat-pill"><span className="stat-pill-icon">🏥</span><div><div className="stat-pill-text">500+ Doctors</div><div className="stat-pill-sub">Verified</div></div></div>
              <div className="stat-pill"><span className="stat-pill-icon">⭐</span><div><div className="stat-pill-text">98% Satisfaction</div><div className="stat-pill-sub">Patient rated</div></div></div>
              <div className="stat-pill"><span className="stat-pill-icon">🕐</span><div><div className="stat-pill-text">24/7 Support</div><div className="stat-pill-sub">Always on</div></div></div>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="right">
          <div className="form-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            Patient Portal
          </div>
          <div className="form-title">Patient <span>Register</span></div>
          <div className="form-sub">Sign in to your account or create one to manage your healthcare journey.</div>
          <div className="tab-row">
            <button className={`form-tab ${activeTab === 'login' ? 'active' : ''}`} onClick={() => setActiveTab('login')}>Sign In</button>
            <button className={`form-tab ${activeTab === 'register' ? 'active' : ''}`} onClick={() => navigate('/register')}>Register</button>
          </div>

          {/* LOGIN */}
          {activeTab === 'login' && (
            <div id="form-login">
              <div className="field">
                <label>Email Address</label>
                <div className="field-wrap">
                  <svg className="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  <input type="email" placeholder="jane@example.com" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label>Password</label>
                <div className="field-wrap">
                  <svg className="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  <input type={showLoginPw ? "text" : "password"} placeholder="Enter your password" value={loginPw} onChange={e => setLoginPw(e.target.value)} />
                  <button className="pw-toggle" type="button" onClick={() => setShowLoginPw(!showLoginPw)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{showLoginPw ? eyeOff : eyeOn}</svg>
                  </button>
                </div>
              </div>
              <div className="forgot-row"><Link to="#">Forgot password?</Link></div>
              <div className="remember-row">
                <input type="checkbox" id="rememberMe" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} />
                <label htmlFor="rememberMe">Remember me for 30 days</label>
              </div>
              <button className="btn-submit" onClick={doLogin} disabled={loading}>
                {loading ? (
                  <span>Signing In...</span>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
                    Sign In to Account
                  </>
                )}
              </button>
              <div className="divider"><div className="div-line"></div><div className="div-text">or continue with</div><div className="div-line"></div></div>
              <button className="btn-google" onClick={doGoogle}>
                <svg className="g-icon" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Login with Google
              </button>
              <div className="signup-row">Don't have an account?<span onClick={() => setActiveTab('register')}>Sign Up →</span></div>
            </div>
          )}

          {/* REGISTER */}
          {activeTab === 'register' && (
            <div id="form-register">
              <div style={{ display:'flex', gap:'12px' }}>
                <div className="field" style={{ flex:1 }}><label>First Name</label><div className="field-wrap"><svg className="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><input type="text" placeholder="Jane" value={regFirstName} onChange={e => setRegFirstName(e.target.value)} /></div></div>
                <div className="field" style={{ flex:1 }}><label>Last Name</label><div className="field-wrap"><svg className="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><input type="text" placeholder="Smith" value={regLastName} onChange={e => setRegLastName(e.target.value)} /></div></div>
              </div>
              <div className="field"><label>Email Address</label><div className="field-wrap"><svg className="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg><input type="email" placeholder="jane@example.com" value={regEmail} onChange={e => setRegEmail(e.target.value)} /></div></div>
              <div className="field">
                <label>Password</label>
                <div className="field-wrap">
                  <svg className="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  <input type={showRegPw ? "text" : "password"} placeholder="Create a strong password" value={regPw} onChange={e => setRegPw(e.target.value)} />
                  <button className="pw-toggle" type="button" onClick={() => setShowRegPw(!showRegPw)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{showRegPw ? eyeOff : eyeOn}</svg>
                  </button>
                </div>
                <div className="pw-strength">
                  <div className={`ps-bar ${strength.score >= 1 ? strength.cls : ''}`}></div>
                  <div className={`ps-bar ${strength.score >= 2 ? strength.cls : ''}`}></div>
                  <div className={`ps-bar ${strength.score >= 3 ? strength.cls : ''}`}></div>
                  <div className={`ps-bar ${strength.score >= 4 ? strength.cls : ''}`}></div>
                </div>
                <div className="ps-label" style={{ color: strength.color }}>{strength.text}</div>
              </div>
              <div className="field"><label>Confirm Password</label><div className="field-wrap"><svg className="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><input type="password" placeholder="Repeat your password" value={regConfirmPw} onChange={e => setRegConfirmPw(e.target.value)} /></div></div>
              <div className="remember-row" style={{ marginBottom: '16px' }}>
                <input type="checkbox" id="termsCheck" checked={termsCheck} onChange={e => setTermsCheck(e.target.checked)} />
                <label htmlFor="termsCheck">I agree to the <Link to="#" style={{ color:'var(--blue)', fontWeight:600 }}>Terms of Service</Link> and <Link to="#" style={{ color:'var(--blue)', fontWeight:600 }}>Privacy Policy</Link></label>
              </div>
              <button className="btn-submit" onClick={doRegister}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
                Create My Account
              </button>
              <div className="divider"><div className="div-line"></div><div className="div-text">or sign up with</div><div class="div-line"></div></div>
              <button className="btn-google" onClick={doGoogle}>
                <svg className="g-icon" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Sign Up with Google
              </button>
              <div className="signup-row">Already have an account?<span onClick={() => setActiveTab('login')}>Sign In →</span></div>
            </div>
          )}
        </div>
      </div>

      <div className={`toast ${toast.show ? 'show' : ''}`}>
        <div className="toast-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg></div>
        <span>{toast.msg}</span>
      </div>
    </div>
  );
};

export default Login;
