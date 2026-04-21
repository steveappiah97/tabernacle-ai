import { useState, useEffect, useRef } from "react";

/*
  ╔═══════════════════════════════════════════════════════════════╗
  ║  TABERNACLE AI — v2.0                                         ║
  ║  Flagship: Rev. Steve Mensah                                  ║
  ║  Powered by Appiah Codes                                      ║
  ╠═══════════════════════════════════════════════════════════════╣
  ║  Two modes:                                                   ║
  ║  • DEMO_MODE = true  → works anywhere (simulated responses)   ║
  ║  • DEMO_MODE = false → calls your Hostinger backend           ║
  ║                                                               ║
  ║  For Claude.ai previewing — keep DEMO_MODE = true             ║
  ║  When deployed to your domain — flip to false + set API_URL   ║
  ╚═══════════════════════════════════════════════════════════════╝
*/

const DEMO_MODE = true;
const API_URL = "https://api.yourdomain.com";

const PASTOR = {
  slug: "steve_mensah",
  name: "Rev. Steve Mensah",
  title: "General Overseer, Charismatic Evangelistic Ministry",
  shortName: "Rev. Steve",
  initials: "SM",
  welcomeMessage:
    "The Lord bless you, my friend. I am Rev. Steve Mensah. What has the Lord placed on your heart today? Share with me — I'm here to walk through the Scriptures with you.",
  suggestedQuestions: [
    "What does Scripture teach about discovering my purpose?",
    "How do I grow in a deeper life of prayer?",
    "Pastor, how do I reclaim my spiritual inheritance?",
    "What are the seven things the anointing will do for a believer?",
  ],
};

const DEMO_RESPONSES = {
  purpose: "My friend, purpose is not something you invent — it is something you discover. The Scripture says in Jeremiah 29:11, 'For I know the thoughts I think toward you... thoughts of peace, and not of evil, to give you an expected end.' Before you were formed in your mother's womb, God already had an agenda for your life. Your first step is not to search outside — it is to come close to the One who made you. Spend time in His presence, in His Word, and in prayer. He will begin to whisper to your spirit what you were born for. And remember — your purpose is always connected to serving others, never to glorifying yourself.",

  prayer: "Prayer, my friend, is the breath of the believer. If you stop breathing, you die — and if a Christian stops praying, something spiritual dies inside. Begin simply. Start with fifteen minutes a day — not reciting long prayers, but talking to your Father as a child talks to a parent. Use the Lord's Prayer in Matthew 6 as your pattern: worship first, then His kingdom, then your daily bread, then forgiveness, then deliverance. As you grow, increase the time. And always, always pray with the Bible open — let Scripture shape the words coming out of your mouth.",

  inheritance: "Ah, this is a subject very close to my heart — I even wrote a book on it, 'Reclaiming Your Inheritance.' Many believers live below the promises of God because they do not know what belongs to them in Christ. Ephesians 1:3 tells us that God has blessed us with ALL spiritual blessings in heavenly places. That means healing, provision, peace, wisdom, favour — it is all yours in Christ. But you must learn to stand on the Word, resist the enemy, and walk in what belongs to you. The devil is a thief — and when you know what you have, you can recover what has been stolen.",

  anointing: "The anointing of the Holy Spirit is not ornamental — it is functional. In my teaching, I share seven things the anointing will do for a believer: First, it removes burdens. Second, it destroys yokes. Third, it qualifies you for God's service. Fourth, it empowers you to do what you could not do naturally. Fifth, it attracts divine opportunities. Sixth, it produces excellence and favour. And seventh, it preserves and protects you. But here is the key, my friend — the anointing comes with a price. It flows through vessels that have spent time in the Presence of God. Seek Him, and the oil will come.",

  default: "My friend, that is a good question. In my years of ministry, I have learned that the Word of God is always the answer — not my opinion, but what the Scripture teaches. Let us look at this through the lens of the Word. Tell me a little more about what you're walking through, and let us see what God would say to you through His Word.",
};

const pickDemoResponse = (text) => {
  const t = text.toLowerCase();
  if (/\b(purpose|destiny|called|calling|life)\b/.test(t)) return DEMO_RESPONSES.purpose;
  if (/\b(pray|prayer|devotion)\b/.test(t)) return DEMO_RESPONSES.prayer;
  if (/\b(inherit|blessing|promise|recover|reclaim)\b/.test(t)) return DEMO_RESPONSES.inheritance;
  if (/\b(anoint|holy spirit|power|yoke|burden)\b/.test(t)) return DEMO_RESPONSES.anointing;
  return DEMO_RESPONSES.default;
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
.app{font-family:'Plus Jakarta Sans',sans-serif;background:#0c0b09;color:#ede8df;height:100vh;display:flex;flex-direction:column;overflow:hidden;}

.demo-badge{position:fixed;top:10px;right:10px;z-index:200;background:rgba(196,144,58,0.15);border:1px solid rgba(196,144,58,0.3);border-radius:6px;padding:5px 10px;font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:#c4903a;font-weight:500;}

.auth-wrap{flex:1;display:flex;align-items:center;justify-content:center;padding:24px;overflow-y:auto;background:radial-gradient(ellipse 80% 60% at 50% 20%,rgba(196,144,58,0.12) 0%,transparent 65%),#0c0b09;}
.auth-card{width:100%;max-width:400px;}
.brand{text-align:center;margin-bottom:32px;}
.brand-icon{font-family:'Cormorant Garamond',serif;font-size:42px;font-weight:500;color:#c4903a;line-height:1;}
.brand-name{font-family:'Cormorant Garamond',serif;font-size:32px;font-weight:400;color:#ede8df;margin-top:6px;letter-spacing:1px;}
.brand-tag{font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#6a6460;margin-top:10px;}
.auth-title{font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:400;color:#ede8df;margin-bottom:6px;text-align:center;}
.auth-sub{font-size:12px;color:#6a6460;text-align:center;margin-bottom:28px;font-weight:300;}

.fg{display:flex;flex-direction:column;gap:6px;margin-bottom:14px;}
.label{font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#6a6460;}
.input{background:#131210;border:1px solid rgba(255,255,255,0.07);border-radius:8px;color:#ede8df;font-family:inherit;font-size:13px;font-weight:300;padding:11px 14px;outline:none;transition:border-color 0.2s;width:100%;}
.input:focus{border-color:rgba(196,144,58,0.35);}
.input::placeholder{color:#3a3834;}

.btn-primary{background:linear-gradient(135deg,#c4903a,#e8c46a);border:none;border-radius:8px;color:#0c0b09;font-family:inherit;font-size:12px;font-weight:600;letter-spacing:2px;padding:13px;text-transform:uppercase;cursor:pointer;transition:opacity 0.2s,transform 0.1s;width:100%;margin-top:8px;}
.btn-primary:hover{opacity:0.88;transform:translateY(-1px);}
.btn-primary:disabled{opacity:0.3;cursor:not-allowed;transform:none;}

.auth-switch{text-align:center;margin-top:20px;font-size:12px;color:#6a6460;font-weight:300;}
.auth-switch button{background:none;border:none;color:#c4903a;cursor:pointer;font-family:inherit;font-size:12px;font-weight:500;}
.auth-switch button:hover{text-decoration:underline;}

.main{flex:1;display:flex;height:100vh;overflow:hidden;}
.sidebar{width:260px;background:#0a0908;border-right:1px solid rgba(255,255,255,0.05);display:flex;flex-direction:column;flex-shrink:0;}
.sb-head{padding:14px;border-bottom:1px solid rgba(255,255,255,0.05);}
.sb-brand{font-family:'Cormorant Garamond',serif;font-size:20px;color:#c4903a;font-weight:500;letter-spacing:1px;}
.sb-subtitle{font-size:10px;color:#4a4640;letter-spacing:1.5px;text-transform:uppercase;margin-top:2px;}

.sb-new-btn{margin:12px;padding:10px 12px;background:transparent;border:1px solid rgba(196,144,58,0.3);color:#c4903a;font-family:inherit;font-size:12px;font-weight:500;cursor:pointer;border-radius:8px;transition:all 0.2s;display:flex;align-items:center;gap:8px;}
.sb-new-btn:hover{background:rgba(196,144,58,0.08);}

.sb-convs{flex:1;overflow-y:auto;padding:6px 10px;}
.sb-convs::-webkit-scrollbar{width:2px;}
.sb-convs::-webkit-scrollbar-thumb{background:#2a2826;}

.sb-section{font-size:9px;color:#4a4640;letter-spacing:2px;text-transform:uppercase;padding:12px 8px 6px;}
.sb-conv{padding:9px 10px;border-radius:6px;cursor:pointer;font-size:12px;color:#9a938a;font-weight:300;margin-bottom:2px;transition:all 0.15s;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.sb-conv:hover{background:rgba(255,255,255,0.03);color:#ede8df;}
.sb-conv.active{background:rgba(196,144,58,0.08);color:#ede8df;}

.sb-foot{padding:12px;border-top:1px solid rgba(255,255,255,0.05);}
.sb-user{display:flex;align-items:center;gap:10px;padding:8px;border-radius:8px;cursor:pointer;transition:background 0.2s;}
.sb-user:hover{background:rgba(255,255,255,0.03);}
.sb-avatar{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#c4903a,#7a5012);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:#0c0b09;flex-shrink:0;}
.sb-user-info{flex:1;min-width:0;}
.sb-user-name{font-size:12px;color:#ede8df;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.sb-user-plan{font-size:10px;color:#6a6460;margin-top:1px;}
.sb-logout{background:none;border:none;color:#6a6460;cursor:pointer;font-size:16px;padding:4px;}
.sb-logout:hover{color:#c4903a;}

.chat-col{flex:1;display:flex;flex-direction:column;height:100vh;overflow:hidden;min-width:0;}
.chat-head{padding:16px 20px;display:flex;align-items:center;gap:14px;border-bottom:1px solid rgba(255,255,255,0.05);background:#0f0e0c;flex-shrink:0;}
.pavatar{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#c4903a,#7a5012);display:flex;align-items:center;justify-content:center;font-family:'Cormorant Garamond',serif;font-size:14px;font-weight:600;color:#0c0b09;flex-shrink:0;}
.pname{font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:400;color:#ede8df;line-height:1;}
.ptitle{font-size:10px;color:#6a6460;margin-top:3px;font-weight:300;}
.disclosure{margin-left:auto;font-size:9px;color:#4a4640;letter-spacing:1.5px;text-transform:uppercase;}

.msgs{flex:1;overflow-y:auto;padding:24px 18px;display:flex;flex-direction:column;gap:16px;}
.msgs::-webkit-scrollbar{width:2px;}
.msgs::-webkit-scrollbar-thumb{background:#2a2826;}

.welcome{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 20px;text-align:center;}
.welcome-avatar{width:70px;height:70px;border-radius:50%;background:linear-gradient(135deg,#c4903a,#7a5012);display:flex;align-items:center;justify-content:center;font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:600;color:#0c0b09;margin-bottom:18px;}
.welcome-name{font-family:'Cormorant Garamond',serif;font-size:30px;font-weight:300;color:#ede8df;margin-bottom:4px;}
.welcome-role{font-size:11px;color:#6a6460;font-weight:300;letter-spacing:1px;}
.divider{width:40px;height:1px;margin:16px auto;background:linear-gradient(90deg,transparent,#c4903a,transparent);}
.welcome-msg{font-family:'Cormorant Garamond',serif;font-size:17px;font-style:italic;color:#c8c3bb;max-width:460px;margin-bottom:24px;line-height:1.6;font-weight:300;}

.suggestions{display:flex;flex-direction:column;gap:8px;width:100%;max-width:480px;}
.suggest-btn{background:#131210;border:1px solid rgba(255,255,255,0.05);border-radius:8px;padding:11px 14px;font-size:12px;color:#c8c3bb;font-family:inherit;font-weight:300;cursor:pointer;transition:all 0.2s;text-align:left;}
.suggest-btn:hover{border-color:rgba(196,144,58,0.25);background:#161411;color:#ede8df;}

.mrow{display:flex;gap:10px;animation:fadeUp 0.25s ease;}
.mrow.user{flex-direction:row-reverse;}
@keyframes fadeUp{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:translateY(0);}}

.mavatar{width:28px;height:28px;border-radius:50%;flex-shrink:0;background:linear-gradient(135deg,#c4903a,#7a5012);display:flex;align-items:center;justify-content:center;font-family:'Cormorant Garamond',serif;font-size:11px;font-weight:600;color:#0c0b09;}
.bubble{max-width:72%;padding:11px 14px;font-size:13px;line-height:1.75;font-weight:300;white-space:pre-wrap;}
.bubble.assistant{background:#161411;border:1px solid rgba(196,144,58,0.12);color:#ede8df;border-radius:3px 12px 12px 12px;}
.bubble.user{background:#1c1a17;border:1px solid rgba(255,255,255,0.05);color:#c8c3bb;border-radius:12px 3px 12px 12px;text-align:right;}

.typing{display:flex;align-items:center;gap:4px;padding:11px 14px;background:#161411;border:1px solid rgba(196,144,58,0.12);border-radius:3px 12px 12px 12px;width:fit-content;}
.dot{width:5px;height:5px;border-radius:50%;background:#c4903a;animation:bounce 1.2s infinite;}
.dot:nth-child(2){animation-delay:0.2s;}
.dot:nth-child(3){animation-delay:0.4s;}
@keyframes bounce{0%,100%{opacity:0.25;transform:translateY(0);}50%{opacity:1;transform:translateY(-3px);}}

.err{text-align:center;font-size:11px;color:#c0604a;padding:8px;}

.input-area{padding:14px 18px;border-top:1px solid rgba(255,255,255,0.05);display:flex;gap:10px;align-items:flex-end;background:#0f0e0c;flex-shrink:0;}
.input-box{flex:1;background:#161411;border:1px solid rgba(255,255,255,0.07);border-radius:10px;color:#ede8df;font-family:inherit;font-size:13px;font-weight:300;padding:11px 14px;outline:none;resize:none;min-height:42px;max-height:110px;line-height:1.6;transition:border-color 0.2s;}
.input-box::placeholder{color:#3a3834;}
.input-box:focus{border-color:rgba(196,144,58,0.28);}
.send{background:linear-gradient(135deg,#c4903a,#e8c46a);border:none;border-radius:10px;color:#0c0b09;cursor:pointer;font-size:16px;width:42px;height:42px;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:opacity 0.2s,transform 0.1s;}
.send:hover{opacity:0.88;transform:scale(1.04);}
.send:disabled{opacity:0.25;cursor:not-allowed;transform:none;}

.footer-brand{text-align:center;font-size:9px;color:#3a3834;padding:8px;letter-spacing:1.5px;text-transform:uppercase;background:#0a0908;border-top:1px solid rgba(255,255,255,0.03);flex-shrink:0;}
.footer-brand span{color:#c4903a;}

.paywall{position:fixed;inset:0;background:rgba(12,11,9,0.92);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;z-index:100;}
.paywall-card{background:#131210;border:1px solid rgba(196,144,58,0.2);border-radius:12px;padding:28px;max-width:380px;width:100%;text-align:center;}
.paywall-icon{font-family:'Cormorant Garamond',serif;font-size:32px;color:#c4903a;margin-bottom:8px;}
.paywall-title{font-family:'Cormorant Garamond',serif;font-size:24px;color:#ede8df;margin-bottom:8px;font-weight:400;}
.paywall-sub{font-size:12px;color:#9a938a;margin-bottom:20px;font-weight:300;line-height:1.6;}
.paywall-price{font-size:28px;color:#c4903a;font-weight:500;font-family:'Cormorant Garamond',serif;margin-bottom:4px;}
.paywall-period{font-size:11px;color:#6a6460;margin-bottom:20px;letter-spacing:1px;text-transform:uppercase;}
.paywall-feats{text-align:left;font-size:12px;color:#c8c3bb;line-height:2;margin-bottom:20px;font-weight:300;}
.paywall-feats span{color:#c4903a;}
`;

const db = {
  getUser: () => { try { const u = localStorage.getItem("tab_user"); return u ? JSON.parse(u) : null; } catch { return null; } },
  setUser: (u) => { try { localStorage.setItem("tab_user", JSON.stringify(u)); } catch {} },
  clearUser: () => { try { localStorage.removeItem("tab_user"); } catch {} },
  getConvs: (uid) => { try { const d = localStorage.getItem(`tab_convs_${uid}`); return d ? JSON.parse(d) : []; } catch { return []; } },
  saveConvs: (uid, c) => { try { localStorage.setItem(`tab_convs_${uid}`, JSON.stringify(c)); } catch {} },
};

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export default function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState("");

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPaywall, setShowPaywall] = useState(false);

  const msgsRef = useRef(null);

  useEffect(() => {
    const u = db.getUser();
    if (u) setUser(u);
  }, []);

  useEffect(() => {
    if (user) {
      const c = db.getConvs(user.id);
      setConversations(c);
      if (c.length && !activeConvId) setActiveConvId(c[0].id);
    }
  }, [user]);

  useEffect(() => {
    if (user) db.saveConvs(user.id, conversations);
  }, [conversations, user]);

  useEffect(() => {
    if (msgsRef.current) msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
  }, [conversations, activeConvId, loading]);

  const handleAuth = () => {
    setAuthError("");
    if (!email.trim() || !password.trim()) { setAuthError("Please fill in all fields."); return; }
    if (authMode === "signup" && !authName.trim()) { setAuthError("Please enter your name."); return; }
    const newUser = {
      id: uid(), email: email.trim(),
      name: authMode === "signup" ? authName.trim() : email.split("@")[0],
      plan: "trial", trialMessagesUsed: 0, createdAt: Date.now(),
    };
    db.setUser(newUser);
    setUser(newUser);
    setEmail(""); setPassword(""); setAuthName("");
  };

  const handleLogout = () => {
    db.clearUser();
    setUser(null);
    setConversations([]);
    setActiveConvId(null);
  };

  const newConversation = () => {
    const c = { id: uid(), title: "New conversation", messages: [], createdAt: Date.now(), updatedAt: Date.now() };
    setConversations(prev => [c, ...prev]);
    setActiveConvId(c.id);
    setInput("");
    setError("");
  };

  const activeConv = conversations.find(c => c.id === activeConvId);

  const sendMessage = async (textOverride) => {
    const text = (textOverride || input).trim();
    if (!text || loading || !user) return;

    if (user.plan === "trial" && user.trialMessagesUsed >= 10) {
      setShowPaywall(true);
      return;
    }

    let convId = activeConvId;
    if (!convId) {
      const c = { id: uid(), title: text.slice(0, 40) + (text.length > 40 ? "…" : ""), messages: [], createdAt: Date.now(), updatedAt: Date.now() };
      setConversations(prev => [c, ...prev]);
      setActiveConvId(c.id);
      convId = c.id;
    }

    const userMsg = { role: "user", content: text, ts: Date.now() };

    setConversations(prev => prev.map(c => {
      if (c.id !== convId) return c;
      const needsTitle = c.messages.length === 0;
      return {
        ...c,
        title: needsTitle ? text.slice(0, 40) + (text.length > 40 ? "…" : "") : c.title,
        messages: [...c.messages, userMsg],
        updatedAt: Date.now(),
      };
    }));

    setInput("");
    setLoading(true);
    setError("");

    try {
      let replyText;

      if (DEMO_MODE) {
        await new Promise(r => setTimeout(r, 900 + Math.random() * 900));
        replyText = pickDemoResponse(text);
      } else {
        const currentConv = conversations.find(c => c.id === convId);
        const res = await fetch(`${API_URL}/api/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.id}`,
          },
          body: JSON.stringify({
            pastorSlug: PASTOR.slug,
            conversationId: convId,
            message: text,
            history: currentConv?.messages || [],
          }),
        });
        if (!res.ok) {
          if (res.status === 402) { setShowPaywall(true); setLoading(false); return; }
          throw new Error(`Server returned ${res.status}`);
        }
        const data = await res.json();
        replyText = data.message?.content || "Forgive me, I couldn't respond. Please try again.";
      }

      const asstMsg = { role: "assistant", content: replyText, ts: Date.now() };

      setConversations(prev => prev.map(c =>
        c.id === convId ? { ...c, messages: [...c.messages, asstMsg], updatedAt: Date.now() } : c
      ));

      if (user.plan === "trial") {
        const updated = { ...user, trialMessagesUsed: user.trialMessagesUsed + 1 };
        db.setUser(updated);
        setUser(updated);
      }
    } catch (err) {
      console.error(err);
      setError(DEMO_MODE
        ? "Something went wrong. Please try again."
        : "Cannot reach the server. Make sure your backend is running at " + API_URL
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  if (!user) {
    return (
      <>
        <style>{CSS}</style>
        <div className="app">
          {DEMO_MODE && <div className="demo-badge">✦ Demo Mode</div>}
          <div className="auth-wrap">
            <div className="auth-card">
              <div className="brand">
                <div className="brand-icon">†</div>
                <div className="brand-name">Tabernacle AI</div>
                <div className="brand-tag">Where Ministry Voices Dwell</div>
              </div>

              <h1 className="auth-title">{authMode === "login" ? "Welcome back" : "Create your account"}</h1>
              <p className="auth-sub">
                {authMode === "login"
                  ? "Continue your conversation with Rev. Steve Mensah."
                  : "Begin your journey. First 10 messages free."}
              </p>

              {authMode === "signup" && (
                <div className="fg">
                  <label className="label">Full Name</label>
                  <input className="input" placeholder="Kwame Mensah" value={authName} onChange={(e) => setAuthName(e.target.value)} />
                </div>
              )}
              <div className="fg">
                <label className="label">Email</label>
                <input className="input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="fg">
                <label className="label">Password</label>
                <input className="input" type="password" placeholder="••••••••" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAuth()} />
              </div>

              {authError && <div style={{ fontSize: "11px", color: "#c0604a", textAlign: "center", marginTop: "10px" }}>{authError}</div>}

              <button className="btn-primary" onClick={handleAuth}>
                {authMode === "login" ? "Sign in" : "Create account"}
              </button>

              <div className="auth-switch">
                {authMode === "login" ? "New here?" : "Already have an account?"}{" "}
                <button onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}>
                  {authMode === "login" ? "Create account" : "Sign in"}
                </button>
              </div>
            </div>
          </div>
          <div className="footer-brand">Tabernacle AI  •  Powered by <span>Appiah Codes</span></div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        {DEMO_MODE && <div className="demo-badge">✦ Demo Mode</div>}
        <div className="main">
          <aside className="sidebar">
            <div className="sb-head">
              <div className="sb-brand">Tabernacle AI</div>
              <div className="sb-subtitle">Rev. Steve Mensah</div>
            </div>

            <button className="sb-new-btn" onClick={newConversation}>
              <span>✎</span> New conversation
            </button>

            <div className="sb-convs">
              <div className="sb-section">Your conversations</div>
              {conversations.length === 0 ? (
                <div style={{ padding: "8px", fontSize: "11px", color: "#4a4640", fontStyle: "italic" }}>
                  No conversations yet
                </div>
              ) : (
                conversations.map((c) => (
                  <div key={c.id} className={`sb-conv ${c.id === activeConvId ? "active" : ""}`} onClick={() => setActiveConvId(c.id)}>
                    {c.title}
                  </div>
                ))
              )}
            </div>

            <div className="sb-foot">
              <div className="sb-user">
                <div className="sb-avatar">{user.name[0]?.toUpperCase() || "U"}</div>
                <div className="sb-user-info">
                  <div className="sb-user-name">{user.name}</div>
                  <div className="sb-user-plan">
                    {user.plan === "trial"
                      ? `Trial — ${Math.max(0, 10 - user.trialMessagesUsed)} msgs left`
                      : "Premium"}
                  </div>
                </div>
                <button className="sb-logout" onClick={handleLogout} title="Log out">↩</button>
              </div>
            </div>
          </aside>

          <div className="chat-col">
            <div className="chat-head">
              <div className="pavatar">{PASTOR.initials}</div>
              <div>
                <div className="pname">{PASTOR.name}</div>
                <div className="ptitle">{PASTOR.title}</div>
              </div>
              <div className="disclosure">AI Digital Twin</div>
            </div>

            <div className="msgs" ref={msgsRef}>
              {!activeConv || activeConv.messages.length === 0 ? (
                <div className="welcome">
                  <div className="welcome-avatar">{PASTOR.initials}</div>
                  <div className="welcome-name">{PASTOR.name}</div>
                  <div className="welcome-role">{PASTOR.title}</div>
                  <div className="divider" />
                  <div className="welcome-msg">"{PASTOR.welcomeMessage}"</div>
                  <div className="suggestions">
                    {PASTOR.suggestedQuestions.map((q, i) => (
                      <button key={i} className="suggest-btn" onClick={() => sendMessage(q)}>
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {activeConv.messages.map((msg, i) => (
                    <div key={i} className={`mrow ${msg.role}`}>
                      {msg.role === "assistant" && <div className="mavatar">{PASTOR.initials}</div>}
                      <div className={`bubble ${msg.role}`}>{msg.content}</div>
                    </div>
                  ))}
                  {loading && (
                    <div className="mrow assistant">
                      <div className="mavatar">{PASTOR.initials}</div>
                      <div className="typing">
                        <div className="dot" /><div className="dot" /><div className="dot" />
                      </div>
                    </div>
                  )}
                  {error && <div className="err">{error}</div>}
                </>
              )}
            </div>

            <div className="input-area">
              <textarea className="input-box" placeholder={`Ask ${PASTOR.shortName} anything...`}
                value={input} onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey} rows={1} />
              <button className="send" disabled={!input.trim() || loading} onClick={() => sendMessage()}>↑</button>
            </div>

            <div className="footer-brand">Tabernacle AI  •  Powered by <span>Appiah Codes</span></div>
          </div>
        </div>

        {showPaywall && (
          <div className="paywall">
            <div className="paywall-card">
              <div className="paywall-icon">†</div>
              <div className="paywall-title">Continue the conversation</div>
              <div className="paywall-sub">
                You've experienced your 10 free messages with Rev. Steve Mensah.
                Upgrade to continue growing.
              </div>
              <div className="paywall-price">₵49</div>
              <div className="paywall-period">per month</div>
              <div className="paywall-feats">
                <div><span>✓</span> Unlimited conversations</div>
                <div><span>✓</span> Full chat history</div>
                <div><span>✓</span> Priority responses</div>
                <div><span>✓</span> New teachings monthly</div>
              </div>
              <button className="btn-primary" onClick={() => {
                const updated = { ...user, plan: "premium" };
                db.setUser(updated);
                setUser(updated);
                setShowPaywall(false);
              }}>
                Upgrade Now
              </button>
              <button onClick={() => setShowPaywall(false)}
                style={{ background: "none", border: "none", color: "#6a6460",
                  fontSize: "11px", marginTop: "14px", cursor: "pointer",
                  fontFamily: "inherit", letterSpacing: "1px", textTransform: "uppercase" }}>
                Maybe later
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
