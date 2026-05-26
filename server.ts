import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up JSON body limits to handle image uploads cleanly
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Lazy initializer for Google GenAI to handle missing API keys gracefully
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("[HSE Portal] WARNING: GEMINI_API_KEY is not defined. AI safety assessment will run in offline evaluation mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// AI Safety Inspection API
app.post("/api/analyze-report", async (req, res) => {
  const { type, description, location, category, image } = req.body;

  if (!description) {
    return res.status(400).json({ error: "Description is required for report analysis" });
  }

  // If the API key is not set or placeholder, provide a highly convincing standard fallback evaluation
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.includes("MOCK_KEY")) {
    console.log("[HSE Portal] GEMINI_API_KEY is missing/placeholder. Returning simulated professional HSE evaluation.");
    
    // Simulate smart analysis based on terms
    const lowerDesc = description.toLowerCase();
    let riskLevel = "Medium";
    let aiCategory = category || "Other Welfare";
    let summary = "HSE report regarding " + (category || "site conditions") + " at " + (location || "unspecified site location") + ".";
    let immediateActions = ["Secure the immediate vicinity with safety cones or barricades.", "Inform the site HSE supervisor immediately."];
    let longTermActions = ["Conduct toolbox talk on correct procedures of safe operations.", "Incorporate this observation into the weekly safety review list."];
    let oshaReference = "OSHA Standard 1926 General Construction Safety";

    if (lowerDesc.includes("wire") || lowerDesc.includes("cable") || lowerDesc.includes("electric") || lowerDesc.includes("shock")) {
      riskLevel = "High";
      aiCategory = "Electrical";
      summary = "Exposed electrical cable or shock hazard flagged on site, presenting high risk of electrocution.";
      immediateActions = [
        "Isolate power immediately source at the main distribution board (DB).",
        "Place warning signs and restrict entry to authorized electricians only.",
        "Use Lockout/Tagout (LOTO) protocols until wiring is certified safe."
      ];
      longTermActions = [
        "Audit site distribution boards & cabling insulation integrity.",
        "Implement a regular inspection program for all temporary electrical power installs across the project."
      ];
      oshaReference = "OSHA 1926.403 - General electrical safety requirements for construction sites.";
    } else if (lowerDesc.includes("slip") || lowerDesc.includes("trip") || lowerDesc.includes("fall") || lowerDesc.includes("water") || lowerDesc.includes("leak") || lowerDesc.includes("oil")) {
      riskLevel = "Medium";
      aiCategory = "Slips-Trips-Falls";
      summary = "Liquid spill or housekeeping obstruction spotted on site walkways, creating slipping/tripping hazards.";
      immediateActions = [
        "Clean the spill immediately using appropriate absorption media or dry sweep.",
        "Install high-visibility 'Wet Floor' / 'Caution' signs immediately.",
        "Clear loose wiring, timber clutter, or tools off the pedestrian paths."
      ];
      longTermActions = [
        "Remind personnel of housekeeping policies (Clean-As-You-Go) during morning tool-box talks.",
        "Improve drainage planning or leak-capturing trays underneath active machinery."
      ];
      oshaReference = "OSHA 1926.25 - Housekeeping on active construction zones.";
    } else if (lowerDesc.includes("height") || lowerDesc.includes("scaffold") || lowerDesc.includes("ladder") || lowerDesc.includes("harness")) {
      riskLevel = "Critical";
      aiCategory = "Working at Height";
      summary = "Unsafe scaffolding structure or working at elevation without adequate fall protection measures.";
      immediateActions = [
        "Issue a Stop-Work notice for active work at heights in this section.",
        "Ensure full arrest harnesses are securely anchored to verified lifelines.",
        "Red-tag scaffold immediately to prevent further mounting until certified."
      ];
      longTermActions = [
        "Provide certified height training and scaffold-competent person reassessment.",
        "Conduct thorough inspection of passive and active safety nets, lifelines, and anchorage points."
      ];
      oshaReference = "OSHA 1926.501 - Fall Protection Duty guidelines.";
    } else if (lowerDesc.includes("helmet") || lowerDesc.includes("vest") || lowerDesc.includes("boot") || lowerDesc.includes("mask") || lowerDesc.includes("goggle") || lowerDesc.includes("ppe") || lowerDesc.includes("glasses")) {
      riskLevel = "Medium";
      aiCategory = "PPE Violation";
      summary = "Failure to wear mandatory Personal Protective Equipment (PPE) on active construction platform.";
      immediateActions = [
        "Direct the worker to step out of the active construction zone.",
        "Equip the worker immediately with correct PPE (Helmet, Safety Boots, High-Viz, or Eyewear).",
        "Verify standard worker compliance register."
      ];
      longTermActions = [
        "Enforce zero-tolerance safety policies with subcontractors.",
        "Increase site HSE PPE safety patrols and supply handy replacements at the entrance counter."
      ];
      oshaReference = "OSHA 1926.95 - Occupational personal protective standards.";
    }

    return res.json({
      riskLevel,
      aiCategory,
      summary,
      immediateActions,
      longTermActions,
      oshaReference,
      isSimulated: true
    });
  }

  try {
    const ai = getAiClient();
    
    // Process image if sent as base64
    const contents: any[] = [];
    
    if (image && image.includes("base64,")) {
      const parts = image.split("base64,");
      const mimeType = parts[0].split(":")[1].split(";")[0] || "image/png";
      const base64Data = parts[1];
      
      contents.push({
        inlineData: {
          mimeType: mimeType,
          data: base64Data
        }
      });
    }

    const reportPrompt = `
You are a world-class Health, Safety, and Environment (HSE) Senior Inspector and Auditor for "Trans Fast Contracting", a premier engineering and contracting firm.
Analyze the following safety-related report submitted by a site worker and return a professional structured HSE analysis.

Report details submitted:
- Report Type: ${type === "near_miss" ? "Near Miss (potential safety hazard or accident prevented)" : "Complaint/Grievance regarding site/facilities/equipment"}
- Declared Location: ${location || "Unknown"}
- Declared Safety Category: ${category || "General"}
- Worker Description: "${description}"

Evaluate the details (including analyzing the safety hazard in the photo if provided in the multi-part request).
Provide your expert assessment strictly in JSON formatting using the specified schema.

Identify:
1. Risk Level (One of: "Low", "Medium", "High", "Critical") based on potential severity and recurrence likelihood.
2. AI-classified category (Adjust to: "Electrical", "Slips-Trips-Falls", "Working at Height", "PPE Violation", "Chemical/Hazardous", "Equipment/Machinery", "Sanitation/Hygiene", "Other Welfare").
3. A concise summary of the safety hazard/issue (maximum 150 words).
4. Immediate Corrective Actions (ICA) - strict prompt steps for site engineers to do within 2 hours.
5. Long-term Preventive Actions (PLA) - structural steps for HSE managers to stop recurrence.
6. Reference of OSHA Construction Standards (OSHA 1926 series) or international safety standards that apply.
`;

    contents.push(reportPrompt);

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: contents.map(item => {
        if (typeof item === 'string') return { text: item };
        return item; // already a part format
      })},
      config: {
        systemInstruction: "You are the HSE Safety Officer AI for Trans Fast Contracting. Return professional, concise, actionable advice aligned with OSHA and international safety compliance.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: { 
              type: Type.STRING, 
              description: 'Must be "Low", "Medium", "High", or "Critical"' 
            },
            aiCategory: { 
              type: Type.STRING, 
              description: 'Must be one of "Electrical", "Slips-Trips-Falls", "Working at Height", "PPE Violation", "Chemical/Hazardous", "Equipment/Machinery", "Sanitation/Hygiene", "Other Welfare"' 
            },
            summary: { 
              type: Type.STRING, 
              description: 'A professional and accurate safety summary.' 
            },
            immediateActions: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING }, 
              description: 'List of immediate safety instructions.' 
            },
            longTermActions: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING }, 
              description: 'List of preventative structural interventions.' 
            },
            oshaReference: { 
              type: Type.STRING, 
              description: 'Reference code and name of relevant safety standards (e.g. OSHA 1926.xxx).' 
            }
          },
          required: ["riskLevel", "aiCategory", "summary", "immediateActions", "longTermActions", "oshaReference"]
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No text output received from Gemini API");
    }

    const analyzedResult = JSON.parse(textOutput.trim());
    return res.json({
      ...analyzedResult,
      isSimulated: false
    });

  } catch (error: any) {
    console.error("[HSE Portal] AI Analysis failure:", error);
    return res.status(500).json({ 
      error: "Failed to process Safety AI assessment. Please try again.", 
      details: error.message 
    });
  }
});

// Setup Vite Dev server or Production file serving
async function initializeVite() {
  if (process.env.NODE_ENV !== "production") {
    console.log("[HSE Portal] Starting Vite Development Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("[HSE Portal] Serving production static files from /dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    // In Express 4, match * for SPA routing
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[HSE Portal] Trans Fast Portal running at http://0.0.0.0:${PORT}`);
  });
}

initializeVite().catch((err) => {
  console.error("[HSE Portal] Failed to start server:", err);
  process.exit(1);
});
