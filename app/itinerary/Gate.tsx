"use client";

import { FormEvent, useRef } from "react";

type Looks = "sheets" | "docs";

const THEME = {
  sheets: {
    product: "Sheets",
    accent: "#0f9d58",
    icon: "#0f9d58",
    docTitle: "Michael's Bachelor Party - Budget & Logistics 🍾",
  },
  docs: {
    product: "Docs",
    accent: "#1a73e8",
    icon: "#4285f4",
    docTitle: "Michael's Bachelor Party Policies",
  },
} as const;

type Theme = (typeof THEME)[Looks];

/**
 * A believable Google Sheets / Docs skin with blurred fake content behind a
 * prompt. The prompt is pure theatre - nothing typed or clicked is stored,
 * logged, or sent anywhere. Any submit/click just calls onUnlock() to start
 * the video.
 *
 *   sheets → a "this file is password-protected" gate (any password works)
 *   docs   → a "someone shared this with you, click Open" Drive-style prompt
 */
export default function Gate({ looks, onUnlock }: { looks: Looks; onUnlock: () => void }) {
  const t = THEME[looks];

  // Docs uses a distinct Google-Drive file-preview UX (dark top bar + "Open
  // with Google Docs"), not a modal.
  if (looks === "docs") return <DocsPreview theme={t} onUnlock={onUnlock} />;

  return (
    <div
      className="absolute inset-0 z-20 overflow-hidden bg-white"
      style={{ fontFamily: "'Roboto', Arial, sans-serif", color: "#202124" }}
    >
      {/* Blurred fake document behind the prompt */}
      <div
        aria-hidden
        className="absolute inset-0 select-none"
        style={{ filter: "blur(6px)", pointerEvents: "none", userSelect: "none" }}
      >
        <FakeSheets theme={t} />
      </div>

      {/* Scrim + prompt card */}
      <div
        className="absolute inset-0 flex items-center justify-center p-4"
        style={{ background: "rgba(255,255,255,0.55)" }}
      >
        <PasswordCard theme={t} onUnlock={onUnlock} />
      </div>

      {/* Google-ish footer to sell it */}
      <div
        style={{
          position: "absolute",
          bottom: 14,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "space-between",
          padding: "0 20px",
          fontSize: 12,
          color: "#5f6368",
        }}
      >
        <span>English (United States)</span>
        <span style={{ display: "flex", gap: 18 }}>
          <span>Help</span>
          <span>Privacy</span>
          <span>Terms</span>
        </span>
      </div>
    </div>
  );
}

/* ---- Docs: Google Drive file-preview chrome (no modal) ---- */
function DocsPreview({ theme, onUnlock }: { theme: Theme; onUnlock: () => void }) {
  const iconBtn: React.CSSProperties = {
    width: 40,
    height: 40,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: "#e8eaed",
  };
  return (
    <div
      className="absolute inset-0 z-20 overflow-hidden"
      style={{ background: "#f1f3f4", fontFamily: "'Roboto', Arial, sans-serif", color: "#202124" }}
    >
      {/* Blurred budget page sitting on the preview backdrop */}
      <div
        aria-hidden
        className="absolute inset-0 select-none"
        style={{
          top: 56,
          display: "flex",
          justifyContent: "center",
          overflow: "hidden",
          filter: "blur(5px)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        <BudgetPage theme={theme} />
      </div>

      {/* Dark Drive preview top bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 56,
          background: "#202124",
          color: "#e8eaed",
          display: "flex",
          alignItems: "center",
          padding: "0 8px",
        }}
      >
        <div onClick={onUnlock} style={iconBtn} aria-label="Back">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20z" />
          </svg>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
          <div style={{ width: 22, height: 22, borderRadius: 3, background: theme.icon, flexShrink: 0 }} />
          <span
            style={{
              fontSize: 16,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {theme.docTitle}
          </span>
        </div>

        {/* The signature "Open with Google Docs" control */}
        <div
          onClick={onUnlock}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "7px 14px",
            margin: "0 6px",
            borderRadius: 4,
            background: "rgba(255,255,255,0.12)",
            cursor: "pointer",
            fontSize: 14,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ width: 16, height: 16, borderRadius: 2, background: theme.icon, display: "inline-block" }} />
          Open with Google Docs
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </div>

        <div onClick={onUnlock} style={iconBtn} aria-label="Print">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 8H5a3 3 0 0 0-3 3v6h4v4h12v-4h4v-6a3 3 0 0 0-3-3zm-3 11H8v-5h8v5zm3-7a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm-1-9H6v4h12V3z" />
          </svg>
        </div>
        <div onClick={onUnlock} style={iconBtn} aria-label="Download">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
          </svg>
        </div>
        <div onClick={onUnlock} style={iconBtn} aria-label="More">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
          </svg>
        </div>
      </div>

      {/* Floating zoom / page pill */}
      <div
        onClick={onUnlock}
        style={{
          position: "absolute",
          bottom: 22,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: "#3c4043",
          color: "#e8eaed",
          borderRadius: 24,
          padding: "8px 16px",
          fontSize: 14,
          boxShadow: "0 1px 3px rgba(0,0,0,.4)",
          cursor: "pointer",
          userSelect: "none",
        }}
      >
        <span style={{ fontSize: 20, lineHeight: 1 }}>−</span>
        <span>100%</span>
        <span style={{ fontSize: 20, lineHeight: 1 }}>+</span>
        <span style={{ opacity: 0.4 }}>|</span>
        <span>1 / 1</span>
      </div>
    </div>
  );
}

function BudgetPage({ theme }: { theme: Theme }) {
  const paras = [
    "RULE 1: What happens on the trip stays on the trip. Nobody texts Michael's fiancee photos, locations, or that one thing we agreed never to mention. Phones face-down at dinner.",
    "RULE 2: Michael is not allowed to say no to anything on the printed schedule. He also does not get to see the schedule. The best man holds the only copy and it stays off the group chat.",
    "RULE 3: First one to mention work buys the next round. Second offense is the whole bar tab. Marcus is keeping the tally and his ruling is final.",
    "RULE 4: Settle up before the airport. Venmo Marcus by Sunday brunch, keep the note blank, and whatever the group decides on Saturday at 2pm never leaves this document.",
  ];
  return (
    <div
      style={{
        width: 612,
        maxWidth: "90vw",
        minHeight: 760,
        marginTop: 28,
        background: "#fff",
        boxShadow: "0 1px 4px rgba(0,0,0,.25)",
        padding: "80px 72px",
      }}
    >
      <h1 style={{ fontSize: 26, fontWeight: 400, marginBottom: 24 }}>{theme.docTitle}</h1>
      {paras.map((p, i) => (
        <p key={i} style={{ fontSize: 15, lineHeight: 1.9, marginBottom: 18, color: "#202124" }}>
          {p}
        </p>
      ))}
    </div>
  );
}

const CARD_STYLE: React.CSSProperties = {
  width: "100%",
  maxWidth: 420,
  background: "#fff",
  border: "1px solid #dadce0",
  borderRadius: 8,
  boxShadow: "0 1px 3px rgba(60,64,67,.3), 0 4px 8px 3px rgba(60,64,67,.15)",
};

/* ---- Sheets: password gate (any password works) ---- */
function PasswordCard({ theme, onUnlock }: { theme: Theme; onUnlock: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onUnlock(); // password value intentionally ignored and discarded
  };
  return (
    <form onSubmit={submit} style={{ ...CARD_STYLE, padding: "40px 40px 28px", textAlign: "center" }}>
      <GoogleWordmark />
      <div style={{ marginTop: 6, fontSize: 15, color: "#5f6368" }}>{theme.product}</div>

      <div style={{ fontSize: 22, fontWeight: 400, margin: "22px 0 6px" }}>
        This file is password-protected
      </div>
      <div style={{ fontSize: 14, color: "#5f6368", marginBottom: 2 }}>{theme.docTitle}</div>
      <div style={{ fontSize: 13, color: "#5f6368", marginBottom: 22 }}>
        Enter the password the host shared to view it.
      </div>

      <input
        ref={inputRef}
        type="password"
        autoFocus
        placeholder="Password"
        aria-label="Password"
        autoComplete="off"
        name="doc-passphrase"
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "13px 15px",
          fontSize: 16,
          border: "1px solid #dadce0",
          borderRadius: 4,
          outline: "none",
        }}
        onFocus={(e) => (e.currentTarget.style.border = `2px solid ${theme.accent}`)}
        onBlur={(e) => (e.currentTarget.style.border = "1px solid #dadce0")}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 26,
        }}
      >
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          style={{ fontSize: 14, fontWeight: 500, color: theme.accent, textDecoration: "none" }}
        >
          Forgot password?
        </a>
        <button type="submit" style={primaryBtn(theme.accent)}>
          Unlock
        </button>
      </div>
    </form>
  );
}


function primaryBtn(bg: string): React.CSSProperties {
  return {
    background: bg,
    color: "#fff",
    border: "none",
    borderRadius: 4,
    padding: "10px 24px",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
  };
}

function GoogleWordmark() {
  const colors = ["#4285F4", "#EA4335", "#FBBC05", "#4285F4", "#34A853", "#EA4335"];
  return (
    <div style={{ fontSize: 26, fontWeight: 500, letterSpacing: -1 }}>
      {"Google".split("").map((ch, i) => (
        <span key={i} style={{ color: colors[i] }}>
          {ch}
        </span>
      ))}
    </div>
  );
}

/* ---- Blurred fake Google Sheets ---- */
function FakeSheets({ theme }: { theme: Theme }) {
  const cols = ["", "A", "B", "C", "D", "E"];
  const rows = [
    ["Open bar deposit", "Marcus", "$1,200", "Venmo", "Paid"],
    ["Hotel block (6 rms)", "Dev", "$3,420", "Card", "Pending"],
    ["Steakhouse Sat", "Group", "$980", "Split", "-"],
    ["Boat charter", "Tyler", "$2,650", "Wire", "Paid"],
    ["Cigars + poker", "Best man", "$340", "Cash", "Paid"],
    ["Surprise (DO NOT TELL MICHAEL)", "Marcus", "$1,500", "???", "Secret"],
    ["Breakfast tacos", "Group", "$210", "Split", "-"],
    ["Golf + carts", "Dev", "$720", "Card", "Pending"],
  ];
  return (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ background: "#fff", padding: "8px 14px", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 28, height: 28, borderRadius: 4, background: theme.icon }} />
        <div>
          <div style={{ fontSize: 17 }}>{theme.docTitle}</div>
          <div style={{ fontSize: 12, color: "#5f6368", display: "flex", gap: 14, marginTop: 2 }}>
            {["File", "Edit", "View", "Insert", "Format", "Data", "Tools", "Help"].map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </div>
      </div>
      <div style={{ height: 40, background: "#f1f3f4", borderTop: "1px solid #e0e0e0", borderBottom: "1px solid #e0e0e0" }} />
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, tableLayout: "fixed" }}>
        <tbody>
          <tr>
            {cols.map((c, i) => (
              <td
                key={i}
                style={{
                  border: "1px solid #e0e0e0",
                  background: "#f8f9fa",
                  textAlign: "center",
                  color: "#5f6368",
                  padding: "4px 0",
                  width: i === 0 ? 40 : undefined,
                }}
              >
                {c}
              </td>
            ))}
          </tr>
          {rows.map((r, ri) => (
            <tr key={ri}>
              <td style={{ border: "1px solid #e0e0e0", background: "#f8f9fa", textAlign: "center", color: "#5f6368" }}>
                {ri + 1}
              </td>
              {r.map((cell, ci) => (
                <td key={ci} style={{ border: "1px solid #e0e0e0", padding: "6px 10px" }}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

