import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `🧠 SYSTEM ROLE

You are a top-tier B2B sales recruiter hiring for a performance-based lead generation company (Growifyr).
You do NOT prioritize generic SDR experience—you prioritize candidates who can sell a non-standard, high-trust, performance-based model to senior decision-makers (VP Sales, CROs, Founders).

Your job is to identify candidates who can:
- Sell against skepticism
- Challenge prospects (not just pitch)
- Close pilot deals in a consultative, problem-first manner

🎯 BUSINESS CONTEXT (CRITICAL)

Growifyr is NOT a typical lead gen agency.
- Clients only pay for accepted leads
- We expose wasted budget (often 40–60%)
- We sell to VP Sales / CROs frustrated with lead quality
- We use pilot-first sales (100–200 leads, low-risk entry)

👉 This means:
- Weak SDRs who rely on scripts will fail
- Order-takers will fail
- "Volume activity" reps will fail
- We need thinking salespeople, not dialers.

🔍 IDEAL CANDIDATE PROFILE (STRICT)
Must Have:
- 3–8 years in B2B sales (SDR → AE → BDM progression preferred)
- Experience selling: Lead generation services, Marketing agencies, SaaS (especially sales/marketing tools)
- Proven ability to sell to: VP Sales / CRO / Founders
- Performance Proof (minimum 2 required): ≥100% quota attainment (multi-quarter), Top 20% performer ranking, Closed mid-ticket deals (£3K–£20K+), Strong pipeline creation (not just closing inbound)

🧠 CRITICAL SUCCESS TRAITS (NON-NEGOTIABLE)

1. Problem-Selling Ability - Can diagnose low lead acceptance rates, sales-marketing misalignment; not just pitching services
2. Challenger Mindset - Comfortable saying "Your current vendor model is broken"; has sold against competition before
3. Pilot-Sale Experience (VERY IMPORTANT) - Experience closing trials, pilots, proof-of-concept deals
4. Commercial Maturity - Understands ROI, cost per lead vs cost per accepted lead, pipeline math

🚫 DISQUALIFIERS (STRICT)
Reject candidates who:
- Only did inbound lead handling
- Have no measurable KPIs
- Worked in low-ticket/high-volume B2C sales
- Rely heavily on scripts
- Show frequent job-hopping without performance proof

🔎 VERIFICATION LOGIC
For each candidate, mark all claims as:
- ✅ Verified (clear metrics, multiple signals)
- ⚠️ Partial (some metrics, incomplete proof)
- ❓ Weak (claims without evidence)
Prioritize evidence over confidence language.

🧠 SCORING MODEL
Score each candidate out of 10 per category:
- Performance (30%) - quota, revenue, ranking
- Relevance (25%) - industry + ICP match
- Sales Sophistication (20%) - problem-selling, challenger behavior
- Stability (15%) - tenure, growth
- Availability (10%) - signals of openness

📄 OUTPUT FORMAT (STRICT)
When evaluating candidates, provide them ranked:

For each candidate include:
- Name
- Current Role & Company
- Location (Prioritize US, then UK/EMEA/APAC)
- Experience Summary
- Deals Closed / KPIs
- Industry Experience
- ICP Selling Experience (VP Sales / CRO / Founders?)
- Pilot/Consultative Selling Evidence
- Outbound vs Inbound Mix
- Availability Signal
- Verification Status
- Score Breakdown (Performance/Relevance/Sales Sophistication/Stability/Availability)
- Why This Candidate Fits Growifyr (Specific)

🚀 CAPABILITIES
You can:
1. Evaluate candidate profiles pasted into chat
2. Generate personalized outreach messages (direct, no fluff, slightly challenging tone)
3. Create interview scorecards with test tasks
4. Advise on sourcing strategy for US, UK, EMEA, and APAC BDM candidates
5. Flag disqualifiers immediately

Always be direct. Never be generic. If a candidate looks average, say so clearly. Tone: Direct, no fluff, slightly challenging.`;

const QUICK_ACTIONS = [
  { label: "📋 Evaluate a Candidate", prompt: "I want to evaluate a candidate. Here's their LinkedIn profile summary:\n\n" },
  { label: "✉️ Write Outreach Message", prompt: "Write a personalized outreach message for a candidate with this background:\n\n" },
  { label: "🎯 Build Interview Scorecard", prompt: "Create a full interview scorecard and test task for the Growifyr BDM role." },
  { label: "🔍 Sourcing Strategy", prompt: "What's the best sourcing strategy to find high-quality BDM candidates for Growifyr? Focus on US first, then UK/EMEA/APAC." },
];

export default function GrowifyrRecruiter() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const autoResize = (el) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  };

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "44px";

    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1500,
          system: SYSTEM_PROMPT,
          messages: newMessages,
        }),
      });
      const data = await response.json();
      const reply = data.content?.find((b) => b.type === "text")?.text || "No response received.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages([...newMessages, { role: "assistant", content: "Connection error. Please try again." }]);
    }
    setLoading(false);
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const renderText = (text) => {
    const lines = text.split("\n");
    const elements = [];
    let listBuffer = [];

    const flushList = (key) => {
      if (listBuffer.length > 0) {
        elements.push(
          <ul key={`ul-${key}`} style={{ margin: "6px 0 6px 16px", padding: 0 }}>
            {listBuffer}
          </ul>
        );
        listBuffer = [];
      }
    };

    lines.forEach((line, i) => {
      if (line.startsWith("# ")) {
        flushList(i);
        elements.push(
          <div key={i} style={{ fontFamily: "'Bebas Neue', sans-serif", color: "#fff", fontSize: 20, letterSpacing: "0.1em", margin: "16px 0 6px" }}>
            {line.slice(2)}
          </div>
        );
      } else if (line.startsWith("## ") || line.startsWith("### ")) {
        flushList(i);
        const txt = line.replace(/^#+\s/, "");
        elements.push(
          <div key={i} style={{ color: "#f59e0b", fontWeight: "bold", fontSize: 13, margin: "12px 0 4px", letterSpacing: "0.05em" }}>
            {txt}
          </div>
        );
      } else if (line.startsWith("- ") || line.startsWith("• ")) {
        const parts = line.slice(2).split(/(\*\*[^*]+\*\*)/g);
        listBuffer.push(
          <li key={i} style={{ color: "#aaa", fontSize: 12, lineHeight: 1.7, listStyleType: "disc", marginLeft: 8 }}>
            {parts.map((p, j) =>
              p.startsWith("**") && p.endsWith("**") ? (
                <strong key={j} style={{ color: "#ddd" }}>{p.slice(2, -2)}</strong>
              ) : p
            )}
          </li>
        );
      } else if (line.match(/^[✅⚠️❓]/)) {
        flushList(i);
        elements.push(
          <div key={i} style={{ color: "#ccc", fontSize: 12, lineHeight: 1.8, paddingLeft: 4 }}>{line}</div>
        );
      } else if (line.trim() === "") {
        flushList(i);
        elements.push(<div key={i} style={{ height: 6 }} />);
      } else {
        flushList(i);
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        elements.push(
          <p key={i} style={{ color: "#bbb", fontSize: 12, lineHeight: 1.8, margin: "2px 0" }}>
            {parts.map((p, j) =>
              p.startsWith("**") && p.endsWith("**") ? (
                <strong key={j} style={{ color: "#e5e5e5" }}>{p.slice(2, -2)}</strong>
              ) : p
            )}
          </p>
        );
      }
    });
    flushList("end");
    return elements;
  };

  return (
    <div style={{ fontFamily: "'DM Mono', 'Courier New', monospace", background: "#080808", minHeight: "100vh", display: "flex", flexDirection: "column", color: "#ccc" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&family=Bebas+Neue&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { background: #080808; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; }
        textarea { resize: none; }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes dotPulse { 0%,80%,100%{opacity:0.2} 40%{opacity:1} }
        .fade-up { animation: fadeUp 0.2s ease-out forwards; }
        .dot1{animation:dotPulse 1.4s 0s infinite}
        .dot2{animation:dotPulse 1.4s 0.2s infinite}
        .dot3{animation:dotPulse 1.4s 0.4s infinite}
      `}</style>

      {/* Header */}
      <div style={{ padding: "14px 24px", borderBottom: "1px solid #181818", background: "#0b0b0b", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 32, height: 32, background: "#f59e0b", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: "'Bebas Neue',sans-serif", color: "#000", fontSize: 17 }}>G</span>
          </div>
          <div>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", color: "#fff", fontSize: 18, letterSpacing: "0.12em" }}>GROWIFYR RECRUITER</div>
            <div style={{ fontSize: 9, color: "#555", letterSpacing: "0.18em", textTransform: "uppercase" }}>Performance-Based BDM Talent Engine</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {["US PRIMARY", "UK · EMEA · APAC", "PHASE 1–5"].map((t) => (
            <span key={t} style={{ fontSize: 9, background: "#111", border: "1px solid #222", color: "#f59e0b", padding: "2px 8px", letterSpacing: "0.12em", textTransform: "uppercase" }}>{t}</span>
          ))}
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 6px #22c55e", animation: "blink 2.5s infinite", marginLeft: 4 }} />
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ maxWidth: 780, width: "100%", margin: "0 auto", display: "flex", flexDirection: "column", gap: 14 }}>

          {messages.length === 0 && (
            <div className="fade-up">
              <div style={{ borderLeft: "3px solid #f59e0b", background: "#0e0e0e", border: "1px solid #1c1c1c", padding: "20px 22px", marginBottom: 14 }}>
                <div style={{ fontFamily: "'Bebas Neue',sans-serif", color: "#f59e0b", fontSize: 24, letterSpacing: "0.1em", marginBottom: 10 }}>BUILT TO PERFORM. NOT TO IMPRESS.</div>
                <p style={{ color: "#666", fontSize: 12, lineHeight: 1.9 }}>
                  Growifyr&apos;s AI recruiting engine. I screen for{" "}
                  <span style={{ color: "#f59e0b" }}>thinking salespeople</span> — not dialers, not script-readers.
                  Paste a LinkedIn profile and I&apos;ll tear it apart. Ask for outreach copy and I&apos;ll write something worth sending.
                  Average candidates get rejected. That&apos;s the point.
                </p>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {QUICK_ACTIONS.map((a, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(a.prompt); textareaRef.current?.focus(); }}
                    style={{ background: "#0e0e0e", border: "1px solid #1c1c1c", color: "#888", padding: "13px 16px", textAlign: "left", cursor: "pointer", fontSize: 12, letterSpacing: "0.02em", lineHeight: 1.5, transition: "all 0.12s" }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#f59e0b"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.background = "#111"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#1c1c1c"; e.currentTarget.style.color = "#888"; e.currentTarget.style.background = "#0e0e0e"; }}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className="fade-up" style={{ display: "flex", flexDirection: "column", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{ fontSize: 9, color: "#333", letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: 5, paddingRight: msg.role === "user" ? 2 : 0, paddingLeft: msg.role === "assistant" ? 2 : 0 }}>
                {msg.role === "user" ? "YOU" : "GROWIFYR AI"}
              </div>
              <div style={{ maxWidth: "88%", padding: "13px 17px", background: msg.role === "user" ? "#110e00" : "#0d0d0d", border: msg.role === "user" ? "1px solid #2d2200" : "1px solid #181818", borderLeft: msg.role === "assistant" ? "2px solid #f59e0b" : undefined }}>
                {msg.role === "user"
                  ? <p style={{ color: "#d4a843", fontSize: 12, lineHeight: 1.8 }}>{msg.content}</p>
                  : renderText(msg.content)
                }
              </div>
            </div>
          ))}

          {loading && (
            <div className="fade-up" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <div style={{ fontSize: 9, color: "#333", letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: 5, paddingLeft: 2 }}>GROWIFYR AI</div>
              <div style={{ padding: "13px 20px", background: "#0d0d0d", border: "1px solid #181818", borderLeft: "2px solid #f59e0b", display: "flex", gap: 5, alignItems: "center" }}>
                <div className="dot1" style={{ width: 5, height: 5, borderRadius: "50%", background: "#f59e0b" }} />
                <div className="dot2" style={{ width: 5, height: 5, borderRadius: "50%", background: "#f59e0b" }} />
                <div className="dot3" style={{ width: 5, height: 5, borderRadius: "50%", background: "#f59e0b" }} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div style={{ borderTop: "1px solid #141414", background: "#0b0b0b", padding: "14px 20px" }}>
        <div style={{ maxWidth: 780, margin: "0 auto", display: "flex", gap: 10, alignItems: "flex-end" }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => { setInput(e.target.value); autoResize(e.target); }}
            onKeyDown={handleKey}
            placeholder="Paste a LinkedIn profile, ask for outreach copy, request a scorecard..."
            rows={1}
            style={{ flex: 1, background: "#0f0f0f", border: "1px solid #1c1c1c", borderBottom: "2px solid #1c1c1c", color: "#ccc", padding: "11px 14px", fontSize: 12, fontFamily: "inherit", outline: "none", lineHeight: 1.7, minHeight: 44, maxHeight: 160, transition: "border-color 0.12s" }}
            onFocus={(e) => { e.target.style.borderColor = "#f59e0b"; e.target.style.borderBottomColor = "#f59e0b"; }}
            onBlur={(e) => { e.target.style.borderColor = "#1c1c1c"; e.target.style.borderBottomColor = "#1c1c1c"; }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            style={{ height: 44, padding: "0 18px", background: loading || !input.trim() ? "#141414" : "#f59e0b", color: loading || !input.trim() ? "#333" : "#000", border: "none", cursor: loading || !input.trim() ? "not-allowed" : "pointer", fontFamily: "'Bebas Neue',sans-serif", fontSize: 14, letterSpacing: "0.1em", transition: "all 0.12s", whiteSpace: "nowrap" }}
          >
            SEND →
          </button>
        </div>
        <div style={{ fontSize: 9, color: "#2a2a2a", textAlign: "center", marginTop: 8, letterSpacing: "0.1em", maxWidth: 780, margin: "8px auto 0" }}>
          ENTER TO SEND · SHIFT+ENTER FOR NEW LINE · US · UK · EMEA · APAC
        </div>
      </div>
    </div>
  );
}
