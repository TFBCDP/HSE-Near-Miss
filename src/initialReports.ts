import { SafetyReport } from "./types";

export const INITIAL_REPORTS: SafetyReport[] = [
  {
    id: "REP-2026-001",
    type: "near_miss",
    title: "Exposed live wiring in Tower A level 3 corridor",
    description: "During morning rounds, found active temporary power cables dangling with frayed outer insulation in Tower A (3rd Floor Corridor). Cable is sparking occasionally on the metallic drywall studs. Water collection due to concrete curing is also nearby.",
    location: "Riyadh Square Complex - Tower A (Floor 3)",
    declaredCategory: "Electrical",
    timestamp: "2026-05-25T07:15:00Z",
    status: "Investigating",
    riskLevel: "High",
    reporterName: "Ali Jaber (Site Cable Assistant)",
    reporterPhone: "+966 55 123 4567",
    assignedInspector: "Supervisor tfbc.hse@gmail.com",
    inspectorNotes: "Assigned standby watchman. Initiated prompt electrical isolation request to Subcontractor electrician lead.",
    aiAnalysis: {
      riskLevel: "High",
      aiCategory: "Electrical",
      summary: "Exposed live temporary cabling directly in contact with conductive drywall studs and adjacent curing water pools, presenting severe shock, electrocution, and contact hazard.",
      immediateActions: [
        "Isolate power immediately source at the Level 3 temporary distribution sub-board (DB).",
        "Erect hazard warning banners and lock down access to Level 3 corridor.",
        "Inspect and seal all adjacent pooling water outlets."
      ],
      longTermActions: [
        "Enforce weekly certified insulation tests for all flexible cables on construction paths.",
        "Refresher toolbox training for temporary power routing teams on protective wire conduits."
      ],
      oshaReference: "OSHA 1926.403 (b)(2) - Suitability and protection of electrical conductors.",
      isSimulated: false,
      analyzedAt: "2026-05-25T07:22:15Z"
    }
  },
  {
    id: "REP-2026-002",
    type: "near_miss",
    title: "Slippery wet hydraulic oil pool on warehouse platform",
    description: "A major hydraulic leak occurred on the heavy forklift loader nearby. A puddle of yellow hydraulic fluid is left unattended across the main pedestrian loading bay ramp. A worker slipped but caught himself on the container handle before falling.",
    location: "Trans Fast Logistics Depot - Cargo Area B",
    declaredCategory: "Slips-Trips-Falls",
    timestamp: "2026-05-24T14:30:00Z",
    status: "Resolved",
    riskLevel: "Medium",
    reporterName: "Samuel Nwosu (Forklift Operator)",
    reporterPhone: "+966 50 987 6543",
    assignedInspector: "tfbc.hse@gmail.com",
    inspectorNotes: "Industrial sweeping dust applied, area cordoned and fully dry-mopped. Hydraulic seals on the forklift loader replaced.",
    aiAnalysis: {
      riskLevel: "Medium",
      aiCategory: "Slips-Trips-Falls",
      summary: "Undocumented heavy mechanical fluid leak creating active traction loss risk on primary shared pedestrian/vehicular egress pathway.",
      immediateActions: [
        "Apply specialized absorbent sweep granules immediately on the oil slick.",
        "Post 'Slippery Slope / Slips Hazards' banners 10 meters before the runway ramp."
      ],
      longTermActions: [
        "Implement a 'Daily Pre-Start Leak Sheet' for all forklift machinery.",
        "Update loading zone design to capture minor industrial fluids via integrated drainage interceptors."
      ],
      oshaReference: "OSHA 1926.25(a) - Keeping aisles and passageways clear and safe.",
      isSimulated: false,
      analyzedAt: "2026-05-24T14:38:00Z"
    }
  },
  {
    id: "REP-2026-003",
    type: "complaint",
    title: "Cracked hydration cooler / Lack of clean ice supply on Block B",
    description: "The potable hydration drinking station on Block B has a major crack in the container wall. It is leaking, so water is warming up very quickly under the afternoon heat. Also, the ice dispenser is constantly empty. Heat exhaustion risk is high.",
    location: "Avenue District Expansion - Block B Mess Shed",
    declaredCategory: "Sanitation/Hygiene",
    timestamp: "2026-05-26T04:10:00Z",
    status: "New",
    riskLevel: "Medium",
    reporterName: "Anonymous",
    assignedInspector: "Pending Assignment",
    aiAnalysis: {
      riskLevel: "Medium",
      aiCategory: "Other Welfare",
      summary: "Inoperable hydration cooling system operating in high-ambient exterior zones (~42°C) raising immediate risk of physical fatigue, heat stress, and severe worker dehydration.",
      immediateActions: [
        "Deploy 3 auxiliary clean packed ice chest coolers to the Block B rest shed immediately.",
        "Order immediate container replacement and flush the supply line to assure sterile feed."
      ],
      longTermActions: [
        "Deploy shade temperature tracking. Plan double ice replenishment schedules across high-temperature shifts.",
        "Install secure, solid permanent stainless steel drinking pillars with shaded overhead roof frames."
      ],
      oshaReference: "OSHA 1926.51(a) - Potable water supply and temperature suitability guidelines.",
      isSimulated: false,
      analyzedAt: "2026-05-26T04:30:00Z"
    }
  },
  {
    id: "REP-2026-004",
    type: "near_miss",
    title: "Inadequate scaffolding handrails at heights of 12 meters",
    description: "Subcontractor scaffolding crew erected a platform on Tower B external facade without fixing the mandatory mid-rails and toe-boards. Personnel are active on the platform installing aluminum windows without harness tie-offs.",
    location: "Riyadh Square Complex - Retail Wing External",
    declaredCategory: "Working at Height",
    timestamp: "2026-05-23T09:40:00Z",
    status: "Action Taken",
    riskLevel: "Critical",
    reporterName: "Hassan Al-Saeed (HSE Officer)",
    reporterPhone: "+966 56 444 8899",
    assignedInspector: "tfbc.hse@gmail.com",
    inspectorNotes: "Issued Red Tag immediately. Work halted. Scaffolding contractor ordered to fix missing toe-boards and intermediate safety rails.",
    aiAnalysis: {
      riskLevel: "Critical",
      aiCategory: "Working at Height",
      summary: "Working at elevations above 10m without guardrails and without personal fall arrest systems configured. Extremely high risk of lethal falls.",
      immediateActions: [
        "Issue an immediate 'Stop Work Directive' across Sector B facade.",
        "Restrict access to scaffolding using physical security locks or red warning tags.",
        "Require safety harness verification checks before re-boarding."
      ],
      longTermActions: [
        "Impose high non-compliance penalties on scaffolding subcontractors.",
        "Implement daily morning Scaffold Tag inspection certification logs ('Green Tag' boards)."
      ],
      oshaReference: "OSHA 1926.451(g) - Scaffolding Fall protection requirements.",
      isSimulated: false,
      analyzedAt: "2026-05-23T09:48:12Z"
    }
  }
];
