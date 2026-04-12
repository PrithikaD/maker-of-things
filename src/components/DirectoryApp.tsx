"use client";

import { useState, useEffect, useRef } from "react";
import type { IndustryWithStartups } from "../types/industry";
import type { Startup } from "../types/startup";

// ─── Media URL helpers ────────────────────────────────────────────────────

function youtubeEmbed(url: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:[?&]v=|youtu\.be\/)([^&\s]+)/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

function spotifyEmbed(url: string): string | null {
  if (!url) return null;
  const m = url.match(/open\.spotify\.com\/(episode|show|track|album|playlist)\/([^?]+)/);
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : null;
}

// ─── Styles ───────────────────────────────────────────────────────────────

const fonts = `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600;700&display=swap');
`;

const proseStyle: React.CSSProperties = {
  fontFamily: "'DM Sans', sans-serif",
  fontSize: 14,
  lineHeight: 1.75,
  color: "#444",
  margin: 0,
};

// ─── Shared components ────────────────────────────────────────────────────

function Grain() {
  return (
    <div style={{
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
      pointerEvents: "none", zIndex: 9999, opacity: 0.03,
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
    }} />
  );
}

function NavBar({ currentPage, onNavigate, industry }: {
  currentPage: string;
  onNavigate: (page: string) => void;
  industry: IndustryWithStartups | null;
}) {
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "16px 32px",
      background: "rgba(252,250,245,0.85)",
      backdropFilter: "blur(12px)",
      borderBottom: "1px solid rgba(0,0,0,0.06)",
      fontFamily: "'JetBrains Mono', monospace",
    }}>
      <div onClick={() => onNavigate("home")} style={{
        fontSize: 14, fontWeight: 600, letterSpacing: "0.08em",
        cursor: "pointer", textTransform: "uppercase",
      }}>MoT</div>
      {currentPage !== "home" && industry && (
        <div style={{ fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: "#888" }}>
          {industry.name}
        </div>
      )}
      <div style={{ fontSize: 11, color: "#aaa", letterSpacing: "0.05em" }}>makerofthings.xyz</div>
    </nav>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 10, fontWeight: 600, letterSpacing: "0.15em",
        textTransform: "uppercase", color: "#888", marginBottom: 10,
      }}>{title}</div>
      {children}
    </div>
  );
}

function SideItem({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 10, fontWeight: 600, letterSpacing: "0.15em",
        textTransform: "uppercase", color: "#888", marginBottom: 4,
      }}>{label}</div>
      <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "#222" }}>{value}</div>
    </div>
  );
}

function QuickStat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ textAlign: "right" }}>
      <div style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 9, fontWeight: 600, letterSpacing: "0.12em",
        textTransform: "uppercase", color: "#aaa", marginBottom: 2,
      }}>{label}</div>
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 500, color: "#222" }}>{value}</div>
    </div>
  );
}

function MediaTab({ icon, label, active, color, onClick }: {
  icon: string; label: string; active: boolean; color: string; onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11, letterSpacing: "0.06em",
        padding: "7px 16px", border: "none", cursor: "pointer",
        display: "flex", alignItems: "center", gap: 6,
        background: active ? "rgba(0,0,0,0.06)" : "transparent",
        color: active ? "#111" : (hovered ? "#555" : "#999"),
        transition: "all 0.2s ease",
        borderBottom: active ? `2px solid ${color}` : "2px solid transparent",
      }}
    >
      <span style={{ fontSize: 12, color: active ? color : "inherit" }}>{icon}</span>
      {label}
    </button>
  );
}

// ─── Home page ────────────────────────────────────────────────────────────

function HomePage({ industries, onSelectIndustry }: {
  industries: IndustryWithStartups[];
  onSelectIndustry: (industry: IndustryWithStartups) => void;
}) {
  const [lifted, setLifted] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setLifted(true), 600);
    return () => clearTimeout(t);
  }, []);

  const maxStartups = industries.length > 0
    ? Math.max(...industries.map((i) => i.startups.length))
    : 1;

  return (
    <div style={{
      minHeight: "100vh", background: "#FCFAF5",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
        background: "#FCFAF5", zIndex: lifted ? 0 : 50,
        opacity: lifted ? 0 : 1,
        transform: lifted ? "translateY(-100%)" : "translateY(0)",
        transition: "all 1.2s cubic-bezier(0.76, 0, 0.24, 1)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 72, color: "#111" }}>MoT</div>
      </div>

      <div style={{
        opacity: lifted ? 1 : 0,
        transform: lifted ? "translateY(0)" : "translateY(40px)",
        transition: "all 1s cubic-bezier(0.16, 1, 0.3, 1) 0.4s",
        textAlign: "center", padding: "120px 32px 40px",
      }}>
        <h1 style={{
          fontFamily: "'Instrument Serif', serif",
          fontSize: 56, fontWeight: 400, margin: 0, lineHeight: 1.1, color: "#111",
        }}>Maker of Things</h1>
        <p style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 12, color: "#888", marginTop: 16,
          letterSpacing: "0.1em", textTransform: "uppercase",
        }}>A curated directory of frontier startups</p>
      </div>

      <div style={{
        display: "flex", alignItems: "flex-end", gap: 0,
        padding: "0 32px 80px",
        opacity: lifted ? 1 : 0,
        transform: lifted ? "translateY(0)" : "translateY(60px)",
        transition: "all 1s cubic-bezier(0.16, 1, 0.3, 1) 0.7s",
      }}>
        {industries.map((ind, idx) => {
          const minW = 54, maxW = 120;
          const width = minW + (ind.startups.length / maxStartups) * (maxW - minW);
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={ind.id}
              onClick={() => onSelectIndustry(ind)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                width, height: 340,
                background: isHovered ? ind.color : ind.colorLight,
                borderLeft: "1px solid rgba(0,0,0,0.08)",
                borderRight: idx === industries.length - 1 ? "1px solid rgba(0,0,0,0.08)" : "none",
                borderTop: "1px solid rgba(0,0,0,0.08)",
                cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                position: "relative",
                transition: "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
                transform: isHovered ? "translateY(-12px)" : "translateY(0)",
              }}
            >
              <div style={{
                writingMode: "vertical-rl", textOrientation: "mixed",
                fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 500,
                letterSpacing: "0.15em", textTransform: "uppercase",
                color: isHovered ? "#fff" : ind.colorDark,
                transition: "color 0.3s ease", transform: "rotate(180deg)",
              }}>{ind.emoji} {ind.name}</div>
              <div style={{
                position: "absolute", bottom: 8,
                fontFamily: "'JetBrains Mono', monospace", fontSize: 9,
                color: isHovered ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.25)",
                transition: "color 0.3s ease",
              }}>{ind.startups.length}</div>
              {isHovered && (
                <div style={{
                  position: "absolute", top: -48, left: "50%", transform: "translateX(-50%)",
                  background: "#111", color: "#fff", padding: "6px 12px", borderRadius: 4,
                  fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
                  whiteSpace: "nowrap", letterSpacing: "0.05em",
                }}>{ind.startups.length} startups →</div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{
        position: "absolute", bottom: 24,
        fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#bbb", letterSpacing: "0.08em",
      }}>CLICK A SPINE TO EXPLORE</div>
    </div>
  );
}

// ─── Industry page ────────────────────────────────────────────────────────

function IndustryPage({ industry, onSelectStartup }: {
  industry: IndustryWithStartups;
  onSelectStartup: (startup: Startup) => void;
}) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [stageFilter, setStageFilter] = useState("All");
  const [entered, setEntered] = useState(false);
  const [scrollArrowVisible, setScrollArrowVisible] = useState(true);
  const startupsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setEntered(false);
    const t = setTimeout(() => setEntered(true), 50);
    return () => clearTimeout(t);
  }, [industry.id]);

  useEffect(() => {
    const h = () => setScrollArrowVisible(window.scrollY < 100);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const categories = ["All", ...industry.categories];
  const stages = ["All", ...Array.from(new Set(industry.startups.map((s) => s.stage)))];
  const filtered = industry.startups.filter((s) => {
    if (activeCategory !== "All" && s.segment !== activeCategory) return false;
    if (stageFilter !== "All" && s.stage !== stageFilter) return false;
    return true;
  });

  return (
    <div style={{ minHeight: "100vh", background: "#FCFAF5" }}>
      <div style={{
        minHeight: "100vh", padding: "0 48px",
        display: "flex", flexDirection: "column", justifyContent: "center",
        position: "relative",
        opacity: entered ? 1 : 0,
        transform: entered ? "translateY(0)" : "translateY(20px)",
        transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
      }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 32 }}>
          <span style={{ fontSize: 36 }}>{industry.emoji}</span>
          <h1 style={{
            fontFamily: "'Instrument Serif', serif",
            fontSize: 48, fontWeight: 400, margin: 0, color: "#111",
          }}>{industry.name}</h1>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, maxWidth: 900, marginBottom: 48 }}>
          <div>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600,
              letterSpacing: "0.15em", textTransform: "uppercase", color: "#888", marginBottom: 12,
            }}>What is it</div>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, lineHeight: 1.7, color: "#444", margin: 0 }}>
              {industry.description}
            </p>
          </div>
          <div>
            <div style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600,
              letterSpacing: "0.15em", textTransform: "uppercase", color: "#888", marginBottom: 12,
            }}>Problems</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {industry.problems.map((p, i) => (
                <p key={i} style={{
                  fontFamily: "'DM Sans', sans-serif", fontSize: 13, lineHeight: 1.6, color: "#555", margin: 0,
                  paddingLeft: 12, borderLeft: `2px solid ${industry.color}`,
                }}>{p}</p>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600,
            letterSpacing: "0.15em", textTransform: "uppercase", color: "#888", marginBottom: 16,
          }}>How we categorize</div>
          <div style={{
            display: "grid",
            gridTemplateColumns: `repeat(${industry.categories.length}, 1fr)`,
            gap: 1, background: "rgba(0,0,0,0.06)",
          }}>
            {industry.categories.map((cat) => {
              const desc = industry.categoryDescriptions[cat] ?? "";
              const count = industry.startups.filter((s) => s.segment === cat).length;
              return (
                <div key={cat} style={{ background: "#FCFAF5", padding: "24px 28px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <div style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: "#111" }}>{cat}</div>
                    <div style={{
                      fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#bbb",
                      background: "rgba(0,0,0,0.03)", padding: "3px 8px",
                    }}>{count} {count === 1 ? "startup" : "startups"}</div>
                  </div>
                  <p style={{
                    fontFamily: "'DM Sans', sans-serif", fontSize: 13, lineHeight: 1.65, color: "#666", margin: 0,
                  }}>{desc}</p>
                  <div style={{ width: 32, height: 3, background: industry.color, marginTop: 16, opacity: 0.6 }} />
                </div>
              );
            })}
          </div>
        </div>

        <div
          onClick={() => startupsRef.current?.scrollIntoView({ behavior: "smooth" })}
          style={{
            position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
            cursor: "pointer", opacity: scrollArrowVisible ? 0.6 : 0, transition: "opacity 0.4s ease",
          }}
        >
          <span style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
            letterSpacing: "0.15em", textTransform: "uppercase", color: "#999",
          }}>{industry.startups.length} startups below</span>
          <div style={{ width: 1, height: 32, background: "rgba(0,0,0,0.15)", position: "relative" }}>
            <div style={{
              width: 1, height: 12, background: industry.color,
              position: "absolute", top: 0, left: 0,
              animation: "scrollPulse 1.8s ease-in-out infinite",
            }} />
          </div>
        </div>
      </div>

      <div ref={startupsRef} />

      <div style={{
        padding: "20px 48px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: "1px solid rgba(0,0,0,0.06)",
        borderTop: "1px solid rgba(0,0,0,0.06)",
        position: "sticky", top: 57, zIndex: 50,
        background: "rgba(252,250,245,0.92)", backdropFilter: "blur(8px)",
      }}>
        <div style={{ display: "flex", gap: 0 }}>
          {categories.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)} style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11, fontWeight: activeCategory === cat ? 600 : 400,
              letterSpacing: "0.1em", textTransform: "uppercase",
              padding: "8px 20px",
              background: activeCategory === cat ? industry.color : "transparent",
              color: activeCategory === cat ? "#fff" : "#888",
              border: "none", cursor: "pointer", transition: "all 0.3s ease",
            }}>{cat}</button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#aaa", letterSpacing: "0.1em",
          }}>STAGE</span>
          <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} style={{
            fontFamily: "'JetBrains Mono', monospace", fontSize: 11, padding: "6px 10px",
            border: "1px solid rgba(0,0,0,0.1)", background: "#fff", color: "#333",
            cursor: "pointer", outline: "none",
          }}>
            {stages.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div style={{
        padding: "32px 48px 80px",
        display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20,
      }}>
        {filtered.map((startup, idx) => (
          <div
            key={startup.id}
            onClick={() => onSelectStartup(startup)}
            onMouseEnter={() => setHoveredCard(idx)}
            onMouseLeave={() => setHoveredCard(null)}
            style={{
              background: "#fff", border: "1px solid rgba(0,0,0,0.06)", padding: 24,
              cursor: "pointer", position: "relative", overflow: "hidden",
              transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
              transform: hoveredCard === idx ? "translateY(-4px)" : "translateY(0)",
              boxShadow: hoveredCard === idx ? "0 12px 40px rgba(0,0,0,0.08)" : "0 1px 3px rgba(0,0,0,0.02)",
              animation: `fadeSlideIn 0.5s ease ${0.1 + idx * 0.06}s both`,
            }}
          >
            <div style={{
              position: "absolute", top: 0, left: 0, right: 0, height: 3,
              background: industry.color,
              opacity: hoveredCard === idx ? 1 : 0, transition: "opacity 0.3s ease",
            }} />
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
              <div style={{
                width: 44, height: 44, background: "#1a1a1a",
                color: industry.color,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "'JetBrains Mono', monospace", fontSize: 18, fontWeight: 700, borderRadius: 2,
              }}>{startup.name.charAt(0)}</div>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: 9, color: "#aaa",
                letterSpacing: "0.1em", textTransform: "uppercase", textAlign: "right",
              }}>
                <div>{startup.segment}</div>
                <div style={{ marginTop: 2, color: industry.colorDark }}>{startup.stage}</div>
              </div>
            </div>
            <h3 style={{
              fontFamily: "'DM Sans', sans-serif", fontSize: 18, fontWeight: 600, margin: "0 0 8px", color: "#111",
            }}>{startup.name}</h3>
            <p style={{
              fontFamily: "'DM Sans', sans-serif", fontSize: 13, lineHeight: 1.6, color: "#666", margin: 0,
              display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden",
            } as React.CSSProperties}>{startup.whatTheyDo}</p>
            <div style={{ marginTop: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 500, color: "#333" }}>
                {startup.amountRaised}
              </span>
              <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                {startup.youtubeLink && <span style={{ fontSize: 10, background: "rgba(255,0,0,0.08)", color: "#c00", padding: "2px 6px", fontFamily: "'JetBrains Mono', monospace" }}>▶</span>}
                {startup.essayLink && <span style={{ fontSize: 10, background: "rgba(0,0,0,0.04)", color: "#666", padding: "2px 6px", fontFamily: "'JetBrains Mono', monospace" }}>✦</span>}
                {startup.spotifyLink && <span style={{ fontSize: 10, background: "rgba(30,215,96,0.1)", color: "#1DB954", padding: "2px 6px", fontFamily: "'JetBrains Mono', monospace" }}>♪</span>}
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#bbb", marginLeft: 4 }}>→</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ height: 6, background: industry.color, position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 90 }} />
    </div>
  );
}

// ─── Startup modal ────────────────────────────────────────────────────────

function StartupModal({ startup, industry, onClose }: {
  startup: Startup;
  industry: IndustryWithStartups;
  onClose: () => void;
}) {
  const [entered, setEntered] = useState(false);
  const [activeMediaTab, setActiveMediaTab] = useState<string | null>(null);

  const ytUrl = youtubeEmbed(startup.youtubeLink);
  const spUrl = spotifyEmbed(startup.spotifyLink);
  const hasMedia = !!(ytUrl || startup.essayLink || spUrl);

  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 30);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ytUrl) setActiveMediaTab("youtube");
    else if (startup.essayLink) setActiveMediaTab("essay");
    else if (spUrl) setActiveMediaTab("podcast");
  }, [startup.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 200,
        background: entered ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0)",
        backdropFilter: entered ? "blur(4px)" : "blur(0)",
        transition: "all 0.4s ease",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#FCFAF5", maxWidth: 960, width: "100%", maxHeight: "90vh",
          overflow: "auto", position: "relative",
          transform: entered ? "translateY(0) scale(1)" : "translateY(30px) scale(0.97)",
          opacity: entered ? 1 : 0,
          transition: "all 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div style={{
          height: 6,
          background: `linear-gradient(90deg, #1a1a1a, ${industry.color})`,
        }} />

        <div style={{
          position: "sticky", top: 0, zIndex: 10,
          display: "flex", justifyContent: "flex-end", padding: "12px 20px 0",
        }}>
          <div
            onClick={onClose}
            style={{
              fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: "#aaa",
              letterSpacing: "0.08em", cursor: "pointer",
              background: "rgba(252,250,245,0.9)", padding: "4px 10px",
              backdropFilter: "blur(4px)",
            }}
          >ESC TO CLOSE ×</div>
        </div>

        <div style={{ padding: "16px 48px 48px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 36, flexWrap: "wrap" }}>
            <div style={{
              width: 64, height: 64, background: "#1a1a1a",
              color: industry.color,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "'JetBrains Mono', monospace", fontSize: 28, fontWeight: 700,
              borderRadius: 3, flexShrink: 0,
            }}>{startup.name.charAt(0)}</div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <h2 style={{
                fontFamily: "'Instrument Serif', serif", fontSize: 36, fontWeight: 400, margin: 0, color: "#111",
              }}>{startup.name}</h2>
              <div style={{
                fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#888", marginTop: 4,
                letterSpacing: "0.1em", textTransform: "uppercase",
              }}>{startup.segment} · {industry.name}</div>
            </div>
            <div style={{ display: "flex", gap: 24, flexShrink: 0 }}>
              <QuickStat label="Stage" value={startup.stage} />
              <QuickStat label="Raised" value={startup.amountRaised} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 240px", gap: 48 }}>
            <div>
              <Section title="What they do">
                <p style={proseStyle}>{startup.whatTheyDo}</p>
              </Section>
              <Section title="How it works">
                <p style={proseStyle}>{startup.howItWorks}</p>
              </Section>
              {startup.competitors.length > 0 && (
                <Section title="Competitors">
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {startup.competitors.map((c) => (
                      <span key={c} style={{
                        fontFamily: "'JetBrains Mono', monospace", fontSize: 11, padding: "4px 10px",
                        background: "rgba(0,0,0,0.04)", color: "#555",
                      }}>{c}</span>
                    ))}
                  </div>
                </Section>
              )}
            </div>
            <div style={{ borderLeft: "1px solid rgba(0,0,0,0.06)", paddingLeft: 24 }}>
              {startup.founders.length > 0 && <SideItem label="Founders" value={startup.founders.join(", ")} />}
              {startup.investors.length > 0 && <SideItem label="Investors" value={startup.investors.join(", ")} />}
            </div>
          </div>

          {hasMedia && (
            <div style={{ marginTop: 40, borderTop: "1px solid rgba(0,0,0,0.06)", paddingTop: 32 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 20 }}>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace", fontSize: 10, fontWeight: 600,
                  letterSpacing: "0.15em", textTransform: "uppercase", color: "#888", marginRight: 20,
                }}>Media</div>
                {ytUrl && (
                  <MediaTab icon="▶" label="YouTube" active={activeMediaTab === "youtube"} color="#FF0000" onClick={() => setActiveMediaTab("youtube")} />
                )}
                {startup.essayLink && (
                  <MediaTab icon="✦" label="Essay" active={activeMediaTab === "essay"} color="#333" onClick={() => setActiveMediaTab("essay")} />
                )}
                {spUrl && (
                  <MediaTab icon="♪" label="Podcast" active={activeMediaTab === "podcast"} color="#1DB954" onClick={() => setActiveMediaTab("podcast")} />
                )}
              </div>

              <div style={{ background: "#000", borderRadius: 2, overflow: "hidden" }}>
                {activeMediaTab === "youtube" && ytUrl && (
                  <div style={{ position: "relative", paddingBottom: "56.25%", height: 0 }}>
                    <iframe
                      src={ytUrl}
                      style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={`${startup.name} video`}
                    />
                  </div>
                )}
                {activeMediaTab === "essay" && startup.essayLink && (
                  <div style={{
                    background: "#FCFAF5", padding: "40px 36px",
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
                  }}>
                    <div style={{
                      width: 52, height: 52, borderRadius: 2, background: "rgba(0,0,0,0.04)",
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
                    }}>✦</div>
                    <div style={{
                      fontFamily: "'Instrument Serif', serif", fontSize: 22, color: "#111", textAlign: "center",
                    }}>Read the essay on {startup.name}</div>
                    <p style={{
                      fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#888",
                      textAlign: "center", maxWidth: 420, lineHeight: 1.6,
                    }}>
                      A curated deep-dive into how {startup.name} is approaching {startup.segment.toLowerCase()} in the {industry.name.toLowerCase()} space.
                    </p>
                    <a
                      href={startup.essayLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontFamily: "'JetBrains Mono', monospace", fontSize: 12, letterSpacing: "0.08em",
                        padding: "10px 24px", background: "#1a1a1a",
                        color: industry.color, textDecoration: "none", marginTop: 4,
                      }}
                    >READ ESSAY →</a>
                  </div>
                )}
                {activeMediaTab === "podcast" && spUrl && (
                  <div style={{ background: "#FCFAF5", padding: 24 }}>
                    <iframe
                      src={spUrl}
                      style={{ width: "100%", height: 152, border: "none", borderRadius: 8 }}
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      title={`${startup.name} podcast`}
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────

export default function DirectoryApp({ industries }: { industries: IndustryWithStartups[] }) {
  const [page, setPage] = useState<"home" | "industry">("home");
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryWithStartups | null>(null);
  const [selectedStartup, setSelectedStartup] = useState<Startup | null>(null);

  const handleSelectIndustry = (industry: IndustryWithStartups) => {
    setSelectedIndustry(industry);
    setPage("industry");
    window.scrollTo({ top: 0 });
  };

  const handleBack = () => {
    setPage("home");
    setSelectedIndustry(null);
    setSelectedStartup(null);
  };

  return (
    <>
      <style>{fonts}{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #FCFAF5; }
        ::selection { background: rgba(0,0,0,0.08); }
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scrollPulse {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50% { transform: translateY(20px); opacity: 1; }
        }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.1); border-radius: 3px; }
        select { -webkit-appearance: none; border-radius: 0; }
        iframe { display: block; }
      `}</style>

      <Grain />
      <NavBar
        currentPage={page}
        onNavigate={(p) => { if (p === "home") handleBack(); }}
        industry={selectedIndustry}
      />

      {page === "home" && (
        <HomePage industries={industries} onSelectIndustry={handleSelectIndustry} />
      )}
      {page === "industry" && selectedIndustry && (
        <IndustryPage industry={selectedIndustry} onSelectStartup={(s) => setSelectedStartup(s)} />
      )}
      {selectedStartup && selectedIndustry && (
        <StartupModal startup={selectedStartup} industry={selectedIndustry} onClose={() => setSelectedStartup(null)} />
      )}
    </>
  );
}
