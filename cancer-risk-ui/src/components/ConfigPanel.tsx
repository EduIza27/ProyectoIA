import { useEffect, useState } from "react";

export default function ConfigPanel() {
  const [base, setBase] = useState<string>("");

  useEffect(() => {
    setBase(localStorage.getItem("apiBase") || import.meta.env.VITE_API_BASE || "http://localhost:8000");
  }, []);

  function save() {
    localStorage.setItem("apiBase", base);
    alert("API base guardada: " + base);
  }

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
      <label>API:</label>
      <input style={{ padding: 8, minWidth: 300 }} value={base} onChange={(e) => setBase(e.target.value)} />
      <button onClick={save}>Guardar</button>
    </div>
  );
}
