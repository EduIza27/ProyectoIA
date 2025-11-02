import { useState } from "react";
import PatientForm from "./components/PatientForm";
import ResultCard from "./components/ResultCard";
import ConfigPanel from "./components/ConfigPanel";
import { predict } from "./lib/api";
import type { PatientInput } from "./lib/schema";

export default function App() {
  const [riskPercent, setRiskPercent] = useState<number>();
  const [message, setMessage] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function onSubmit(values: PatientInput) {
    setError(undefined);
    setLoading(true);
    try {
      const res = await predict(values);
      setRiskPercent(res.riskPercent);
      setMessage(res.message);
    } catch (e: any) {
      setRiskPercent(undefined);
      setMessage(undefined);
      setError(e?.message || "Error de predicción");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page"> {/* <- contenedor que centra todo */}
      <div className="shell">
        <header className="header">
          <div>
            <h1 style={{ margin: 0 }}>Predicción de Riesgo de Cáncer</h1>
            <small style={{ opacity: 0.7 }}>React + TypeScript + Vite</small>
          </div>
          <ConfigPanel />
        </header>

        <main className="grid">
          <section className="card">
            <h2 style={{ marginTop: 0 }}>Datos del Paciente</h2>
            <PatientForm onSubmit={onSubmit} />
            {loading && <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>Procesando…</div>}
            {error && <div style={{ color: "#ef4444", marginTop: 8 }}>{error}</div>}
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>Resultado</h2>
            <ResultCard riskPercent={riskPercent} message={message} />
          </section>
        </main>
      </div>
    </div>
  );
}
