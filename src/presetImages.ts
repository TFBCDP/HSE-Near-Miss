// Preset high-contrast hazard graphics in raw Data URL format
export const PRESET_HARZARDS = [
  {
    id: "img_wires",
    title: "Exposed Temporary Cabling",
    category: "Electrical",
    description: "Frayed yellow industrial cables draping from temporary supply panel with live conductors exposed.",
    base64: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 150' fill='none'><rect width='200' height='150' rx='8' fill='%231e293b'/><rect x='10' y='10' width='180' height='130' rx='6' fill='%23334155'/><path d='M30 40 L50 80 Q60 100 80 80 T130 90 L160 50' stroke='%23eab308' stroke-width='4' stroke-linecap='round'/><path d='M50 80 L65 50' stroke='%23ef4444' stroke-width='3'/><path d='M110 85 L125 110' stroke='%233b82f6' stroke-width='3'/><circle cx='65' cy='50' r='5' fill='%23ef4444'/><circle cx='125' cy='110' r='5' fill='%233b82f6'/><path d='M65 50 L58 55 M65 50 L72 45 M125 110 L130 105 M125 110 L120 115' stroke='%23ffffff' stroke-width='2'/><path d='M80 80 L75 70 L85 65 L80 80' fill='%23eab308'/><text x='100' y='135' font-family='monospace' font-size='8' fill='%2394a3b8' text-anchor='middle'>[HAZARDOUS POWER CABLING]</text></svg>"
  },
  {
    id: "img_oil",
    title: "Hydraulic Oil Spill",
    category: "Slips-Trips-Falls",
    description: "Heavy machinery hydraulic cylinder oil puddle across a high-traffic site pedestrian access boarding ramp.",
    base64: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 150' fill='none'><rect width='200' height='150' rx='8' fill='%231a202c'/><path d='M20 120 L180 120' stroke='%234a5568' stroke-width='6'/><ellipse cx='100' cy='115' rx='60' ry='15' fill='%23b7791f' fill-opacity='0.7'/><ellipse cx='90' cy='113' rx='35' ry='8' fill='%23d69e2e' fill-opacity='0.9'/><path d='M150 70 L160 95 L140 95 Z' fill='%23dd6b20'/><text x='150' y='90' font-family='sans-serif' font-weight='bold' font-size='8' fill='white' text-anchor='middle'>!</text><text x='100' y='138' font-family='monospace' font-size='8' fill='%23718096' text-anchor='middle'>[UNCONTAINED LIQUID SPILL]</text></svg>"
  },
  {
    id: "img_scaffold",
    title: "Unsafe Scaffold Height Zone",
    category: "Working at Height",
    description: "Industrial tubular steel scaffolding erected 4 tiers high with no safety double-guardrails or wooden kick-boards.",
    base64: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 150' fill='none'><rect width='200' height='150' rx='8' fill='%230f172a'/><line x1='50' y1='20' x2='50' y2='130' stroke='%2364748b' stroke-width='3'/><line x1='150' y1='20' x2='150' y2='130' stroke='%2364748b' stroke-width='3'/><line x1='50' y1='50' x2='150' y2='50' stroke='%2394a3b8' stroke-width='2'/><line x1='50' y1='90' x2='150' y2='90' stroke='%2394a3b8' stroke-width='2'/><line x1='50' y1='50' x2='150' y2='90' stroke='%2364748b' stroke-width='1'/><line x1='150' y1='50' x2='50' y2='90' stroke='%2364748b' stroke-width='1'/><circle cx='100' cy='40' r='6' fill='%23f43f5e'/><line x1='100' y1='46' x2='100' y2='60' stroke='%23f43f5e' stroke-width='2'/><line x1='100' y1='60' x2='90' y2='80' stroke='%23f43f5e' stroke-width='2'/><line x1='100' y1='60' x2='110' y2='80' stroke='%23f43f5e' stroke-width='2'/><text x='100' y='135' font-family='monospace' font-size='8' fill='%23475569' text-anchor='middle'>[HEAVY ELEVATION PLATFORM]</text></svg>"
  },
  {
    id: "img_hardhat",
    title: "Mandatory PPE Violation",
    category: "PPE Violation",
    description: "Worker operating core drilling tooling under an active crane load line without wearing a protective safety hard hat or protective eyewear.",
    base64: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 150' fill='none'><rect width='200' height='150' rx='8' fill='%23111827'/><circle cx='100' cy='80' r='30' stroke='%234b5563' stroke-width='3' fill='%23374151'/><path d='M80 65 Q100 45 120 65 Z' fill='%23f59e0b'/><path d='M75 65 Q100 60 125 65 L125 70 Q100 67 75 70 Z' fill='%23d97706'/><rect x='97' y='42' width='6' height='12' rx='1' fill='%23f59e0b'/><circle cx='88' cy='80' r='4' fill='%239ca3af'/><circle cx='112' cy='80' r='4' fill='%239ca3af'/><path d='M88 95 Q100 102 112 95' stroke='%23e5e7eb' stroke-width='2' stroke-linecap='round'/><path d='M50 30 L150 120 M150 30 L50 120' stroke='%23ef4444' stroke-width='4' stroke-linecap='round' stroke-opacity='0.85'/><text x='100' y='138' font-family='monospace' font-size='8' fill='%234b5563' text-anchor='middle'>[PPE COMPLIANCE AUDIT]</text></svg>"
  }
];
