export function toPercent(x: number): number {
  return x <= 1 ? x * 100 : x;
}
export function clinicalMessage(percent: number): string {
  return percent <= 50
    ? "Recomendación de seguimiento/chequeos."
    : "Alerta: Cita clínica inmediata.";
}
export function riskTier(p: number): "low" | "mid" | "high" {
  if (p <= 50) return "low";
  if (p <= 75) return "mid";
  return "high";
}
