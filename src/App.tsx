import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  User,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Search,
  Filter,
  RefreshCw,
  X,
  Sparkles,
  Send,
  FileSpreadsheet,
  Plus,
  FileText,
  Check,
  ChevronRight,
  ArrowRight,
  ClipboardList,
  AlertCircle,
  HelpCircle,
  Camera,
  Download,
  Trash2,
  Info,
  Upload
} from "lucide-react";
import { SafetyReport, ReportType, SafetyCategory, ReportStatus, ReportRiskLevel } from "./types";
import { INITIAL_REPORTS } from "./initialReports";
import { PRESET_HARZARDS } from "./presetImages";

export default function App() {
  // -------------------------------------------------------------
  // REPORT DATABASE & CONFIGURATION
  // -------------------------------------------------------------
  const [reports, setReports] = useState<SafetyReport[]>(() => {
    const saved = localStorage.getItem("TRANSFAST_SAFETY_REPORTS");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error restoring reports database", e);
      }
    }
    return INITIAL_REPORTS;
  });

  useEffect(() => {
    localStorage.setItem("TRANSFAST_SAFETY_REPORTS", JSON.stringify(reports));
  }, [reports]);

  // View Personas: 'worker' for submission, 'hse' for inspector management
  const [currentView, setCurrentView] = useState<"worker" | "hse">("worker");

  // UTC Live Clock
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // -------------------------------------------------------------
  // WORKER REPORT CONTEXT & STATE
  // -------------------------------------------------------------
  const defaultReportDraft = {
    title: "",
    type: "near_miss" as ReportType,
    declaredCategory: "Electrical" as SafetyCategory,
    location: "Riyadh Square Complex - Tower A (Floor 3)",
    customLocation: "",
    description: "",
    reporterName: "",
    reporterPhone: "",
    isAnonymous: true,
    image: ""
  };

  const [formDraft, setFormDraft] = useState(defaultReportDraft);
  const [submitting, setSubmitting] = useState(false);
  const [successReportId, setSuccessReportId] = useState<string | null>(null);

  // Camera Capture Suite
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // -------------------------------------------------------------
  // HSE INSPECTOR VIEW: SEARCH / FILTERS & DETAILS
  // -------------------------------------------------------------
  const [selectedReportId, setSelectedReportId] = useState<string>(reports[0]?.id || "");
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | ReportType>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | SafetyCategory>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ReportStatus>("all");
  const [riskFilter, setRiskFilter] = useState<"all" | ReportRiskLevel | "Pending">("all");

  // AI Analyzing feedback status
  const [aiAnalyzingId, setAiAnalyzingId] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Active Selected Report
  const currentReport = reports.find((r) => r.id === selectedReportId) || reports[0];

  // -------------------------------------------------------------
  // CAMERA HANDLING METHODS
  // -------------------------------------------------------------
  const startCamera = async () => {
    setCameraActive(true);
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480, facingMode: "environment" } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.warn("Camera could not be accessed:", err);
      setCameraError(
        "Camera stream blocked/unsupported in preview. Please upload a file or use a ready-made Hazard Preset below."
      );
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/png");
        setFormDraft((prev) => ({ ...prev, image: dataUrl }));
      }
      stopCamera();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormDraft((prev) => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  // -------------------------------------------------------------
  // WORKER REPORT SUBMISSION
  // -------------------------------------------------------------
  const handleWorkerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDraft.description.trim() || !formDraft.title.trim()) {
      alert("Please provide both a summary title and a brief description.");
      return;
    }

    setSubmitting(true);
    const newId = `REP-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 900 + 100)}`;
    const finalLocation = formDraft.location === "Other / Custom Site" 
      ? formDraft.customLocation || "Custom Specified Site"
      : formDraft.location;

    const newReportItem: SafetyReport = {
      id: newId,
      type: formDraft.type,
      title: formDraft.title,
      description: formDraft.description,
      location: finalLocation,
      declaredCategory: formDraft.declaredCategory,
      image: formDraft.image || undefined,
      reporterName: formDraft.isAnonymous ? "Anonymous Site Personnel" : formDraft.reporterName || "Trans Fast Employee",
      reporterPhone: formDraft.isAnonymous ? undefined : formDraft.reporterPhone || undefined,
      timestamp: new Date().toISOString(),
      status: "New",
      riskLevel: "Pending",
      inspectorNotes: "",
      assignedInspector: "Pending Assignment"
    };

    // Auto-trigger analysis immediately on submission
    try {
      const response = await fetch("/api/analyze-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: newReportItem.type,
          description: newReportItem.description,
          location: newReportItem.location,
          category: newReportItem.declaredCategory,
          image: newReportItem.image
        })
      });

      if (response.ok) {
        const aiResult = await response.json();
        newReportItem.aiAnalysis = {
          riskLevel: aiResult.riskLevel,
          aiCategory: aiResult.aiCategory,
          summary: aiResult.summary,
          immediateActions: aiResult.immediateActions,
          longTermActions: aiResult.longTermActions,
          oshaReference: aiResult.oshaReference,
          isSimulated: aiResult.isSimulated || false,
          analyzedAt: new Date().toISOString()
        };
        // Auto-elevate risk level with AI classification
        newReportItem.riskLevel = aiResult.riskLevel;
      }
    } catch (analysisErr) {
      console.warn("Auto AI analysis skipped/failed on submission:", analysisErr);
    }

    // Add to reports pipeline
    setReports((prev) => [newReportItem, ...prev]);
    setSelectedReportId(newId);
    setSubmitting(false);
    setSuccessReportId(newId);
  };

  const resetWorkerForm = () => {
    setFormDraft(defaultReportDraft);
    setSuccessReportId(null);
  };

  // -------------------------------------------------------------
  // RUN DEEP AI AUDIT MANUALLY (FOR DETAILED INSPECTION SCREEN)
  // -------------------------------------------------------------
  const runAiAudit = async (reportId: string) => {
    const reportToAudit = reports.find((r) => r.id === reportId);
    if (!reportToAudit) return;

    setAiAnalyzingId(reportId);
    setAiError(null);

    try {
      const resp = await fetch("/api/analyze-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: reportToAudit.type,
          description: reportToAudit.description,
          location: reportToAudit.location,
          category: reportToAudit.declaredCategory,
          image: reportToAudit.image
        })
      });

      if (!resp.ok) {
        const errorData = await resp.json();
        throw new Error(errorData.error || "Failed server-side analytics extraction");
      }

      const aiResult = await resp.json();
      
      setReports((prev) =>
        prev.map((r) => {
          if (r.id === reportId) {
            return {
              ...r,
              riskLevel: aiResult.riskLevel,
              aiAnalysis: {
                riskLevel: aiResult.riskLevel,
                aiCategory: aiResult.aiCategory,
                summary: aiResult.summary,
                immediateActions: aiResult.immediateActions,
                longTermActions: aiResult.longTermActions,
                oshaReference: aiResult.oshaReference,
                isSimulated: aiResult.isSimulated || false,
                analyzedAt: new Date().toISOString()
              }
            };
          }
          return r;
        })
      );
    } catch (err: any) {
      console.error("AI auditing failure:", err);
      setAiError(err.message || "Connection to site safety AI engine timed out.");
    } finally {
      setAiAnalyzingId(null);
    }
  };

  // -------------------------------------------------------------
  // INSPECTOR UPDATE FIELD WORKFLOWS
  // -------------------------------------------------------------
  const updateReportStatus = (id: string, newStatus: ReportStatus) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
    );
  };

  const updateReportRisk = (id: string, newRisk: ReportRiskLevel) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, riskLevel: newRisk } : r))
    );
  };

  const updateInspectorNotes = (id: string, notes: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, inspectorNotes: notes } : r))
    );
  };

  const updateAssignedInspector = (id: string, inspector: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, assignedInspector: inspector } : r))
    );
  };

  const deleteReport = (id: string) => {
    if (confirm("Are you sure you want to dismiss and delete this safety report from registers?")) {
      const updated = reports.filter((r) => r.id !== id);
      setReports(updated);
      if (selectedReportId === id && updated.length > 0) {
        setSelectedReportId(updated[0].id);
      }
    }
  };

  // -------------------------------------------------------------
  // STATS & METRICS CALCULATIONS
  // -------------------------------------------------------------
  const totalReportsCount = reports.length;
  const nearMissCount = reports.filter((r) => r.type === "near_miss").length;
  const complaintCount = reports.filter((r) => r.type === "complaint").length;
  const resolvedCount = reports.filter((r) => r.status === "Resolved").length;
  const criticalCount = reports.filter((r) => r.riskLevel === "Critical").length;
  const highRiskCount = reports.filter((r) => r.riskLevel === "High").length;
  const openCount = reports.filter((r) => r.status !== "Resolved").length;

  // -------------------------------------------------------------
  // LIST FILTER LOGIC
  // -------------------------------------------------------------
  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === "all" || report.type === typeFilter;
    const matchesCategory =
      categoryFilter === "all" || report.declaredCategory === categoryFilter;
    const matchesStatus = statusFilter === "all" || report.status === statusFilter;
    const matchesRisk = riskFilter === "all" || report.riskLevel === riskFilter;

    return matchesSearch && matchesType && matchesCategory && matchesStatus && matchesRisk;
  });

  // Export Filtered Reports to CSV format
  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Type,Title,Location,Category,Date,Status,Risk Level,Reporter,Inspector Notes\n";

    filteredReports.forEach((r) => {
      const row = [
        r.id,
        r.type.toUpperCase(),
        `"${r.title.replace(/"/g, '""')}"`,
        `"${r.location.replace(/"/g, '""')}"`,
        r.declaredCategory,
        new Date(r.timestamp).toLocaleDateString(),
        r.status,
        r.riskLevel,
        `"${r.reporterName.replace(/"/g, '""')}"`,
        `"${(r.inspectorNotes || "").replace(/"/g, '""')}"`
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `TransFast_HSE_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper colors for statuses
  const getStatusBadgeStyles = (status: ReportStatus) => {
    switch (status) {
      case "New":
        return "bg-blue-50 text-blue-700 border border-blue-200";
      case "Under Review":
        return "bg-amber-50 text-amber-700 border border-amber-200";
      case "Investigating":
        return "bg-purple-50 text-purple-700 border border-purple-200";
      case "Action Taken":
        return "bg-teal-50 text-teal-700 border border-teal-200";
      case "Resolved":
        return "bg-emerald-50 text-emerald-700 border border-emerald-200";
      default:
        return "bg-gray-50 text-gray-700 border border-gray-200";
    }
  };

  // Helper colors for risks
  const getRiskBadgeStyles = (risk: ReportRiskLevel | "Pending") => {
    switch (risk) {
      case "Critical":
        return "bg-rose-600 text-white font-mono font-semibold ring-1 ring-rose-700 animate-pulse";
      case "High":
        return "bg-orange-500 text-white font-mono font-medium";
      case "Medium":
        return "bg-amber-500 text-slate-930 font-mono font-medium";
      case "Low":
        return "bg-emerald-500 text-white font-mono font-medium";
      case "Pending":
      default:
        return "bg-slate-300 text-slate-800 font-mono font-medium border border-slate-400 border-dashed animate-pulse";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-amber-500 selection:text-slate-900 flex flex-col antialiased">
      
      {/* -------------------------------------------------------------
          TOP HIGH-CONTRAST ENGINEERING BAR
          ------------------------------------------------------------- */}
      <header className="bg-slate-900 border-b border-amber-500 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo and Brand */}
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-amber-500 text-slate-950 rounded-lg shadow-inner flex items-center justify-center font-display font-black tracking-tighter shrink-0 select-none">
                TF
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-white font-display font-medium tracking-wide text-sm sm:text-base">
                    TRANS FAST CONTRACTING
                  </span>
                  <span className="hidden sm:inline-block px-1.5 py-0.5 bg-amber-500/10 text-amber-500 font-mono uppercase text-[9px] font-semibold border border-amber-500/30 rounded">
                    Site Inspector
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 tracking-tight leading-none uppercase">
                  Health, Safety & Environment Compliance Portal
                </p>
              </div>
            </div>

            {/* Live Clock HUD */}
            <div className="hidden md:flex items-center space-x-4 bg-slate-950 px-3 py-1.5 rounded border border-slate-800">
              <div className="flex items-center text-xs text-slate-400 font-mono space-x-2">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <span>UTC: {currentTime.toISOString().replace("T", " ").substring(0, 19)}</span>
              </div>
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
            </div>

            {/* Integrated Dual Persona Switcher */}
            <div className="flex bg-slate-800 p-1.5 rounded-lg border border-slate-700">
              <button
                id="persona-worker-btn"
                onClick={() => {
                  setCurrentView("worker");
                  setSuccessReportId(null);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all flex items-center space-x-1.5 ${
                  currentView === "worker"
                    ? "bg-amber-500 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-700/60"
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Worker Hub</span>
              </button>
              <button
                id="persona-hse-btn"
                onClick={() => setCurrentView("hse")}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all flex items-center space-x-1.5 ${
                  currentView === "hse"
                    ? "bg-amber-500 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-700/60"
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span className="relative">
                  HSE Controls
                  {reports.filter(r => r.status === "New").length > 0 && (
                    <span className="absolute -top-1 -right-2 w-1.5 h-1.5 bg-rose-500 rounded-full" />
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Safety Warning Info Belt */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 px-4 py-1.5 text-center font-mono text-[11px] font-bold tracking-tight uppercase flex items-center justify-center space-x-2 shadow-inner select-none">
        <AlertTriangle className="w-4 h-4 shrink-0 fill-current" />
        <span>Strict Zero Harm Site Directive: Report any Unsafe Acts, Near Misses, or Site Grievances immediately.</span>
        <AlertTriangle className="w-4 h-4 shrink-0 fill-current" />
      </div>

      <main className="grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* -------------------------------------------------------------
            VIEW 1: WORKER REPORT INTAKE FORM (Single-screen flow)
            ------------------------------------------------------------- */}
        {currentView === "worker" && (
          <div className="max-w-2xl mx-auto">
            
            <AnimatePresence mode="wait">
              {!successReportId ? (
                <motion.div
                  key="reporting-form"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="bg-white rounded-xl shadow-xl border border-slate-200/80 overflow-hidden"
                >
                  {/* Banner Header */}
                  <div className="bg-slate-900 p-6 text-white border-b border-amber-500 flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-2xl font-bold tracking-tight">
                        Submit Safety Report
                      </h2>
                      <p className="text-slate-400 text-xs mt-0.5">
                        Trans Fast values worker vigilance and well-being. Reports can be anonymous.
                      </p>
                    </div>
                    <div className="bg-amber-500 text-slate-950 p-2 rounded-lg">
                      <Plus className="w-5 h-5 stroke-[2.5]" />
                    </div>
                  </div>

                  <form onSubmit={handleWorkerSubmit} className="p-6 space-y-5">
                    
                    {/* Report Type Selector */}
                    <div>
                      <label className="block text-slate-800 font-semibold text-xs uppercase tracking-wider mb-2">
                        1. What type of report are you submitting?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setFormDraft(prev => ({ ...prev, type: "near_miss" }))}
                          className={`p-3.5 rounded-lg border-2 flex flex-col items-center text-center transition-all ${
                            formDraft.type === "near_miss"
                              ? "border-amber-500 bg-amber-50/40 text-slate-900"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <ShieldAlert className={`w-6 h-6 mb-1.5 ${formDraft.type === "near_miss" ? "text-amber-600" : "text-slate-400"}`} />
                          <span className="font-bold text-sm">Near Miss / Threat</span>
                          <span className="text-[10px] text-slate-500 leading-tight mt-1">An almost-accident or hazardous condition spotted</span>
                        </button>
                        
                        <button
                          type="button"
                          onClick={() => setFormDraft(prev => ({ ...prev, type: "complaint" }))}
                          className={`p-3.5 rounded-lg border-2 flex flex-col items-center text-center transition-all ${
                            formDraft.type === "complaint"
                              ? "border-amber-500 bg-amber-50/40 text-slate-900"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <AlertCircle className={`w-6 h-6 mb-1.5 ${formDraft.type === "complaint" ? "text-amber-600" : "text-slate-400"}`} />
                          <span className="font-bold text-sm">Complain / Welfare</span>
                          <span className="text-[10px] text-slate-500 leading-tight mt-1">Grievance about equipment, hygiene, rest, or heat protection</span>
                        </button>
                      </div>
                    </div>

                    {/* Report Title */}
                    <div>
                      <label className="block text-slate-800 font-semibold text-xs uppercase tracking-wider mb-2">
                        2. Short Summary / Title
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dangerously exposed cable near Tower B generator"
                        value={formDraft.title}
                        onChange={(e) => setFormDraft(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all"
                      />
                    </div>

                    {/* Metadata Selection Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Safety Category */}
                      <div>
                        <label className="block text-slate-800 font-semibold text-xs uppercase tracking-wider mb-2">
                          Category
                        </label>
                        <select
                          value={formDraft.declaredCategory}
                          onChange={(e) => setFormDraft(prev => ({ ...prev, declaredCategory: e.target.value as SafetyCategory }))}
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/70"
                        >
                          <option value="Electrical">⚡ Electrical Hazards</option>
                          <option value="Slips-Trips-Falls">🚧 Slips, Trips & Falls</option>
                          <option value="Working at Height">🪜 Working at Height</option>
                          <option value="PPE Violation">👷 PPE Violation</option>
                          <option value="Chemical/Hazardous">🧪 Chemical / Hazardous</option>
                          <option value="Equipment/Machinery">⚙️ Equipment & Machinery</option>
                          <option value="Sanitation/Hygiene">💧 Sanitation & Hygiene</option>
                          <option value="Other Welfare">📦 Other / General Welfare</option>
                        </select>
                      </div>

                      {/* Location dropdown */}
                      <div>
                        <label className="block text-slate-800 font-semibold text-xs uppercase tracking-wider mb-2">
                          Site Location
                        </label>
                        <select
                          value={formDraft.location}
                          onChange={(e) => setFormDraft(prev => ({ ...prev, location: e.target.value }))}
                          className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/70"
                        >
                          <option value="Riyadh Square Complex - Tower A (Floor 3)">Riyadh Square Complex - Tower A</option>
                          <option value="Riyadh Square Complex - Retail Wing External">Riyadh Square - Retail Wing</option>
                          <option value="Trans Fast Logistics Depot - Cargo Area B">Logistics Depot - Cargo Area B</option>
                          <option value="Avenue District Expansion - Block B Mess Shed">Avenue District - Block B</option>
                          <option value="Jeddah Boulevard Site Tower 1">Jeddah Boulevard Tower 1</option>
                          <option value="Other / Custom Site">Other / Custom Location</option>
                        </select>
                      </div>
                    </div>

                    {/* Custom location text input (shown only if 'Other' selected) */}
                    {formDraft.location === "Other / Custom Site" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="bg-amber-500/5 p-3 rounded-lg border border-amber-500/20"
                      >
                        <label className="block text-slate-800 font-semibold text-[11px] uppercase tracking-wider mb-1.5">
                          Specify Custom Location Address/Shed
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Block C concrete laboratory floor"
                          value={formDraft.customLocation}
                          onChange={(e) => setFormDraft(prev => ({ ...prev, customLocation: e.target.value }))}
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 text-xs focus:ring-2 focus:ring-amber-500"
                        />
                      </motion.div>
                    )}

                    {/* Detailed description */}
                    <div>
                      <label className="block text-slate-800 font-semibold text-xs uppercase tracking-wider mb-2">
                        3. Description of hazard or issue
                      </label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Write dynamic details here. Highlight what went wrong, what machines or teams are involved, and what immediate containment was put in place."
                        value={formDraft.description}
                        onChange={(e) => setFormDraft(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all scrollbar-refined"
                      />
                    </div>

                    {/* Interactive camera capture and file selection suite */}
                    <div>
                      <label className="block text-slate-800 font-semibold text-xs uppercase tracking-wider mb-1.5">
                        4. Upload Evidence Image / Snapshot
                      </label>
                      
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col items-center">
                        <div className="flex flex-wrap items-center justify-center gap-3 w-full mb-3">
                          {/* Run direct video camera */}
                          {cameraActive ? (
                            <div className="flex flex-col items-center w-full">
                              <div className="relative rounded-lg overflow-hidden bg-slate-950 border border-slate-800 w-full max-w-sm aspect-video">
                                <video ref={videoRef} className="w-full h-full object-cover transform scale-x-[-1]" playsInline muted />
                                <div className="absolute bottom-2 left-0 right-0 flex justify-center space-x-2">
                                  <button
                                    type="button"
                                    onClick={capturePhoto}
                                    className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-full text-xs flex items-center space-x-1"
                                  >
                                    <Camera className="w-3.5 h-3.5" />
                                    <span>Snap Photo</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={stopCamera}
                                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-full text-xs"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={startCamera}
                                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 text-xs font-bold rounded-lg flex items-center space-x-2 transition-all shadow-sm"
                              >
                                <Camera className="w-4 h-4 shrink-0" />
                                <span>Take Photo with Camera</span>
                              </button>

                              <label className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg flex items-center space-x-2 transition-all cursor-pointer shadow-sm">
                                <Upload className="w-4 h-4 shrink-0" />
                                <span>Browse Device Files</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handleFileChange}
                                  className="hidden"
                                />
                              </label>
                            </>
                          )}
                        </div>

                        {/* Camera access feedback warnings */}
                        {cameraError && (
                          <div className="text-[10.5px] text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 mb-3 max-w-md text-center flex items-center space-x-1.5 leading-tight">
                            <Info className="w-4 h-4 text-amber-600 shrink-0" />
                            <span>{cameraError}</span>
                          </div>
                        )}

                        {/* Image Preview or empty state placeholder */}
                        {formDraft.image ? (
                          <div className="relative rounded-lg overflow-hidden border border-amber-300 shadow-sm w-full max-w-xs aspect-video bg-slate-900 group">
                            <img
                              src={formDraft.image}
                              alt="Captured evidence"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => setFormDraft(prev => ({ ...prev, image: "" }))}
                              className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 transition-all shadow"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                            <div className="absolute bottom-0 left-0 right-0 bg-slate-950/80 px-2 py-0.5 text-center text-[10px] text-amber-500 font-mono">
                              Evidence Upload Ready
                            </div>
                          </div>
                        ) : (
                          <div className="text-slate-400 text-xs p-3 text-center border-2 border-dashed border-slate-200 rounded-lg w-full max-w-sm flex flex-col items-center justify-center py-6 select-none bg-white">
                            <Upload className="w-7 h-7 stroke-1 text-slate-300 mb-1" />
                            <span>No incident photo configured.</span>
                            <span className="text-[10px] text-slate-400 mt-0.5">Pick standard camera, file, or simulation presets below.</span>
                          </div>
                        )}
                      </div>

                      {/* SIMULATION PRESET BAR */}
                      <div className="mt-3 bg-slate-100 p-3 rounded-xl border border-slate-200">
                        <span className="block text-[10.5px] font-mono font-bold text-slate-600 uppercase mb-2 tracking-wide flex items-center">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500 mr-1 animate-spin" />
                          Or Pre-fill with Hazard Simulation Presets:
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {PRESET_HARZARDS.map((preset) => (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                setFormDraft((prev) => ({
                                  ...prev,
                                  title: preset.title,
                                  declaredCategory: preset.category as SafetyCategory,
                                  description: preset.description,
                                  image: preset.base64
                                }));
                              }}
                              className="bg-white p-2 rounded-lg border border-slate-200 hover:border-amber-400 text-left transition-all hover:shadow-sm"
                            >
                              <div className="h-10 bg-slate-900 rounded overflow-hidden aspect-video relative flex items-center justify-center">
                                <img src={preset.base64} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                              <p className="font-bold text-[10px] text-slate-800 truncate mt-1">{preset.title}</p>
                              <p className="text-[8px] text-slate-400 font-mono">{preset.category}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Reporter context option */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="block text-slate-800 font-bold text-xs select-none">
                            Do you wish to submit anonymously?
                          </span>
                          <span className="text-[10.5px] text-slate-500">
                            Your email or identity won't be recorded on the reported HSE log.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormDraft(prev => ({ ...prev, isAnonymous: !prev.isAnonymous }))}
                          className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors ${
                            formDraft.isAnonymous ? "bg-amber-500 justify-end" : "bg-slate-300 justify-start"
                          }`}
                        >
                          <motion.div layout className="w-4 h-4 bg-white rounded-full shadow-md" />
                        </button>
                      </div>

                      {/* Explicit Credentials field if not anonymous */}
                      {!formDraft.isAnonymous && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-200"
                        >
                          <div>
                            <label className="block text-slate-700 text-[10px] font-bold uppercase mb-1">
                              Your Name / ID
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Jasem Al-Mutawa"
                              value={formDraft.reporterName}
                              onChange={(e) => setFormDraft(prev => ({ ...prev, reporterName: e.target.value }))}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-700 text-[10px] font-bold uppercase mb-1">
                              Contact Phone
                            </label>
                            <input
                              type="tel"
                              placeholder="e.g. +966 50 000 0000"
                              value={formDraft.reporterPhone}
                              onChange={(e) => setFormDraft(prev => ({ ...prev, reporterPhone: e.target.value }))}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                            />
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* Submit layout button */}
                    <div className="pt-4">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 px-4 bg-slate-900 border-b-4 border-slate-950 hover:bg-slate-850 active:translate-y-0.5 active:border-b-2 text-white font-bold rounded-lg text-sm flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg hover:shadow-xl hover:border-amber-400 disabled:opacity-50"
                      >
                        {submitting ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin text-amber-500" />
                            <span>Safeguarding Submission. Analyzing...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4 text-amber-400 shrink-0" />
                            <span>Transmit Safety Report to HSE Board</span>
                          </>
                        )}
                      </button>
                    </div>

                  </form>
                </motion.div>
              ) : (
                /* Success screen layout block */
                <motion.div
                  key="success-card"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-white rounded-2xl shadow-2xl border border-emerald-200 overflow-hidden text-center"
                >
                  <div className="bg-emerald-600 p-8 text-white flex flex-col items-center">
                    <div className="w-16 h-16 bg-white/20 border-2 border-white rounded-full flex items-center justify-center mb-3 animate-bounce">
                      <Check className="w-8 h-8 text-white stroke-[3.5]" />
                    </div>
                    <p className="font-mono text-xs uppercase tracking-widest text-emerald-200 font-semibold mb-1">
                      Transmission Success
                    </p>
                    <h3 className="font-display text-2xl font-bold">
                      Safety Record Registered
                    </h3>
                    <p className="text-emerald-100 text-xs mt-1.5 font-mono max-w-sm">
                      Official Trans Fast Hazard Tracking Code: {successReportId}
                    </p>
                  </div>

                  <div className="p-6 space-y-4">
                    <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">
                      Thank you for contributing to our goal of <strong>Zero Accidents</strong> in Trans Fast projects. 
                      Your report has been securely registered in the active safety logging queue of HSE Representative (<strong>tfbc.hse@gmail.com</strong>).
                    </p>

                    {/* Pre-Baked AI immediate diagnosis display in result */}
                    {reports.find(r => r.id === successReportId)?.aiAnalysis && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-left max-w-lg mx-auto">
                        <div className="flex items-center space-x-2 text-amber-900 font-bold text-xs uppercase tracking-wider mb-2">
                          <Sparkles className="w-4 h-4 text-amber-600 animate-pulse fill-current" />
                          <span>HSE Safety Copilot Initial Appraisal:</span>
                          <span className="ml-auto px-2 py-0.5 bg-rose-600 text-white rounded font-mono text-[9px]">
                            Risk: {reports.find(r => r.id === successReportId)?.aiAnalysis?.riskLevel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-800 leading-relaxed font-mono italic mb-2">
                          "{reports.find(r => r.id === successReportId)?.aiAnalysis?.summary}"
                        </p>
                        <div className="text-[10px] text-slate-600">
                          <span className="font-bold text-slate-900 block mb-1">AI Immediate Suggested Interventions:</span>
                          <ul className="list-disc list-inside space-y-0.5 pl-1 font-sans">
                            {reports.find(r => r.id === successReportId)?.aiAnalysis?.immediateActions.slice(0, 2).map((act, i) => (
                              <li key={i} className="truncate">{act}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                      <button
                        onClick={resetWorkerForm}
                        className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-all w-full sm:w-auto text-center cursor-pointer shadow"
                      >
                        Submit Another Site Incident
                      </button>
                      <button
                        onClick={() => {
                          setCurrentView("hse");
                          setSuccessReportId(null);
                          setSelectedReportId(successReportId || "");
                        }}
                        className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold transition-all w-full sm:w-auto text-center cursor-pointer shadow"
                      >
                        Track HSE Board State
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        )}

        {/* -------------------------------------------------------------
            VIEW 2: HSE REGULATOR COMMAND CENTER & DETAILS (Dual-panel desktop layout)
            ------------------------------------------------------------- */}
        {currentView === "hse" && (
          <div className="space-y-6">
            
            {/* INSPECTION METRICS BOARD */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-[10.5px] font-mono font-bold text-slate-500 uppercase tracking-widest block">Reports Count</span>
                  <p className="font-display font-extrabold text-2xl text-slate-900 mt-1">{totalReportsCount}</p>
                </div>
                <div className="text-[10px] text-slate-500 mt-2 font-mono flex items-center space-x-1 border-t pt-1.5">
                  <span className="text-amber-500 font-bold">&#9679;</span>
                  <span>{openCount} Open Issues</span>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-[10.5px] font-mono font-bold text-red-500 uppercase tracking-widest block">Critical Threats</span>
                  <p className="font-display font-extrabold text-2xl text-red-600 mt-1">{criticalCount}</p>
                </div>
                <div className="text-[10px] text-slate-500 mt-2 font-mono flex items-center space-x-1 border-t pt-1.5">
                  <span className="text-red-500 font-bold">&#9679;</span>
                  <span>Stop Work Action Needed</span>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-[10.5px] font-mono font-bold text-orange-500 uppercase tracking-widest block">Near Misses</span>
                  <p className="font-display font-extrabold text-2xl text-orange-600 mt-1">{nearMissCount}</p>
                </div>
                <div className="text-[10px] text-slate-500 mt-2 font-mono flex items-center space-x-1 border-t pt-1.5">
                  <span className="text-orange-500 font-bold">&#9679;</span>
                  <span>Incident Preventions</span>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-[10.5px] font-mono font-bold text-blue-500 uppercase tracking-widest block">Grievance / Comp</span>
                  <p className="font-display font-extrabold text-2xl text-blue-600 mt-1">{complaintCount}</p>
                </div>
                <div className="text-[10px] text-slate-500 mt-2 font-mono flex items-center space-x-1 border-t pt-1.5">
                  <span className="text-blue-500 font-bold">&#9679;</span>
                  <span>Personnel Welfare issues</span>
                </div>
              </div>

              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between col-span-2 md:col-span-1">
                <div>
                  <span className="text-[10.5px] font-mono font-bold text-emerald-500 uppercase tracking-widest block">Resolved Regs</span>
                  <p className="font-display font-extrabold text-2xl text-emerald-600 mt-1">{resolvedCount}</p>
                </div>
                <p className="text-[10px] text-slate-500 mt-2 font-mono border-t pt-1.5">
                  <strong>{totalReportsCount > 0 ? Math.round((resolvedCount / totalReportsCount) * 100) : 0}%</strong> Remediation Rate
                </p>
              </div>
            </div>

            {/* SELECTION CONTROL PANEL: DATABASE FEED + DETAILED INSPECTOR INTERACTION BAR */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* LEFT COLUMN: FILTERS AND LOGGED REPORTS FEED (5-cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
                  
                  {/* SEARCH SEARCH FEED PANEL */}
                  <div className="p-4 bg-slate-900 text-white border-b border-amber-500">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-display font-bold text-sm uppercase tracking-wider">Reports Pipeline</h3>
                        <p className="text-[10.5px] text-slate-400 font-mono">Trans Fast HSE Registers Office</p>
                      </div>
                      <button
                        onClick={exportToCSV}
                        className="py-1 px-2.5 bg-amber-500 text-slate-950 rounded font-mono text-[10.5px] font-bold flex items-center space-x-1 hover:bg-amber-600 transition-all select-none"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>Export CSV</span>
                      </button>
                    </div>

                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search Title, Location, ID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  {/* HIGH RESOLVED ADVANCED FILTERS SECTION */}
                  <div className="p-3 bg-slate-50 border-b border-slate-200 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9.5px] font-mono text-slate-500 uppercase font-bold tracking-wider mb-0.5">Type</label>
                        <select
                          value={typeFilter}
                          onChange={(e) => setTypeFilter(e.target.value as any)}
                          className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded text-slate-700"
                        >
                          <option value="all">📁 All Types</option>
                          <option value="near_miss">⚠️ Near Miss</option>
                          <option value="complaint">💬 Complaints</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9.5px] font-mono text-slate-500 uppercase font-bold tracking-wider mb-0.5">Risk Rating</label>
                        <select
                          value={riskFilter}
                          onChange={(e) => setRiskFilter(e.target.value as any)}
                          className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded text-slate-700"
                        >
                          <option value="all">🛡️ All Risks</option>
                          <option value="Critical">🚨 Critical</option>
                          <option value="High">🟠 High</option>
                          <option value="Medium">🟡 Medium</option>
                          <option value="Low">🟢 Low</option>
                          <option value="Pending">🕒 Pending</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9.5px] font-mono text-slate-500 uppercase font-bold tracking-wider mb-0.5">Remedy Status</label>
                        <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value as any)}
                          className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded text-slate-700"
                        >
                          <option value="all font-sans">🔄 All Statuses</option>
                          <option value="New">New</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Investigating">Investigating</option>
                          <option value="Action Taken">Action Taken</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9.5px] font-mono text-slate-500 uppercase font-bold tracking-wider mb-0.5">Hazard Category</label>
                        <select
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value as any)}
                          className="w-full text-xs px-2 py-1.5 bg-white border border-slate-200 rounded text-slate-700 truncate"
                        >
                          <option value="all">📋 All Categories</option>
                          <option value="Electrical">⚡ Electrical</option>
                          <option value="Slips-Trips-Falls">🚧 Slips & Falls</option>
                          <option value="Working at Height">🪜 Height Safety</option>
                          <option value="PPE Violation">👷 PPE Audit</option>
                          <option value="Chemical/Hazardous">🧪 Chemical</option>
                          <option value="Equipment/Machinery">⚙️ Machinery</option>
                          <option value="Sanitation/Hygiene">💧 Hygiene</option>
                          <option value="Other Welfare">📦 Welfare</option>
                        </select>
                      </div>
                    </div>

                    {/* Reset button if filter is active */}
                    {(typeFilter !== "all" || categoryFilter !== "all" || statusFilter !== "all" || riskFilter !== "all" || searchQuery !== "") && (
                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => {
                            setTypeFilter("all");
                            setCategoryFilter("all");
                            setStatusFilter("all");
                            setRiskFilter("all");
                            setSearchQuery("");
                          }}
                          className="text-[9.5px] font-mono text-amber-600 hover:text-amber-800 font-bold flex items-center space-x-1"
                        >
                          <X className="w-3 h-3" />
                          <span>Reset Active Filters</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* LIST CONTAINER FEED */}
                  <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto scrollbar-refined bg-white">
                    {filteredReports.length === 0 ? (
                      <div className="p-8 text-center text-slate-400 font-mono text-xs select-none">
                        No matches correspond to the filtered credentials.
                      </div>
                    ) : (
                      filteredReports.map((report) => {
                        const isSelected = report.id === selectedReportId;
                        return (
                          <div
                            key={report.id}
                            onClick={() => setSelectedReportId(report.id)}
                            className={`p-3.5 text-left transition-all cursor-pointer relative ${
                              isSelected 
                                ? "bg-amber-500/10 border-l-4 border-amber-500 font-medium" 
                                : "hover:bg-slate-50 border-l-4 border-transparent"
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <span className="font-mono text-[10px] text-slate-400 font-bold">{report.id}</span>
                              <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${getRiskBadgeStyles(report.riskLevel)}`}>
                                {report.riskLevel}
                              </span>
                            </div>

                            <h4 className="font-bold text-slate-800 text-xs mt-1 truncate max-w-[280px]">
                              {report.title}
                            </h4>

                            <div className="flex items-center space-x-1.5 text-[10px] text-slate-500 mt-1.5">
                              <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                              <span className="truncate max-w-[220px]">{report.location}</span>
                            </div>

                            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100/60">
                              <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 font-medium rounded">
                                {report.declaredCategory}
                              </span>
                              <span className={`text-[10px] py-0.5 px-2 rounded-full font-semibold font-mono ${getStatusBadgeStyles(report.status)}`}>
                                {report.status}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: PROFESSIONAL DETAILED INSPECTION CARD VIEWER (7-cols) */}
              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  {currentReport ? (
                    <motion.div
                      key={currentReport.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.18 }}
                      className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden"
                    >
                      {/* Formal Audit Header */}
                      <div className="bg-slate-900 text-white p-5 border-b border-amber-500 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-mono text-[11px] font-bold text-amber-500 tracking-wider">
                            OFFICIAL AUDIT DOSSIER
                          </p>
                          <h3 className="font-display font-black text-lg text-white tracking-tight mt-0.5">
                            {currentReport.title}
                          </h3>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className={`text-xs px-2.5 py-1 rounded font-mono ${getRiskBadgeStyles(currentReport.riskLevel)}`}>
                            {currentReport.riskLevel} Risk
                          </span>
                          <button
                            onClick={() => deleteReport(currentReport.id)}
                            className="p-1.5 bg-red-950 hover:bg-red-900 border border-red-800 rounded text-red-400 hover:text-red-300 transition-all"
                            title="Dismiss Report"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Main Scrollable Core */}
                      <div className="p-6 space-y-6">
                        
                        {/* Reporter & Metadata Details Block */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/60 font-sans">
                          <div className="space-y-2">
                            <span className="text-[10px] font-mono text-slate-400 font-bold uppercase block tracking-widest">Incident Location</span>
                            <div className="flex items-start space-x-2 text-slate-700 text-xs">
                              <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                              <span className="font-medium leading-relaxed">{currentReport.location}</span>
                            </div>

                            <span className="text-[10px] font-mono text-slate-400 font-bold uppercase block tracking-widest pt-2">Registered At</span>
                            <div className="flex items-center space-x-2 text-slate-700 text-xs">
                              <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
                              <span className="font-medium">
                                {new Date(currentReport.timestamp).toLocaleDateString(undefined, {
                                  weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
                                  hour: '2-digit', minute: '2-digit'
                                })}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <span className="text-[10px] font-mono text-slate-400 font-bold uppercase block tracking-widest">Reporter Identification</span>
                            <div className="flex items-center space-x-2 text-slate-800 text-xs">
                              <User className="w-4 h-4 text-slate-500 shrink-0" />
                              <span className="font-bold">{currentReport.reporterName}</span>
                            </div>

                            {currentReport.reporterPhone && (
                              <div className="flex items-center space-x-2 text-slate-600 text-xs">
                                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                                <span className="font-mono">{currentReport.reporterPhone}</span>
                              </div>
                            )}

                            <span className="text-[10px] font-mono text-slate-400 font-bold uppercase block tracking-widest pt-2">Declared Category</span>
                            <p className="text-slate-700 font-medium text-xs">
                              🏷️ {currentReport.declaredCategory}
                            </p>
                          </div>
                        </div>

                        {/* Image Evidence Visualization */}
                        {currentReport.image && (
                          <div className="space-y-1.5">
                            <span className="text-[10.5px] font-mono text-slate-500 font-bold uppercase tracking-widest block">Photographic Evidence</span>
                            <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-200 shadow-sm aspect-video max-h-64 flex items-center justify-center">
                              <img
                                src={currentReport.image}
                                alt="HSE visual evidence"
                                referrerPolicy="no-referrer"
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>
                          </div>
                        )}

                        {/* Original Incident Description */}
                        <div className="space-y-2">
                          <span className="text-[10.5px] font-mono text-slate-500 font-bold uppercase tracking-widest block">Worker Incident Account</span>
                          <div className="bg-amber-500/5 p-4 rounded-xl border-l-4 border-amber-500 text-slate-800 text-[13px] leading-relaxed italic">
                            "{currentReport.description}"
                          </div>
                        </div>

                        {/* REGULATORY CORRECTION BAR */}
                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10.5px] font-mono font-bold text-slate-600 uppercase tracking-wider mb-2">
                              Inspector Remedy Status
                            </label>
                            <select
                              value={currentReport.status}
                              onChange={(e) => updateReportStatus(currentReport.id, e.target.value as ReportStatus)}
                              className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:ring-1 focus:ring-amber-500 font-semibold"
                            >
                              <option value="New">New Log (Unassigned)</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Investigating">Investigating Incident</option>
                              <option value="Action Taken">Action / Directives Issued</option>
                              <option value="Resolved">Resolved & Certified Safe</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10.5px] font-mono font-bold text-slate-600 uppercase tracking-wider mb-2">
                              Inspect Risk Level Rating
                            </label>
                            <select
                              value={currentReport.riskLevel}
                              onChange={(e) => updateReportRisk(currentReport.id, e.target.value as ReportRiskLevel)}
                              className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:ring-1 focus:ring-amber-500 font-semibold"
                            >
                              <option value="Pending">Pending Audit</option>
                              <option value="Low">Low Risk</option>
                              <option value="Medium">Medium Hazard Rating</option>
                              <option value="High">Severe Exposure Risk</option>
                              <option value="Critical">🚨 Critical Hazard (Stop Work)</option>
                            </select>
                          </div>
                        </div>

                        {/* -------------------------------------------------------------
                            AI SAFELY OBSERVER CAPABILITY BLOCK (Gemini Live)
                            ------------------------------------------------------------- */}
                        <div className="bg-slate-900 rounded-xl overflow-hidden border border-amber-500/40">
                          <div className="p-4 bg-gradient-to-r from-slate-950 to-slate-900 border-b border-amber-500/20 flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-amber-400 font-display font-bold text-xs uppercase tracking-widest">
                              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse fill-current" />
                              <span>Gemini 3.5-Flash Safety AI Auditor</span>
                            </div>
                            
                            {currentReport.aiAnalysis && (
                              <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m5h-1a9 9 0 11-18 0" />
                              </svg>
                            )}
                          </div>

                          <div className="p-5 space-y-4">
                            {currentReport.aiAnalysis ? (
                              <div className="space-y-4">
                                <div className="border-b border-slate-800/80 pb-3 flex flex-wrap items-center justify-between gap-1.5 font-mono">
                                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Risk Factor: <strong className="text-white bg-rose-900/60 px-1.5 py-0.5 rounded text-[11px] font-bold">{currentReport.aiAnalysis.riskLevel}</strong></span>
                                  <span className="text-[10px] text-slate-400 uppercase font-semibold">OSHA Reference: <strong className="text-amber-400">{currentReport.aiAnalysis.oshaReference}</strong></span>
                                </div>

                                <p className="text-[12.5px] text-slate-300 leading-relaxed italic border-l-2 border-amber-500/60 pl-3">
                                  "{currentReport.aiAnalysis.summary}"
                                </p>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                  <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                                    <span className="font-mono font-bold text-[10px] tracking-wider text-amber-500 block uppercase mb-1.5">
                                      Immediate Corrective Action (ICA)
                                    </span>
                                    <ul className="space-y-1.5 text-slate-300 pr-1">
                                      {currentReport.aiAnalysis.immediateActions.map((act, index) => (
                                        <li key={index} className="flex items-start">
                                          <span className="text-rose-500 font-bold mr-1.5">&#8250;</span>
                                          <span className="leading-tight">{act}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                                    <span className="font-mono font-bold text-[10px] tracking-wider text-amber-400 block uppercase mb-1.5">
                                      Preventive Long-Term Actions (PLA)
                                    </span>
                                    <ul className="space-y-1.5 text-slate-300 pr-1">
                                      {currentReport.aiAnalysis.longTermActions.map((act, index) => (
                                        <li key={index} className="flex items-start">
                                          <span className="text-amber-500 font-bold mr-1.5">&#10004;</span>
                                          <span className="leading-tight">{act}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                                
                                <div className="flex justify-end">
                                  <button
                                    onClick={() => {
                                      const textNotes = `[HSE Safety AI Audit - OSHA Ref: ${currentReport.aiAnalysis?.oshaReference}]\n\nSummary Assessment:\n${currentReport.aiAnalysis?.summary}\n\nRecommended Immediate Actions:\n` + currentReport.aiAnalysis?.immediateActions.map((a, i) => `${i+1}. ${a}`).join("\n");
                                      updateInspectorNotes(currentReport.id, textNotes);
                                    }}
                                    className="text-[10.5px] font-mono text-amber-400 hover:text-amber-300 hover:underline flex items-center space-x-1"
                                  >
                                    <FileText className="w-3 h-3 text-amber-500" />
                                    <span>Append AI Actions to HSE Inspector Notes</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="text-center py-6">
                                <p className="text-xs text-slate-400 mb-4 max-w-sm mx-auto leading-relaxed">
                                  HSE Incident has not processed server-side computer-vision hazard classification yet. Run deep audit now.
                                </p>
                                <button
                                  onClick={() => runAiAudit(currentReport.id)}
                                  disabled={aiAnalyzingId === currentReport.id}
                                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-slate-950 text-xs font-bold rounded-lg transition-all inline-flex items-center space-x-2 select-none shadow"
                                >
                                  {aiAnalyzingId === currentReport.id ? (
                                    <>
                                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                      <span>Gemini Isolating site hazards...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Sparkles className="w-3.5 h-3.5 stroke-2" />
                                      <span>Execute AI Safety Audit</span>
                                    </>
                                  )}
                                </button>
                                {aiError && (
                                  <p className="text-[10px] text-rose-500 font-mono mt-3">
                                    ⚠️ {aiError}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Inspector Notes Editor and assignment */}
                        <div className="space-y-3.5 border-t pt-5">
                          <div>
                            <label className="block text-[10.5px] font-mono text-slate-500 font-bold uppercase tracking-widest mb-1.5">
                              Inspector Name Assignment
                            </label>
                            <input
                              type="text"
                              value={currentReport.assignedInspector || ""}
                              placeholder="e.g. Senior Inspector tfbc.hse@gmail.com"
                              onChange={(e) => updateAssignedInspector(currentReport.id, e.target.value)}
                              className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                            />
                          </div>

                          <div>
                            <label className="block text-[10.5px] font-mono text-slate-500 font-bold uppercase tracking-widest mb-1.5">
                              Official HSE Inspector Notes
                            </label>
                            <textarea
                              rows={4}
                              placeholder="Type in notes, witness testimony checklists, physical rectification metrics, and clearance audit signatures..."
                              value={currentReport.inspectorNotes || ""}
                              onChange={(e) => updateInspectorNotes(currentReport.id, e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-mono focus:bg-white transition-all scrollbar-refined"
                            />
                          </div>
                        </div>

                        {/* Print / Safe Export footer actions */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t">
                          <p className="text-[10.5px] font-mono text-slate-400">
                            Registered with Trans Fast safety code: <strong className="text-slate-600">{currentReport.id}</strong>
                          </p>
                          <button
                            onClick={() => window.print()}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg text-xs flex items-center space-x-1.5 hover:shadow transition-all cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span>Print Audit Record</span>
                          </button>
                        </div>

                      </div>
                    </motion.div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 font-mono text-xs">
                      No report selected. Choose an incident from the left pipeline.
                    </div>
                  )}
                </AnimatePresence>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* -------------------------------------------------------------
          FOOTER INDUSTRIAL BRANDING BRAND
          ------------------------------------------------------------- */}
      <footer className="mt-auto bg-slate-900 text-white border-t border-slate-800/80 p-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="text-xs text-slate-400 leading-normal">
            <span className="font-bold text-white block select-none mb-1">
              Trans Fast Contracting Co.
            </span>
            <span>HSE Division. Managed compliance under Saudi National Building Codes and OSHA Safety Standards.</span>
          </div>
          <div>
            <p className="text-[10.5px] text-slate-500 font-mono">
              Status Online &#9675; Client IP Registered under tfbc.hse@gmail.com
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
