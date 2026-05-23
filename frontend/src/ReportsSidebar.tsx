import React, { useEffect, useRef, useState } from "react";

// ── Types ──────────────────────────────────────────────────────────────────────
interface ReportMeta {
  report_id: string;
  stakeholder: string;
  created_at: string;
}

interface ReportsSidebarProps {
  /** Called when the user clicks a past report; parent updates reportId state */
  onSelectReport: (reportId: string) => void;
  /** The currently active report ID so we can highlight the selected card */
  activeReportId?: string | null;
  /** Notifies parent when the sidebar expands/collapses (for margin offset) */
  onCollapsedChange?: (collapsed: boolean) => void;
}

// ── Stakeholder → emoji map ────────────────────────────────────────────────────
const STAKEHOLDER_ICON: Record<string, string> = {
  policymaker:        "🛡️",
  "policy manager":   "🛡️",
  "policy":           "🛡️",
  "community member": "👥",
  community:          "👥",
  "finance management": "💰",
  finance:            "💰",
  researcher:         "🔍",
};

function stakeholderIcon(s: string): string {
  return STAKEHOLDER_ICON[s.toLowerCase()] ?? "📄";
}

// ── Component ──────────────────────────────────────────────────────────────────
const ReportsSidebar: React.FC<ReportsSidebarProps> = ({
  onSelectReport,
  activeReportId,
  onCollapsedChange,
}) => {
  const [reports, setReports]   = useState<ReportMeta[]>([]);
  const [loading, setLoading]   = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const toggleCollapsed = () => {
    setCollapsed(c => {
      const next = !c;
      onCollapsedChange?.(next);
      return next;
    });
  };

  const BASE = import.meta.env.VITE_API_BASE_URL ?? "";

  const fetchReports = async () => {
    try {
      const res  = await fetch(`${BASE}/api/reports`);
      const data = await res.json();
      if (Array.isArray(data)) setReports(data);
    } catch {
      // silently ignore – sidebar is non-critical
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
    // Poll every 30 s so newly generated reports appear without a refresh
    intervalRef.current = setInterval(fetchReports, 30_000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Styles (inline – no extra CSS file needed) ─────────────────────────────
  const sidebarW = collapsed ? 52 : 260;

  const sidebar: React.CSSProperties = {
    position:       "fixed",
    top:            0,
    left:           0,
    bottom:         0,
    width:          sidebarW,
    minWidth:       sidebarW,
    background:     "linear-gradient(180deg, #0f172a 0%, #1e1b4b 100%)",
    borderRight:    "1px solid rgba(255,255,255,0.07)",
    backdropFilter: "blur(12px)",
    display:        "flex",
    flexDirection:  "column",
    zIndex:         200,
    transition:     "width 0.22s cubic-bezier(.4,0,.2,1)",
    overflowX:      "hidden",
    boxShadow:      "4px 0 24px rgba(0,0,0,0.35)",
  };

  const header: React.CSSProperties = {
    display:        "flex",
    alignItems:     "center",
    justifyContent: collapsed ? "center" : "space-between",
    padding:        collapsed ? "20px 0" : "20px 16px",
    borderBottom:   "1px solid rgba(255,255,255,0.07)",
    flexShrink:     0,
  };

  const titleStyle: React.CSSProperties = {
    color:       "#c7d2fe",
    fontWeight:  700,
    fontSize:    "0.82rem",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    whiteSpace:  "nowrap",
    opacity:     collapsed ? 0 : 1,
    transition:  "opacity 0.15s",
    overflow:    "hidden",
    width:       collapsed ? 0 : "auto",
  };

  const toggleBtn: React.CSSProperties = {
    background:   "rgba(99,102,241,0.15)",
    border:       "1px solid rgba(99,102,241,0.3)",
    borderRadius: 8,
    color:        "#a5b4fc",
    cursor:       "pointer",
    fontSize:     16,
    width:        28,
    height:       28,
    display:      "flex",
    alignItems:   "center",
    justifyContent:"center",
    flexShrink:   0,
    transition:   "background 0.15s",
  };

  const listWrap: React.CSSProperties = {
    flex:       1,
    overflowY:  "auto",
    overflowX:  "hidden",
    padding:    collapsed ? 0 : "10px 8px",
    scrollbarWidth: "thin",
    scrollbarColor: "rgba(99,102,241,0.3) transparent",
  };

  const cardBase: React.CSSProperties = {
    borderRadius:   10,
    padding:        "10px 12px",
    marginBottom:   6,
    cursor:         "pointer",
    border:         "1px solid rgba(255,255,255,0.06)",
    transition:     "background 0.15s, border-color 0.15s, transform 0.12s",
    display:        "flex",
    alignItems:     "flex-start",
    gap:            10,
    minWidth:       0,
  };

  const footer: React.CSSProperties = {
    padding:      collapsed ? "12px 0" : "12px 16px",
    borderTop:    "1px solid rgba(255,255,255,0.07)",
    flexShrink:   0,
    textAlign:    "center",
  };

  // ── Skeleton loader ────────────────────────────────────────────────────────
  const SkeletonCard = () => (
    <div style={{ ...cardBase, background: "rgba(255,255,255,0.04)", cursor: "default" }}>
      <div style={{ width: 28, height: 28, borderRadius: 6, background: "rgba(255,255,255,0.08)", flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ height: 11, borderRadius: 4, background: "rgba(255,255,255,0.1)", marginBottom: 7, width: "65%" }} />
        <div style={{ height: 9,  borderRadius: 4, background: "rgba(255,255,255,0.06)", width: "80%" }} />
      </div>
    </div>
  );

  return (
    <aside style={sidebar} aria-label="Past reports sidebar">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div style={header}>
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 16 }}>🕓</span>
            <span style={titleStyle}>Past Reports</span>
          </div>
        )}
        <button
          style={toggleBtn}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => toggleCollapsed()}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? "›" : "‹"}
        </button>
      </div>

      {/* ── Report list ────────────────────────────────────────────────────── */}
      {!collapsed && (
        <div style={listWrap}>
          {loading ? (
            // Skeleton placeholders
            Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
          ) : reports.length === 0 ? (
            // Empty state
            <div style={{ padding: "32px 12px", textAlign: "center" }}>
              <div style={{ fontSize: 32, marginBottom: 10 }}>📭</div>
              <p style={{ color: "#64748b", fontSize: "0.82rem", lineHeight: 1.5, margin: 0 }}>
                No reports yet.{"\n"}Upload a dataset to begin.
              </p>
            </div>
          ) : (
            reports.map(r => {
              const isActive = r.report_id === activeReportId;
              return (
                <div
                  key={r.report_id}
                  role="button"
                  tabIndex={0}
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => onSelectReport(r.report_id)}
                  onKeyDown={e => e.key === "Enter" && onSelectReport(r.report_id)}
                  style={{
                    ...cardBase,
                    background: isActive
                      ? "rgba(99,102,241,0.22)"
                      : "rgba(255,255,255,0.03)",
                    borderColor: isActive
                      ? "rgba(99,102,241,0.55)"
                      : "rgba(255,255,255,0.06)",
                    transform: "scale(1)",
                  }}
                  onMouseEnter={e => {
                    if (!isActive)
                      (e.currentTarget as HTMLDivElement).style.background =
                        "rgba(255,255,255,0.07)";
                  }}
                  onMouseLeave={e => {
                    if (!isActive)
                      (e.currentTarget as HTMLDivElement).style.background =
                        "rgba(255,255,255,0.03)";
                  }}
                >
                  {/* Icon bubble */}
                  <div
                    style={{
                      width:          32,
                      height:         32,
                      borderRadius:   8,
                      background:     isActive
                        ? "rgba(99,102,241,0.35)"
                        : "rgba(255,255,255,0.07)",
                      display:        "flex",
                      alignItems:     "center",
                      justifyContent: "center",
                      fontSize:       15,
                      flexShrink:     0,
                    }}
                  >
                    {stakeholderIcon(r.stakeholder)}
                  </div>

                  {/* Text */}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        color:        isActive ? "#e0e7ff" : "#c7d2fe",
                        fontWeight:   600,
                        fontSize:     "0.82rem",
                        whiteSpace:   "nowrap",
                        overflow:     "hidden",
                        textOverflow: "ellipsis",
                        marginBottom: 3,
                        textTransform: "capitalize",
                      }}
                    >
                      {r.stakeholder}
                    </div>
                    <div
                      style={{
                        color:    "#475569",
                        fontSize: "0.72rem",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {r.created_at}
                    </div>
                  </div>

                  {/* Active indicator dot */}
                  {isActive && (
                    <div
                      style={{
                        width:        7,
                        height:       7,
                        borderRadius: "50%",
                        background:   "#818cf8",
                        flexShrink:   0,
                        alignSelf:    "center",
                      }}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ── Collapsed icon-only rail ────────────────────────────────────────── */}
      {collapsed && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 8, gap: 6, overflowY: "auto" }}>
          {reports.slice(0, 12).map(r => (
            <button
              key={r.report_id}
              title={`${r.stakeholder} – ${r.created_at}`}
              onClick={() => onSelectReport(r.report_id)}
              style={{
                width:        36,
                height:       36,
                borderRadius: 9,
                border:       r.report_id === activeReportId
                  ? "1.5px solid rgba(99,102,241,0.7)"
                  : "1px solid transparent",
                background:   r.report_id === activeReportId
                  ? "rgba(99,102,241,0.25)"
                  : "rgba(255,255,255,0.05)",
                fontSize:     16,
                cursor:       "pointer",
                display:      "flex",
                alignItems:   "center",
                justifyContent: "center",
                transition:   "background 0.15s",
              }}
            >
              {stakeholderIcon(r.stakeholder)}
            </button>
          ))}
        </div>
      )}

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      {!collapsed && (
        <div style={footer}>
          <button
            onClick={fetchReports}
            style={{
              background:   "rgba(99,102,241,0.12)",
              border:       "1px solid rgba(99,102,241,0.25)",
              borderRadius: 8,
              color:        "#a5b4fc",
              cursor:       "pointer",
              fontSize:     "0.75rem",
              padding:      "6px 14px",
              transition:   "background 0.15s",
            }}
            onMouseEnter={e =>
              ((e.currentTarget as HTMLButtonElement).style.background = "rgba(99,102,241,0.22)")}
            onMouseLeave={e =>
              ((e.currentTarget as HTMLButtonElement).style.background = "rgba(99,102,241,0.12)")}
          >
            ↻ Refresh
          </button>
        </div>
      )}
    </aside>
  );
};

export default ReportsSidebar;
