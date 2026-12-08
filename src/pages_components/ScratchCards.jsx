"use client";

import React, { useEffect, useLayoutEffect, useState, useCallback, useMemo, useRef } from "react";
import { supabase } from "../supabaseClient.js";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Container, Form, Spinner, Modal, Button } from "react-bootstrap";
import { fetchAuthRoles, isDev } from "../utils/authUtils";
import {
  FiCheck,
  FiCreditCard,
  FiDownload,
  FiEye,
  FiPrinter,
  FiSearch,
} from "react-icons/fi";

// ============================================================
// SCHOOL / CARD CONSTANTS
// ============================================================

const SCHOOL = {
  name: "Jeshurun Montessori International School",
  motto: "Godliness • Care • Excellence",
  address:
    "Everlasting Grace Estate, beside Princess Favour Hotel, Eze T.O.A Ejekwu Road, Atali, Rivers State",
  phone: "+234 913 718 4534, +234 907 880 8642",
  email: "jeshurunmontessori@gmail.com",
};

const RESULT_URL = "https://student.jmischool.com";
const RESULT_HOST = "student.jmischool.com";

// Brand palette sampled from the school crest.
const BRAND = {
  forest: "#0B3D16",
  deep: "#14532D",
  green: "#1E6B2E",
  lime: "#6DBE45",
  gold: "#D4A017",
  goldLight: "#F2C94C",
  cream: "#FBF7EC",
  ink: "#12351B",
  muted: "#5F6F5C",
};

// CR80 landscape: 85.6 × 54 mm.
const CARD_W_MM = 85.6;
const CARD_H_MM = 54;
const CARD_W = `${CARD_W_MM}mm`;
const CARD_H = `${CARD_H_MM}mm`;
const MM_PX = 96 / 25.4;
const PAGE_SIZE = 50;

// ============================================================
// AUTO-FIT TEXT (keeps long names / PINs inside the card)
// ============================================================

function AutoFitText({
  text,
  maxMm,
  minMm,
  maxLines = 1,
  weight = 800,
  color = BRAND.ink,
  letterSpacing = "0",
  lineHeight = 1.1,
  align = "left",
  style = {},
}) {
  const ref = useRef(null);
  const maxPx = maxMm * MM_PX;
  const [px, setPx] = useState(maxPx);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const minPx = minMm * MM_PX;
    const setSize = (value) => {
      el.style.fontSize = `${value}px`;
    };
    const widthFits = () => el.scrollWidth <= el.clientWidth + 0.5;
    const lineCount = () => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const tops = new Set();
      for (const rect of range.getClientRects()) {
        if (rect.width > 0) tops.add(Math.round(rect.top));
      }
      return tops.size || 1;
    };

    // Measure without the line cap so wrapped lines are always counted.
    el.style.maxHeight = "none";

    let size = maxPx;
    if (maxLines > 1) {
      // Prefer one line down to a readable minimum, then allow wrapping.
      const oneLineMin = Math.max(minPx, Math.min(3.2 * MM_PX, maxPx));
      el.style.whiteSpace = "nowrap";
      setSize(size);
      while (size > oneLineMin && !widthFits()) {
        size = Math.max(oneLineMin, size - 0.25);
        setSize(size);
      }
      if (!widthFits()) {
        el.style.whiteSpace = "normal";
        size = maxPx;
        setSize(size);
        while (size > minPx && (lineCount() > maxLines || !widthFits())) {
          size = Math.max(minPx, size - 0.25);
          setSize(size);
        }
      }
      el.style.whiteSpace = "normal";
    } else {
      setSize(size);
      while (size > minPx && !widthFits()) {
        size = Math.max(minPx, size - 0.25);
        setSize(size);
      }
    }

    // Nudge one safe step so glyph rounding cannot clip the final line.
    if (size > minPx) {
      size = Math.max(minPx, size - 0.5);
      setSize(size);
    }

    el.style.maxHeight =
      maxLines > 1 ? `${size * lineHeight * maxLines}px` : "";
    // Persist in state so later parent renders cannot restore the max size.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPx(size);
  }, [text, maxMm, minMm, maxPx, lineHeight, maxLines]);

  return (
    <div
      ref={ref}
      title={text}
      style={{
        width: "100%",
        maxHeight:
          maxLines > 1 ? `${px * lineHeight * maxLines}px` : undefined,
        fontSize: `${px}px`,
        fontWeight: weight,
        color,
        letterSpacing,
        lineHeight,
        textAlign: align,
        whiteSpace: maxLines > 1 ? "normal" : "nowrap",
        overflowWrap: maxLines > 1 ? "break-word" : undefined,
        overflow: "hidden",
        textOverflow: maxLines > 1 ? "clip" : "ellipsis",
        ...style,
      }}
    >
      {text}
    </div>
  );
}

function AutoFitPin({ pin }) {
  const ref = useRef(null);
  const maxPx = 11.5 * MM_PX;
  const [px, setPx] = useState(maxPx);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const minPx = 4 * MM_PX;
    // A long name can wrap to a second line and shrink this panel, so cap
    // the PIN by the available height as well as the available width.
    const area = el.parentElement;
    const heightPx = area ? area.clientHeight : 0;
    let size = Math.min(maxPx, heightPx > 0 ? heightPx - 0.5 : maxPx);
    el.style.fontSize = `${size}px`;
    while (size > minPx && el.scrollWidth > el.clientWidth) {
      size = Math.max(minPx, size - 0.25);
      el.style.fontSize = `${size}px`;
    }
    if (size > minPx) {
      size = Math.max(minPx, size - 0.5);
      el.style.fontSize = `${size}px`;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPx(size);
  }, [pin, maxPx]);

  return (
    <div
      ref={ref}
      style={{
        width: "100%",
        fontSize: `${px}px`,
        fontFamily: "'Arial Black', 'Arial Bold', Arial, sans-serif",
        fontWeight: 900,
        color: BRAND.forest,
        letterSpacing: "0.04em",
        lineHeight: 1,
        textAlign: "center",
        whiteSpace: "nowrap",
        overflow: "hidden",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {pin}
    </div>
  );
}

// ============================================================
// SCRATCH CARD FACE — 85.6 × 54 mm, print-ready
// ============================================================

const ScratchCardFront = React.forwardRef(function ScratchCardFront(
  { s, session = "", term = "" },
  ref
) {
  const pin = (s?.token && String(s.token).trim()) || "------";
  const name = s?.name || "Student Name";
  const studentClass = s?.class || "—";
  const validity = [term, session].filter(Boolean).join(" · ") || "Current session";

  const steps = [
    "Visit the result portal below",
    'Tap "Check Result"',
    "Enter the PIN shown above",
    "View & download your result",
  ];

  return (
    <div
      ref={ref}
      style={{
        width: CARD_W,
        height: CARD_H,
        boxSizing: "border-box",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        borderRadius: "2.4mm",
        border: `0.4mm solid ${BRAND.gold}`,
        background: BRAND.cream,
        color: BRAND.ink,
        fontFamily: "Arial, Helvetica, sans-serif",
        WebkitFontSmoothing: "antialiased",
      }}
    >
      {/* Top brand accent */}
      <div
        style={{
          height: "1.1mm",
          flexShrink: 0,
          background: `linear-gradient(90deg, ${BRAND.goldLight} 0%, ${BRAND.gold} 28%, ${BRAND.lime} 62%, ${BRAND.deep} 100%)`,
        }}
      />

      {/* HEADER */}
      <div
        style={{
          height: "12.2mm",
          flexShrink: 0,
          boxSizing: "border-box",
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: "2.2mm",
          padding: "0 3mm",
          background: `linear-gradient(120deg, #072F10 0%, ${BRAND.deep} 58%, ${BRAND.green} 100%)`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-9mm",
            top: "-13mm",
            width: "28mm",
            height: "28mm",
            borderRadius: "50%",
            border: "0.3mm solid rgba(242, 201, 76, 0.28)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "2mm",
            top: "-16mm",
            width: "22mm",
            height: "22mm",
            borderRadius: "50%",
            border: "0.3mm solid rgba(255, 255, 255, 0.12)",
          }}
        />

        <div
          style={{
            width: "9.2mm",
            height: "9.2mm",
            flexShrink: 0,
            boxSizing: "border-box",
            padding: "0.55mm",
            borderRadius: "1.4mm",
            background: "#FFFFFF",
            boxShadow: "0 0 0 0.35mm rgba(242, 201, 76, 0.55)",
          }}
        >
          <img
            src="/logo.png"
            alt="School crest"
            crossOrigin="anonymous"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
            }}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
          <AutoFitText
            text="JESHURUN MONTESSORI"
            maxMm={3.05}
            minMm={2.1}
            weight={900}
            color="#FFFFFF"
            letterSpacing="0.05mm"
            lineHeight={1.04}
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          />
          <div
            style={{
              marginTop: "0.35mm",
              fontSize: "2.05mm",
              lineHeight: 1.1,
              fontWeight: 700,
              letterSpacing: "0.32mm",
              color: BRAND.goldLight,
              whiteSpace: "nowrap",
            }}
          >
            INTERNATIONAL SCHOOL
          </div>
          <div
            style={{
              marginTop: "0.3mm",
              fontSize: "1.55mm",
              lineHeight: 1.1,
              fontStyle: "italic",
              color: "#DCEBD5",
              whiteSpace: "nowrap",
            }}
          >
            {SCHOOL.motto}
          </div>
        </div>

        <div
          style={{
            flexShrink: 0,
            boxSizing: "border-box",
            padding: "0.8mm 1.4mm",
            borderRadius: "1mm",
            border: `0.28mm solid ${BRAND.goldLight}`,
            background: "rgba(0, 0, 0, 0.2)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: "1.5mm",
              lineHeight: 1.15,
              fontWeight: 700,
              letterSpacing: "0.38mm",
              color: BRAND.goldLight,
            }}
          >
            RESULT
          </div>
          <div
            style={{
              fontSize: "2.35mm",
              lineHeight: 1.12,
              fontWeight: 900,
              letterSpacing: "0.12mm",
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            SCRATCH CARD
          </div>
        </div>
      </div>

      {/* BODY */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          position: "relative",
        }}
      >
        {/* Student + PIN column */}
        <div
          style={{
            width: "59%",
            boxSizing: "border-box",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            padding: "2mm 2.2mm 1.4mm",
            background: `linear-gradient(180deg, #FFFDF6 0%, ${BRAND.cream} 100%)`,
            overflow: "hidden",
          }}
        >
          {/* faint security guilloche */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(11, 61, 22, 0.028) 0 0.3mm, transparent 0.3mm 1.15mm)",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "flex-start",
              gap: "2mm",
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: "1.4mm",
                  lineHeight: 1.2,
                  fontWeight: 700,
                  letterSpacing: "0.42mm",
                  color: BRAND.muted,
                }}
              >
                STUDENT NAME
              </div>
              <AutoFitText
                text={name}
                maxMm={3.6}
                minMm={2}
                maxLines={2}
                weight={800}
                color={BRAND.forest}
                lineHeight={1.06}
                style={{ marginTop: "0.35mm" }}
              />
            </div>

            <div style={{ flexShrink: 0, textAlign: "right", maxWidth: "17mm" }}>
              <div
                style={{
                  fontSize: "1.4mm",
                  lineHeight: 1.2,
                  fontWeight: 700,
                  letterSpacing: "0.42mm",
                  color: BRAND.muted,
                }}
              >
                CLASS
              </div>
              <div
                style={{
                  marginTop: "0.35mm",
                  fontSize: "2.35mm",
                  lineHeight: 1.15,
                  fontWeight: 800,
                  color: BRAND.forest,
                  whiteSpace: "nowrap",
                }}
              >
                {studentClass}
              </div>
            </div>
          </div>

          <div
            style={{
              position: "relative",
              marginTop: "0.6mm",
              fontSize: "1.5mm",
              lineHeight: 1.2,
              color: BRAND.muted,
              whiteSpace: "nowrap",
            }}
          >
            SESSION <b style={{ color: BRAND.ink }}>{session || "—"}</b>
          </div>

          {/* PIN PANEL */}
          <div
            style={{
              position: "relative",
              flex: 1,
              minHeight: 0,
              marginTop: "1.4mm",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "stretch",
              overflow: "hidden",
              background: "#FFFFFF",
              border: `0.45mm solid ${BRAND.gold}`,
              borderRadius: "1.8mm",
              boxShadow: "inset 0 0 0 0.55mm #FFF8E6",
            }}
          >
            <div
              style={{
                flexShrink: 0,
                height: "3.1mm",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: BRAND.forest,
                borderTopLeftRadius: "1.3mm",
                borderTopRightRadius: "1.3mm",
              }}
            >
              <span
                style={{
                  fontSize: "1.55mm",
                  lineHeight: 1,
                  fontWeight: 800,
                  letterSpacing: "0.55mm",
                  color: BRAND.goldLight,
                }}
              >
                RESULT PIN
              </span>
            </div>

            <div
              style={{
                flex: 1,
                minHeight: 0,
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 1.2mm",
                boxSizing: "border-box",
                overflow: "hidden",
              }}
            >
              <AutoFitPin pin={pin} />
            </div>

            <div
              style={{
                flexShrink: 0,
                marginTop: "0.3mm",
                marginBottom: "0.7mm",
                fontSize: "1.2mm",
                lineHeight: 1.2,
                fontWeight: 600,
                color: BRAND.muted,
                textAlign: "center",
                padding: "0 1mm",
              }}
            >
              Keep private · One student only · Not transferable
            </div>

            {/* corner ticks */}
            <div
              style={{
                position: "absolute",
                left: "1mm",
                bottom: "1mm",
                width: "1.2mm",
                height: "1.2mm",
                borderLeft: `0.25mm solid ${BRAND.gold}`,
                borderBottom: `0.25mm solid ${BRAND.gold}`,
              }}
            />
            <div
              style={{
                position: "absolute",
                right: "1mm",
                bottom: "1mm",
                width: "1.2mm",
                height: "1.2mm",
                borderRight: `0.25mm solid ${BRAND.gold}`,
                borderBottom: `0.25mm solid ${BRAND.gold}`,
              }}
            />
          </div>
        </div>

        {/* Instructions column */}
        <div
          style={{
            width: "41%",
            boxSizing: "border-box",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            padding: "2.4mm 3mm 2mm",
            borderLeft: `0.35mm solid ${BRAND.gold}`,
            background: `linear-gradient(155deg, ${BRAND.forest} 0%, ${BRAND.deep} 68%, ${BRAND.green} 100%)`,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage:
                "repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.035) 0 0.4mm, transparent 0.4mm 1.4mm)",
              pointerEvents: "none",
            }}
          />

          <div style={{ position: "relative" }}>
            <div
              style={{
                fontSize: "1.9mm",
                lineHeight: 1.12,
                fontWeight: 800,
                letterSpacing: "0.24mm",
                color: BRAND.goldLight,
              }}
            >
              HOW TO CHECK
              <br />
              YOUR RESULT
            </div>

            <div
              style={{
                marginTop: "1mm",
                display: "flex",
                flexDirection: "column",
                gap: "0.45mm",
              }}
            >
              {steps.map((step, i) => (
                <div
                  key={step}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "1.1mm",
                  }}
                >
                  <div
                    style={{
                      width: "2.55mm",
                      height: "2.55mm",
                      flexShrink: 0,
                      borderRadius: "50%",
                      background: BRAND.goldLight,
                      color: BRAND.forest,
                      fontSize: "1.55mm",
                      lineHeight: "2.55mm",
                      fontWeight: 900,
                      textAlign: "center",
                    }}
                  >
                    {i + 1}
                  </div>
                  <div
                    style={{
                      fontSize: "1.68mm",
                      lineHeight: 1.22,
                      color: "#EAF2E6",
                      paddingTop: "0.18mm",
                    }}
                  >
                    {step}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                marginTop: "1.2mm",
                padding: "0.8mm 1.1mm",
                borderRadius: "1mm",
                background: BRAND.goldLight,
                boxShadow: "0 0.35mm 0 rgba(0, 0, 0, 0.28)",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: "1.25mm",
                  lineHeight: 1.2,
                  fontWeight: 700,
                  letterSpacing: "0.22mm",
                  color: "#5C4500",
                }}
              >
                RESULT PORTAL
              </div>
              <div
                style={{
                  fontSize: "2.2mm",
                  lineHeight: 1.15,
                  fontWeight: 900,
                  color: BRAND.forest,
                  whiteSpace: "nowrap",
                }}
              >
                {RESULT_HOST}
              </div>
            </div>

            <div
              style={{
                marginTop: "0.9mm",
                fontSize: "1.25mm",
                lineHeight: 1.25,
                color: "#C9DCC2",
              }}
            >
              Valid: {validity}
              <br />
              3 logins per term
              <br />
              <br />
              Powered by RHEMA EXPERT SOLUTIONS
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div
        style={{
          height: "7.4mm",
          flexShrink: 0,
          boxSizing: "border-box",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.25mm",
          padding: "0 2mm",
          borderTop: `0.3mm solid ${BRAND.gold}`,
          background: "#072F10",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            fontSize: "1.35mm",
            lineHeight: 1.2,
            color: "#C9DCC2",
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          {SCHOOL.address}
        </div>
        <div
          style={{
            fontSize: "1.4mm",
            lineHeight: 1.2,
            fontWeight: 700,
            color: BRAND.goldLight,
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          TEL {SCHOOL.phone} &nbsp;•&nbsp; {SCHOOL.email} &nbsp;•&nbsp; {RESULT_URL}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "0.3mm",
            background: `linear-gradient(90deg, transparent 0%, ${BRAND.goldLight} 50%, transparent 100%)`,
          }}
        />
      </div>
    </div>
  );
});

// ============================================================
// HELPERS
// ============================================================

const fileSafe = (n) =>
  (n || "student").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") ||
  "student";

// ============================================================
// MAIN PAGE
// ============================================================

const ScratchCards = () => {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState({
    adminEmails: [],
    teacherEmails: [],
    devEmails: [],
    disabledEmails: [],
  });
  const [ready, setReady] = useState(false);

  const [students, setStudents] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sessionInfo, setSessionInfo] = useState({ session: "", term: "" });

  const [selected, setSelected] = useState({});
  const [preview, setPreview] = useState(null);
  const [busyPdf, setBusyPdf] = useState(false);

  const exportRefs = useRef({});
  const loadedOnce = useRef(false);

  const email = user?.user_metadata?.email || user?.email;
  // Scratch cards stay a developer/super-admin tool (same as the sidebar link).
  const allowed = isDev(email, roles.devEmails, roles.disabledEmails);

  useEffect(() => {
    const init = async () => {
      try {
        const {
          data: { user: cu },
        } = await supabase.auth.getUser();
        setUser(cu);
        const r = await fetchAuthRoles(supabase);
        setRoles(r);
      } catch (e) {
        console.error(e);
      } finally {
        setReady(true);
      }
    };
    init();
  }, []);

  const loadPage = useCallback(async (p) => {
    setLoadingMore(true);
    try {
      const { data, error } = await supabase
        .from("jmis_student")
        .select("id, name, class, token")
        .order("id")
        .range(p * PAGE_SIZE, p * PAGE_SIZE + PAGE_SIZE - 1);
      if (error) throw error;
      const rows = data || [];
      setStudents((prev) => (p === 0 ? rows : [...prev, ...rows]));
      setHasMore(rows.length === PAGE_SIZE);
      setPage(p);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load students: " + e.message);
    } finally {
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    if (!allowed || loadedOnce.current) return;
    loadedOnce.current = true;
    loadPage(0);
  }, [allowed, loadPage]);

  // Current session/term shown on the card.
  useEffect(() => {
    if (!allowed) return;
    let alive = true;
    (async () => {
      try {
        const { data } = await supabase
          .from("jmis_settings")
          .select("session, term")
          .limit(1);
        if (alive && data && data[0]) {
          setSessionInfo({
            session: data[0].session || "",
            term: data[0].term || "",
          });
        }
      } catch (e) {
        console.error(e);
      }
    })();
    return () => {
      alive = false;
    };
  }, [allowed]);

  const visibleStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => {
      return (
        (s.name || "").toLowerCase().includes(q) ||
        (s.class || "").toLowerCase().includes(q) ||
        String(s.token || "").toLowerCase().includes(q)
      );
    });
  }, [students, searchTerm]);

  const selectedList = useMemo(
    () => students.filter((s) => selected[s.id]),
    [students, selected]
  );

  const allVisibleSelected =
    visibleStudents.length > 0 && visibleStudents.every((s) => selected[s.id]);

  const toggle = useCallback((id) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const toggleAllVisible = () => {
    if (allVisibleSelected) {
      setSelected((prev) => {
        const next = { ...prev };
        visibleStudents.forEach((s) => {
          delete next[s.id];
        });
        return next;
      });
    } else {
      setSelected((prev) => {
        const next = { ...prev };
        visibleStudents.forEach((s) => {
          next[s.id] = true;
        });
        return next;
      });
    }
  };

  const clearSelection = () => setSelected({});

  // Build a print-ready PDF: one 85.6 × 54 mm page per card.
  const downloadScratchPdf = async (list, mode = "selected") => {
    if (!list.length) {
      toast.warn("No cards selected");
      return;
    }

    setBusyPdf(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);

      const doc = new jsPDF({
        unit: "mm",
        format: [CARD_W_MM, CARD_H_MM],
        orientation: "landscape",
      });

      let added = 0;
      for (const s of list) {
        const node = exportRefs.current[String(s.id)];
        if (!node) continue;

        if (added > 0) doc.addPage([CARD_W_MM, CARD_H_MM], "landscape");

        const canvas = await html2canvas(node, {
          scale: 4,
          useCORS: true,
          backgroundColor: BRAND.cream,
          logging: false,
        });
        doc.addImage(
          canvas.toDataURL("image/png"),
          "PNG",
          0,
          0,
          CARD_W_MM,
          CARD_H_MM
        );
        added += 1;
      }

      if (!added) throw new Error("No rendered cards found");

      const fname =
        mode === "single"
          ? `ScratchCard-${fileSafe(list[0].name)}.pdf`
          : mode === "all"
            ? `scratch-cards-${added}.pdf`
            : `scratch-cards-selected-${added}.pdf`;

      doc.save(fname);
      toast.success(`${added} card${added === 1 ? "" : "s"} downloaded`);
    } catch (e) {
      console.error(e);
      toast.error("PDF generation failed: " + e.message);
    } finally {
      setBusyPdf(false);
    }
  };

  const handleDownloadSelectedPdf = () => downloadScratchPdf(selectedList, "selected");
  const handleDownloadAllPdf = () => downloadScratchPdf(visibleStudents, "all");

  if (!ready) {
    return (
      <div className="p-5 text-center">
        <Spinner animation="border" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="p-5 text-center">
        <h4>Access denied</h4>
        <p className="text-muted">
          This page is reserved for developer/auth administrator accounts.
        </p>
      </div>
    );
  }

  return (
    <Container className="py-2 scratch-page" style={{ maxWidth: 1240 }}>
      <ToastContainer />

      {/* Branded page header */}
      <div className="scratch-hero">
        <div className="scratch-hero-copy">
          <div className="scratch-eyebrow">Result Access · Admin</div>
          <h2>Student Scratch Cards</h2>
          <p>
            Print-ready result PIN cards branded for {SCHOOL.name}. Click any
            card to select it, preview it, or export a print-ready PDF.
          </p>
        </div>
        <div className="scratch-hero-meta">
          <div className="scratch-hero-badge">
            <FiCreditCard />
            <span>
              <b>{students.length}</b> cards loaded
            </span>
          </div>
          {(sessionInfo.term || sessionInfo.session) && (
            <div className="scratch-hero-session">
              {[sessionInfo.term, sessionInfo.session].filter(Boolean).join(" · ")}
            </div>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="scratch-toolbar">
        <div className="scratch-search">
          <FiSearch />
          <Form.Control
            type="text"
            size="sm"
            placeholder="Search by name, class or PIN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="scratch-toolbar-actions">
          <button
            type="button"
            className="scratch-btn scratch-btn-ghost"
            onClick={toggleAllVisible}
            disabled={!visibleStudents.length}
          >
            {allVisibleSelected ? (
              <>
                <FiCheck /> Clear shown
              </>
            ) : (
              "Select all shown"
            )}
          </button>

          {selectedList.length > 0 && (
            <button
              type="button"
              className="scratch-btn scratch-btn-ghost"
              onClick={clearSelection}
            >
              Clear all
            </button>
          )}

          <button
            type="button"
            className="scratch-btn scratch-btn-outline"
            disabled={busyPdf || selectedList.length === 0}
            onClick={handleDownloadSelectedPdf}
          >
            {busyPdf ? <Spinner size="sm" animation="border" /> : <FiDownload />}
            Download selected ({selectedList.length})
          </button>

          <button
            type="button"
            className="scratch-btn scratch-btn-primary"
            disabled={busyPdf || visibleStudents.length === 0}
            onClick={handleDownloadAllPdf}
          >
            {busyPdf ? <Spinner size="sm" animation="border" /> : <FiPrinter />}
            Download all ({visibleStudents.length})
          </button>
        </div>
      </div>

      {/* Cards */}
      {visibleStudents.length === 0 ? (
        <div className="scratch-empty">
          {students.length === 0 ? (
            <>
              <b>No students loaded yet.</b>
              <div className="mt-1">Pull the first page of students to begin.</div>
            </>
          ) : (
            <>
              <b>No cards match “{searchTerm}”.</b>
              <div className="mt-1">Try a different name, class or PIN.</div>
            </>
          )}
        </div>
      ) : (
        <div className="scratch-grid">
          {visibleStudents.map((s) => {
            const isSel = !!selected[s.id];
            return (
              <div
                key={s.id}
                className={"scratch-tile" + (isSel ? " selected" : "")}
              >
                <div
                  className="scratch-select-surface"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  aria-label={`Select scratch card for ${s.name}`}
                  onClick={() => toggle(s.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggle(s.id);
                    }
                  }}
                >
                  <div className="scratch-thumb">
                    <div className="scratch-thumb-inner">
                      <ScratchCardFront
                        s={s}
                        session={sessionInfo.session}
                        term={sessionInfo.term}
                      />
                    </div>
                  </div>
                </div>

                <div className="scratch-tile-actions">
                  <button
                    type="button"
                    className={"scratch-select-state" + (isSel ? " on" : "")}
                    aria-pressed={isSel}
                    onClick={() => toggle(s.id)}
                  >
                    {isSel ? (
                      <>
                        <FiCheck /> Selected
                      </>
                    ) : (
                      "Click card to select"
                    )}
                  </button>

                  <div className="scratch-tile-buttons">
                    <button
                      type="button"
                      className="scratch-icon-btn"
                      title="Preview card"
                      aria-label={`Preview scratch card for ${s.name}`}
                      onClick={() => setPreview(s)}
                    >
                      <FiEye />
                    </button>
                    <button
                      type="button"
                      className="scratch-icon-btn"
                      title="Download this card as PDF"
                      aria-label={`Download scratch card for ${s.name}`}
                      disabled={busyPdf}
                      onClick={() => downloadScratchPdf([s], "single")}
                    >
                      <FiDownload />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Load more */}
      {hasMore && (
        <div className="scratch-loadmore">
          {loadingMore ? (
            <Spinner animation="border" size="sm" />
          ) : (
            <button
              type="button"
              className="scratch-btn scratch-btn-outline"
              onClick={() => loadPage(page + 1)}
            >
              Load more students
            </button>
          )}
        </div>
      )}

      {!hasMore && students.length > 0 && (
        <div className="scratch-loadmore text-muted small">
          All {students.length} loaded students are shown.
        </div>
      )}

      {/* Preview */}
      <Modal
        show={!!preview}
        onHide={() => setPreview(null)}
        size="xl"
        centered
      >
        {preview && (
          <>
            <Modal.Header closeButton>
              <Modal.Title style={{ fontSize: 18 }}>
                Scratch Card Preview — {preview.name}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body
              style={{ background: "#eef3ea", overflowX: "auto" }}
            >
              <div className="scratch-preview-stage">
                <div className="scratch-preview-scale">
                  <ScratchCardFront
                    s={preview}
                    session={sessionInfo.session}
                    term={sessionInfo.term}
                  />
                </div>
              </div>
            </Modal.Body>
            <Modal.Footer className="justify-content-between">
              <span className="text-muted small">
                85.6 × 54 mm · print-ready landscape
              </span>
              <Button
                variant="success"
                size="sm"
                disabled={busyPdf}
                onClick={() => downloadScratchPdf([preview], "single")}
              >
                {busyPdf ? (
                  <Spinner size="sm" animation="border" />
                ) : (
                  "Download PDF"
                )}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>

      {/* Hidden full-size cards used by html2canvas */}
      <div
        style={{ position: "fixed", left: -10000, top: 0, pointerEvents: "none" }}
        aria-hidden="true"
      >
        {students.map((s) => (
          <ScratchCardFront
            key={s.id}
            s={s}
            session={sessionInfo.session}
            term={sessionInfo.term}
            ref={(el) => {
              if (el) exportRefs.current[String(s.id)] = el;
            }}
          />
        ))}
      </div>
    </Container>
  );
};

export default ScratchCards;
