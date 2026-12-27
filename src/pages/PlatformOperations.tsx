import { useCallback, useEffect, useState } from "react";
import { operationsService } from "../services/operations.service";

type Row = Record<string, unknown>;
const asRows = (value: unknown): Row[] => Array.isArray(value) ? value.filter((item): item is Row => typeof item === "object" && item !== null) : [];
const idOf = (row: Row) => String(row._id ?? row.id ?? row.userId ?? "");
const textOf = (row: Row, ...keys: string[]) => { for (const key of keys) if (row[key] !== undefined && row[key] !== null) return String(row[key]); return "—"; };

const PlatformOperations = () => {
  const [tab, setTab] = useState("analytics");
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setData(tab === "analytics" ? await operationsService.analytics() : tab === "users" ? await operationsService.users() : tab === "payouts" ? await operationsService.payouts() : tab === "returns" ? await operationsService.returns() : await operationsService.disputes()); } catch (e) { setError(e instanceof Error ? e.message : "Unable to load data"); } finally { setLoading(false); }
  }, [tab]);
  useEffect(() => { void load(); }, [load]);
  const rows = asRows(data);
  const tabs = ["analytics", "users", "payouts", "returns", "disputes"];
  return <div className="space-y-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-gray-900">Platform operations</h1><p className="text-sm text-gray-500">Manage platform-wide records from the backend.</p></div><button onClick={() => void load()} className="rounded-lg border px-4 py-2 text-sm">Refresh</button></div><div className="flex flex-wrap gap-2">{tabs.map(item => <button key={item} onClick={() => setTab(item)} className={`rounded-lg px-4 py-2 capitalize ${tab === item ? "bg-green-700 text-white" : "bg-white text-gray-600"}`}>{item}</button>)}</div>{loading && <div className="rounded-xl bg-white p-6 text-gray-500">Loading…</div>}{error && <div className="rounded-xl bg-red-50 p-4 text-red-700">{error}</div>}{!loading && !error && tab === "analytics" && <pre className="overflow-auto rounded-xl bg-white p-6 text-sm">{JSON.stringify(data, null, 2)}</pre>}{!loading && !error && tab !== "analytics" && <div className="overflow-x-auto rounded-xl bg-white"><table className="min-w-full text-left text-sm"><thead className="border-b bg-gray-50"><tr><th className="px-4 py-3">ID</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Reference</th><th className="px-4 py-3">Created</th></tr></thead><tbody>{rows.length ? rows.map((row, index) => <tr key={idOf(row) || index} className="border-b last:border-0"><td className="px-4 py-3">{idOf(row) || "—"}</td><td className="px-4 py-3">{textOf(row, "status", "kycStatus", "decision")}</td><td className="px-4 py-3">{textOf(row, "payoutNumber", "returnNumber", "disputeNumber", "email", "name")}</td><td className="px-4 py-3">{textOf(row, "createdAt", "updatedAt")}</td></tr>) : <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">No records found.</td></tr>}</tbody></table></div>}</div>;
};
export default PlatformOperations;
