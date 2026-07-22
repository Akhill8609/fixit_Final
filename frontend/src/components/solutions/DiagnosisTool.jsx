import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

function SeverityBadge({ severity }) {
  const styles = {
    Low: "bg-green-100 text-green-700",
    Medium: "bg-amber-100 text-amber-700",
    High: "bg-red-100 text-red-700",
  };
  return (
    <span
      className={`px-3 py-1 rounded-full text-sm font-semibold ${
        styles[severity] || "bg-gray-100 text-gray-700"
      }`}
    >
      {severity || "Unknown"} severity
    </span>
  );
}

function DiagnosisTool() {
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  
  const loadingMessages = [
    "Analyzing the image...",
    "Identifying the problem...",
    "Searching iFixit for repair guides...",
    "Pricing out required parts...",
    "Generating your diagnosis..."
  ];


  
  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % loadingMessages.length);
      }, 4000);
    } else {
      setLoadingMsgIdx(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleSubmit = async () => {
    if (!imageFile) {
      setError("Please upload a photo of the issue first.");
      return;
    }
    setLoading(true);
    setLoadingMsgIdx(0);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("description", description);

      const res = await axios.post(`${API_BASE}/api/diagnose`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 120000,
      });
      setResult(res.data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Something went wrong reaching the diagnosis engine. Is the backend running?"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="try-it"
      className="w-full max-w-5xl mx-auto py-24 px-4 md:px-0 text-left"
    >
      <div className="text-center mb-12">
        <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
          Try the AI diagnosis
        </h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Upload a photo of the problem and tell us what's going on. Claude
          analyzes the image, prices out the parts, and checks iFixit for a
          real repair guide before giving you a quote.
        </p>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 md:p-12 grid md:grid-cols-2 gap-10">
        {/* Upload side */}
        <div className="flex flex-col gap-6">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-3xl h-64 cursor-pointer hover:border-amber-400 transition overflow-hidden bg-gray-50">
            {preview ? (
              <img
                src={preview}
                alt="Uploaded issue"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center px-6">
                <p className="text-gray-500 font-medium">
                  Click to upload a photo
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  Leaky pipe, cracked panel, jammed lock, anything
                </p>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </label>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue (optional but helps): e.g. 'Kitchen sink has been dripping for 2 days'"
            className="w-full border border-gray-200 rounded-2xl p-4 text-gray-800 resize-none h-28 focus:outline-none focus:border-amber-400"
          />

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-amber-500 text-white font-semibold px-6 py-3.5 rounded-full hover:bg-amber-600 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Diagnosing..." : "Diagnose this issue"}
          </button>

          {error && (
            <p className="text-red-600 text-sm font-medium">{error}</p>
          )}
        </div>

        {/* Result side */}
        <div className="flex flex-col gap-5">
          {!result && !loading && (
            <div className="h-full flex items-center justify-center text-gray-400 text-center px-6">
              Your diagnosis will show up here — issue, parts needed, DIY
              steps, and a service quote.
            </div>
          )}

          {loading && (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 text-center px-6 gap-3">
              <div className="w-8 h-8 border-4 border-gray-200 border-t-amber-500 rounded-full animate-spin"></div>
              <p className="animate-pulse">{loadingMessages[loadingMsgIdx]}</p>
            </div>
          )}

          {result && (
            <div className="flex flex-col gap-5">
              <div>
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h3 className="text-2xl font-bold">{result.issue}</h3>
                  <SeverityBadge severity={result.severity} />
                  <span className="text-sm text-gray-400">
                    {result.confidence}% confidence
                  </span>
                </div>
                <p className="text-gray-600 text-sm">
                  <span className="font-semibold">Category:</span>{" "}
                  {result.category} &nbsp;·&nbsp;{" "}
                  <span className="font-semibold">Root cause:</span>{" "}
                  {result.root_cause}
                </p>
              </div>

              {result.parts_required?.length > 0 && (
                <div>
                  <h4 className="font-bold text-gray-900 mb-2">
                    Parts required
                  </h4>
                  <ul className="text-sm text-gray-700 divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
                    {result.parts_required.map((p, i) => (
                      <li
                        key={i}
                        className="flex justify-between px-4 py-2 bg-gray-50 even:bg-white"
                      >
                        <span>
                          {p.item} × {p.qty}
                        </span>
                        <span className="font-medium">₹{p.total_cost}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-right text-sm text-gray-500 mt-1">
                    Materials total: ₹{result.material_cost_total}
                  </p>
                </div>
              )}

              {result.professional_quote && (
                <div className="bg-amber-50 rounded-2xl p-5">
                  <h4 className="font-bold text-gray-900 mb-1">
                    Professional service quote
                  </h4>
                  <p className="text-2xl font-black text-amber-600">
                    {result.professional_quote.estimated_total}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Labor ₹{result.professional_quote.labor_estimate} + parts
                    ₹{result.professional_quote.material_cost} + platform fee (
                    {result.professional_quote.platform_margin_pct}%)
                  </p>
                </div>
              )}

              {result.diy_guide?.source !== "not_applicable" &&
                result.diy_guide?.steps?.length > 0 && (
                  <div>
                    <h4 className="font-bold text-gray-900 mb-1">
                      {result.diy_guide.source === "ifixit"
                        ? `DIY guide (from iFixit${
                            result.diy_guide.title
                              ? `: "${result.diy_guide.title}"`
                              : ""
                          })`
                        : "DIY guide"}
                    </h4>
                    <ol className="list-decimal list-inside text-sm text-gray-700 space-y-1">
                      {result.diy_guide.steps.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ol>
                    {result.diy_guide.url && (
                      <a
                        href={result.diy_guide.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-amber-600 text-sm font-medium hover:underline mt-1 inline-block"
                      >
                        View full guide on iFixit ↗
                      </a>
                    )}
                  </div>
                )}

              {result.safety_warning && (
                <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">
                  ⚠ {result.safety_warning}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DiagnosisTool;
