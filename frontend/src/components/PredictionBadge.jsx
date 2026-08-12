export default function PredictionBadge({ pred, dark }) {
  const pct = Math.round((pred.failure_probability ?? 0) * 100);
  const color = pct > 70 ? "text-red-400" : pct > 40 ? "text-yellow-400" : "text-green-400";
  const card = dark ? "bg-gray-800" : "bg-white border border-gray-200";

  const causeColors = {
    flaky_test: "bg-pink-900 text-pink-200",
    dep_conflict: "bg-yellow-900 text-yellow-200",
    env_mismatch: "bg-blue-900 text-blue-200",
    none: "bg-green-900 text-green-200",
  };

  return (
    <div className={`${card} rounded-xl p-4`}>
      <div className="flex justify-between items-start mb-2">
        <div>
          <div className="font-medium text-sm">{pred.repo}</div>
          <code className="text-xs opacity-40">{pred.commit_sha?.slice(0, 7)}</code>
        </div>
        <div className={`text-2xl font-bold ${color}`}>{pct}%</div>
      </div>
      <div className="flex items-center justify-between mt-2">
        <span className={`text-xs px-2 py-1 rounded-full ${causeColors[pred.predicted_cause] || "bg-gray-700 text-gray-300"}`}>
          {pred.predicted_cause?.replace("_", " ") || "unknown"}
        </span>
        <span className="text-xs opacity-60 max-w-xs text-right">{pred.recommended_action}</span>
      </div>
    </div>
  );
}