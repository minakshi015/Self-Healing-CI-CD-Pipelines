export default function PipelineCard({ run, dark }) {
  const statusColors = {
    success: "bg-green-800 text-green-200",
    failure: "bg-red-800 text-red-200",
    pending: "bg-yellow-800 text-yellow-200",
  };
  const card = dark ? "bg-gray-800" : "bg-white border border-gray-200";

  return (
    <div className={`${card} rounded-xl p-4 flex items-center justify-between`}>
      <div>
        <div className="font-medium text-sm">{run.repo}</div>
        <div className="text-xs opacity-50 mt-0.5">{run.branch} · {run.commit_sha?.slice(0, 7)}</div>
      </div>
      <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[run.status] || "bg-gray-700 text-gray-300"}`}>
        {run.status}
      </span>
    </div>
  );
}