"use client";

import React from "react";
import { ScratchCardFront } from "../../src/pages_components/ScratchCards";

const demos = [
  { id: 1024, name: "Chinedu Okafor", class: "Primary 5", token: "482916" },
  { id: 2087, name: "Aisha Mohammed", class: "JSS 2A", token: "739205" },
  { id: 3311, name: "Oluwaseun Adebayo", class: "SSS 3", token: "651874" },
];

export default function ScratchDemoPage() {
  return (
    <div style={{ minHeight: "100vh", background: "#eef3ea", padding: 30 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 26 }}>
        {demos.map((s) => (
          <ScratchCardFront
            key={s.id}
            s={s}
            session="2025/2026"
            term="First Term"
          />
        ))}
      </div>
    </div>
  );
}
