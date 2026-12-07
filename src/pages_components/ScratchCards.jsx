"use client";

import React, { useEffect, useLayoutEffect, useState, useCallback, useMemo, useRef } from "react";
import { supabase } from "../supabaseClient.js";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Container, Row, Col, Card, Button, Form, Spinner, Modal, Nav } from "react-bootstrap";
import { fetchAuthRoles, isDev, isAdmin } from "../utils/authUtils";
import { Container as CssContainer, Row as CssRow, Col as CssCol } from "react-bootstrap";

// scratch card: landscape, credit-card size at 96dpi ≈ 1000 x 600 px;
// we render at 4× scale for PDF export, so the CSS pixel size stays fixed.
// Card dimensions: 85mm × 54mm (portrait) → landscape flips to 54mm × 85mm
// But the spec says "landscape" so we use 85mm width × 54mm height (horizontal card)
// At 96 dpi: 1mm ≈ 3.78px → 85mm × 3.78 ≈ 321px wide, 54mm × 3.78 ≈ 204px tall
// For PDF export we use jsPDF with format [54, 85.6] but landscape → [85.6, 54]
// However the spec mentions 3.5 x 2 inches → 89 × 51 mm at 300dpi; we keep the 85×54mm base.

// === Scratch card dimensions (landscape: width × height in mm) ===
const CARD_W = "85mm";   // width
const CARD_H = "54mm";   // height

const MM_PX = 96 / 25.4; // CSS pixels per millimetre (96dpi)

// Auto-fit name to one line within card width (landscape version)
function AutoFitNameLandscape({ text, maxMm = 4, minMm = 1.5 }) {
  const ref = useRef(null);
  const [px, setPx] = useState(maxMm * MM_PX);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !el.clientWidth) return;
    const maxPx = maxMm * MM_PX;
    const minPx = minMm * MM_PX;
    let size = maxPx;
    el.style.fontSize = `${size}px`;
    // shrink until it fits or hit floor
    while (el.clientWidth > 0 && el.scrollWidth > el.clientWidth && size > minPx) {
      size = Math.max(minPx, size - 0.2);
      el.style.fontSize = `${size}px`;
    }
    setPx(size);
  }, [text, maxMm, minMm]);

  return (
    <div
      ref={ref}
      style={{
        width: "100%",
        fontSize: `${px}px`,
        fontWeight: "bold",
        marginTop: "0.5mm",
        marginBottom: "0.2mm",
        textAlign: "center",
        whiteSpace: "nowrap",
        overflow: "hidden",
        lineHeight: 1.2,
      }}
    >
      {text}
    </div>
  );
}

// === Scratch card PIN input ===
function PinBox({ pin }) {
  return (
    <div style={{
      width: "100%",
      height: "30mm",
      background: "#fff",
      borderRadius: "2mm",
      padding: "2mm",
      marginTop: "1mm",
      boxSizing: "border-box",
      position: "relative",
      overflow: "hidden",
    }}>
      <span style={{
        position: "absolute",
        left: "2mm",
        top: "1mm",
        fontWeight: "bold",
        color: "#FF0000",
        fontSize: "24px",
      }}>
        PIN:
      </span>
      <span
        style={{
          position: "absolute",
          right: "2mm",
          top: "1mm",
          fontWeight: "bold",
          color: "#FF0000",
          fontSize: "24px",
        }}
      >
        {pin || "______"}
      </span>
    </div>
  );
}

// === Instructions list ===
function InstructionsList() {
  return (
    <div style={{
      marginTop: "1mm",
      paddingLeft: "2mm",
    }}>
      <div style={{
        fontWeight: "bold",
        color: "#FF0000",
        fontSize: "14px",
        marginBottom: "0.5mm",
        textTransform: "uppercase",
        letterSpacing: "0.5px",
      }}>
        HOW TO USE
      </div>
      <div style={{ fontStyle: "italic", fontSize: "12px", color: "#fff", lineHeight: 1.6 }}>
        1. Log On To: <span style={{ color: "#FFE600", fontWeight: "bold" }} style={{ whiteSpace: "nowrap" }}>&nbsp;www.student.jmischool.com</span><br />
        2. Click on Result<br />
        3. Enter the 6 digit pin<br />
        4. View &amp; Download your result.
      </div>
      <div style={{
        marginTop: "0.5mm",
        fontWeight: "bold",
        color: "#FFE600",
        fontSize: "12px",
        marginBottom: "0.3mm",
      }}>
        NOTE: This card is not transferrable, replaceable, One user only.
      </div>
      <div style={{ marginTop: "0.3mm", fontSize: "11px", color: "#fff" }}>
        Accessibility: 3 times login per term.
      </div>
    </div>
  );
}

// === Scratch card front component ===
function ScratchCardFront({ s }) {
  const pin = s.token || "______";

  return (
    <div style={{
      width: CARD_W,
      height: CARD_H,
      borderRadius: "2mm",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      fontFamily: "Arial, Helvetica, sans-serif",
      background: "#1A1A1A", // deep charcoal
      color: "#FFFFFF",
      position: "relative",
      margin: "0 auto",
    }}>
      // Header / school branding (top left, within the 60% left area)
      <div style={{
        padding: "1mm 1.5mm",
        display: "flex",
        alignItems: "flex-start",
        gap: "1mm",
        minHeight: "15mm",
      }}>
        // School logo placeholder
        <img
          src="/logo.png"
          alt="logo"
          crossOrigin="anonymous"
          style={{
            width: "8mm",
            height: "8mm",
            borderRadius: "4mm",
            objectFit: "cover",
            flexShrink: 0,
          }}
        />
        <div style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          width: "60%",
        }}>
          <div style={{
            fontWeight: "bold",
            fontSize: "14px",
            color: "#FFFFFF",
            textTransform: "uppercase",
            letterSpacing: "1px",
          }}>
            JESHURUN MONTESSORI INTERNATIONAL SCHOOL
          </div>
          <div style={{
            fontSize: "11px",
            color: "#B0B0B0",
            marginTop: "0.3mm",
          }}>
            Everlasting Grace Estate besides, Princess Favour Hotel, Atali, Rivers State.
          </div>
        </div>
      </div>

      // Main title
      <div style={{
        position: "absolute",
        top: "3mm",
        left: "50%",
        transform: "translateX(-50%)",
        fontWeight: "bold",
        fontSize: "20px",
        color: "#FF8C00", // orange highlight
        textTransform: "uppercase",
        letterSpacing: "2px",
        whiteSpace: "nowrap",
      }}>
        RESULT SCRATCH CARD
      </div>

      // PIN box (mid-left)
      <PinBox pin={pin} />

      // Instructions (bottom left)
      <div style={{
        marginTop: "2mm",
        paddingLeft: "2mm",
      }}>
        <div style={{
          fontWeight: "bold",
          color: "#FF0000",
          fontSize: "13px",
          textTransform: "uppercase",
          letterSpacing: "1px",
          marginBottom: "0.5mm",
        }}>
          HOW TO USE
        </div>
        <div style={{ fontStyle: "italic", fontSize: "11px", color: "#CCCCCC", lineHeight: 1.5 }}>
          1. Log On To: <span style={{ color: "#FFE600", fontWeight: "bold", whiteSpace: "nowrap" }}>&nbsp;www.student.jmischool.com</span><br />
          2. Click on Result<br />
          3. Enter the 6 digit pin<br />
          4. View &amp; Download your result.
        </div>
        <div style={{ marginTop: "0.5mm", fontWeight: "bold", color: "#FFE600", fontSize: "11px" }}>
          NOTE: This card is not transferrable, replaceable, One user only.
        </div>
        <div style={{ marginTop: "0.3mm", fontSize: "10px", color: "#FFFFFF" }}>
          Accessibility: 3 times login per term.
        </div>
      </div>
    </div>
  );
}

// === Staff card front (not used, kept for structure consistency) ===
function StaffScratchCardFront({ s }) {
  return null;
}

// === Build a single PDF for the given students ===
const downloadScratchPdf = async (list) => {
  if (list.length === 0) {
    toast.warn("No cards selected");
    return;
  }
  setBusyPdf(true);
  try {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas"),
      import("jspdf"),
    ]);
    // Landscape format: width > height. Format [54, 85.6] is portrait;
    // for landscape we use [85.6, 54] but jsPDF expects [width, height].
    // Our card is 85mm × 54mm landscape → width=85, height=54
    const doc = new jsPDF({ unit: "mm", format: [85.6, 54] });
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      const nodes = exportRefs.current[String(s.id)];
      if (!nodes || !nodes.front) continue;
      if (i > 0) doc.addPage([85.6, 54], "landscape");
      const canvas = await html2canvas(nodes.front, { scale: 4, useCORS: true, backgroundColor: "#1A1A1A" });
      const img = canvas.toDataURL("image/png");
      doc.addImage(img, "PNG", 0, 0, 85.6, 54);
    }
    const fname = list.length === 1 ? `ScratchCard-${list[0].name}.pdf` : `scratch-cards-${list.length}.pdf`;
    doc.save(fname);
    toast.success("PDF downloaded");
  } catch (e) {
    console.error(e);
    toast.error("PDF generation failed: " + e.message);
  } finally {
    setBusyPdf(false);
  }
};

const ScratchCards = () => {
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState({ adminEmails: [], teacherEmails: [], devEmails: [] });
  const [ready, setReady] = useState(false);

  const [students, setStudents] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [qrMap, setQrMap] = useState({});
  const [frameMap, setFrameMap] = useState({});

  const [selected, setSelected] = useState({});
  const [preview, setPreview] = useState(null);
  const [busyPdf, setBusyPdf] = useState(false);

  const exportRefs = useRef({});

  const email = user?.user_metadata?.email;
  // Requirement: scratch cards visible only to dev auth (super admin)
  const allowed = isDev(email, roles.devEmails);

  useEffect(() => {
    const init = async () => {
      try {
        const { data: { user: cu } } = await supabase.auth.getUser();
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

  useEffect(() => {
    if (!allowed) return;
    const loadPage = async (p) => {
      setLoadingMore(true);
      try {
        const { data, error } = await supabase
          .from("jmis_student")
          .select("id, name, class, sex, token, passport")
          .order("id")
          .range(p * 50, p * 50 + 49);
        if (error) throw error;
        const rows = data || [];
        setStudents((prev) => (p === 0 ? rows : [...prev, ...rows]));
        setHasMore(rows.length === 50);
        setPage(p);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load students: " + e.message);
      } finally {
        setLoadingMore(false);
      }
    };
    loadPage(0);
  }, [allowed]);

  // Generate QR codes for selected students (token data)
  const generateQrs = useCallback(async (rows) => {
    try {
      const QRCode = (await import("qrcode")).default || (await import("qrcode"));
      const entries = await Promise.all(
        rows.map(async (s) => {
          const payload = JSON.stringify({ sid: s.id, name: s.name, token: s.token });
          const url = await QRCode.toDataURL(payload, { margin: 1, width: 800 });
          return [String(s.id), url];
        })
      );
      setQrMap((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
    } catch (e) {
      console.error("QR generation failed:", e);
      toast.error("Failed to generate QR codes");
    }
  }, []);

  useEffect(() => {
    if (students.length && Object.keys(qrMap).length === 0) generateQrs(students);
  }, [students, generateQrs, Object.keys(qrMap).length]);

  // Visible students after search
  const visibleStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return q ? students.filter((s) => (s.name || "").toLowerCase().includes(q)) : students;
  }, [students, searchTerm]);

  // Selected list
  const selectedList = useMemo(() => visibleStudents.filter((s) => selected[s.id]), [visibleStudents, selected]);

  // PDF download
  const handleDownloadPdf = async () => {
    if (selectedList.length === 0) {
      toast.warn("No cards selected");
      return;
    }
    await downloadScratchPdf(selectedList);
  };

  // Download all
  const handleDownloadAllPdf = async () => {
    if (visibleStudents.length === 0) {
      toast.warn("No students to export");
      return;
    }
    await downloadScratchPdf(visibleStudents);
  };

  if (!ready) return <div className="p-5 text-center"><Spinner animation="border" /></div>;
  if (!allowed) {
    return (
      <div className="p-5 text-center">
        <h4>Access denied</h4>
        <p className="text-muted">This page is reserved for developer/auth administrator accounts.</p>
      </div>
    );
  }

  return (
    <Container className="py-4" style={{ maxWidth: 1200 }}>
      <ToastContainer />
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h3 className="mb-0">Student Scratch Cards</h3>
          <span className="text-muted">
            {students.length} students available
          </span>
        </div>
        <div className="d-flex gap-2 flex-wrap align-items-center">
          <Form.Control
            type="text"
            size="sm"
            placeholder="Search student by name..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); }}
            style={{ width: 220 }}
          />
          <Button variant="outline-primary" size="sm" onClick={() => setSelected(Object.fromEntries(visibleStudents.map(s => [s.id, true])))}>Select All</Button>
          <Button variant="outline-secondary" size="sm" disabled={busyPdf || selectedList.length === 0} onClick={handleDownloadPdf}>
            {busyPdf ? <Spinner size="sm" animation="border" /> : `Download Selected (${selectedList.length})`}
          </Button>
          <Button variant="primary" size="sm" disabled={busyPdf} onClick={handleDownloadAllPdf}>
            Download All ({visibleStudents.length})
          </Button>
        </div>
      </div>

      <Row xs={2} md={3} lg={4} className="g-3">
        {visibleStudents.map((s) => (
          <Col key={s.id} style={{ marginBottom: "20px" }}>
            <Card
              className="text-center"
              style={{
                width: "100%",
                borderRadius: "4px",
                overflow: "hidden",
                //: selected[s.id]
                //   ? { borderColor: "#198754", boxShadow: "0 0 0 2px rgba(25, 135, 84, 0.25)" }
                //   : undefined
              }}
            >
              <Card.Body style={{ padding: 10 }}>
                <div
                  style={{
                    position: "relative",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ width: CARD_W, height: CARD_H, margin: "0 auto", overflow: "hidden" }}>
                    <div style={{ position: "relative", width: "100%", height: "100%" }}>
                      {/* Scratch card front - landscape */}
                      <ScratchCardFront s={s} />
                    </div>
                  </div>
                  {/* Select overlay */}
                  <Form.Check
                    type="checkbox"
                    className={"scratch-select-check" + (selected[s.id] ? " checked" : "")}
                    checked={!!selected[s.id]}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => toggle(s.id)}
                    label="Select"
                  />
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Pagination */}
      {hasMore && !loadingMore && (
        <div className="text-center py-3">
          <Button variant="outline-secondary" size="sm" onClick={() => loadPage(page + 1)}>
            Load More Students
          </Button>
        </div>
      )}

      {/* Preview modal */}
      <Modal show={!!preview} onHide={() => setPreview(null)} size="xl" centered>
        {preview && (() => {
          const PF = ScratchCardFront;
          return (
            <>
              <Modal.Header closeButton>
                <Modal.Title style={{ fontSize: 18 }}>Scratch Card Preview — {preview.name}</Modal.Title>
              </Modal.Header>
              <Modal.Body style={{ background: "#f0f2f5", overflowX: "auto" }}>
                <PF s={preview} />
              </Modal.Body>
              <Modal.Footer className="justify-content-between">
                <span className="text-muted small">Landscape scratch card · actual size</span>
                <Button variant="success" size="sm" disabled={busyPdf} onClick={() => downloadScratchPdf([preview])}>
                  {busyPdf ? <Spinner size="sm" animation="border" /> : "Download PDF"}
                </Button>
              </Modal.Footer>
            </>
          );
        })()}
      </Modal>

      {/* Hidden full-size nodes for html2canvas PDF export */}
      <div style={{ position: "fixed", left: -9999, top: 0, height: 0, width: 0, overflow: "hidden" }}>
        {students.map((s) => (
          <div key={s.id} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0 }}>
            <ScratchCardFront s={s} ref={(el) => { if (el) exportRefs.current[String(s.id)] = { ...(exportRefs.current[String(s.id)] || {}), front: el }; }} />
          </div>
        ))}
      </div>
    </Container>
  );
};

export default ScratchCards;