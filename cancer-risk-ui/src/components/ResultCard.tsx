import { riskTier } from "../lib/clinical";

export default function ResultCard({ riskPercent, message }:{
  riskPercent?: number; message?: string;
}) {
  if (riskPercent == null) return <p style={{ opacity: .7 }}>Aún no hay resultado.</p>;
  const tier = riskTier(riskPercent);
  const color = tier === "low" ? "#16a34a" : tier === "mid" ? "#f59e0b" : "#ef4444";

  return (
    <div style={{ border: `1px solid ${color}55`, borderRadius: 12, padding: 16 }}>
      <div style={{ fontSize: 12, color: "#6b7280" }}>Riesgo estimado</div>
      <div style={{ fontSize: 36, fontWeight: 800, color }}>{riskPercent.toFixed(1)}%</div>
      <div style={{ marginTop: 8 }}>{message}</div>
    </div>
  );
}
