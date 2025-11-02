// webapp_frontend/components/PatientForm.tsx (Corregido)

import { useForm } from "react-hook-form";
import type { SubmitHandler, Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
// Usamos los tipos corregidos del schema
import { patientSchema, type PatientInput } from "../lib/schema";

// Cast del resolver para alinear tipos
const resolver = zodResolver(patientSchema) as unknown as Resolver<PatientInput>;

export default function PatientForm({ onSubmit }: { onSubmit: (v: PatientInput) => void }) {
  const { register, handleSubmit, formState: { errors }, reset } =
    useForm<PatientInput>({
      resolver,
      // Valores por defecto corregidos para los 13 campos esperados
      defaultValues: {
        age: 52, 
        gender: "Male",
        bmi: 25.5,
        alcoholConsumption: "Never",
        smokingStatus: "Never",
        hepatitisB: 0,
        hepatitisC: 0,
        liverFunctionScore: 50.0,
        alphaFetoproteinLevel: 5.0,
        cirrhosisHistory: 0,
        familyHistoryCancer: 0,
        physicalActivityLevel: "Moderate",
        diabetes: 0
      }
    });

  const submit: SubmitHandler<PatientInput> = (vals) => onSubmit(vals);

  return (
    <form onSubmit={handleSubmit(submit)} style={{ display: "grid", gap: 12 }}>
      
      {/* CAMPOS NUMÉRICOS Y BINARIOS (SCALABLE + BINARY) */}
      {field("Edad (años)",
        <input type="number" {...register("age", { valueAsNumber: true })} />,
        errors.age?.message)}

      {field("Índice de Masa Corporal (BMI)",
        <input type="number" step="0.1" {...register("bmi", { valueAsNumber: true })} />,
        errors.bmi?.message)}

      {field("Puntaje de Función Hepática",
        <input type="number" step="0.1" {...register("liverFunctionScore", { valueAsNumber: true })} />,
        errors.liverFunctionScore?.message)}

      {field("Nivel de Alfa-fetoproteína",
        <input type="number" step="0.1" {...register("alphaFetoproteinLevel", { valueAsNumber: true })} />,
        errors.alphaFetoproteinLevel?.message)}

      {field("Hepatitis B (0/1)",
        <input type="number" min={0} max={1} step={1} {...register("hepatitisB", { valueAsNumber: true })} />,
        errors.hepatitisB?.message)}

      {field("Hepatitis C (0/1)",
        <input type="number" min={0} max={1} step={1} {...register("hepatitisC", { valueAsNumber: true })} />,
        errors.hepatitisC?.message)}
      
      {field("Historial de Cirrosis (0/1)",
        <input type="number" min={0} max={1} step={1} {...register("cirrhosisHistory", { valueAsNumber: true })} />,
        errors.cirrhosisHistory?.message)}

      {field("Historial Familiar Cáncer (0/1)",
        <input type="number" min={0} max={1} step={1} {...register("familyHistoryCancer", { valueAsNumber: true })} />,
        errors.familyHistoryCancer?.message)}

      {field("Diabetes (0/1)",
        <input type="number" min={0} max={1} step={1} {...register("diabetes", { valueAsNumber: true })} />,
        errors.diabetes?.message)}
      

      {/* CAMPOS CATEGÓRICOS (Para One-Hot Encoding) */}
      {field("Género",
        <select {...register("gender")}>
          <option value="Male">Masculino</option>
          <option value="Female">Femenino</option>
        </select>,
        errors.gender?.message)}

      {field("Consumo de Alcohol",
        <select {...register("alcoholConsumption")}>
          <option value="Never">Nunca</option>
          <option value="Occasional">Ocasional</option>
          <option value="Regular">Regular</option>
        </select>,
        errors.alcoholConsumption?.message)}

      {field("Estado de Fumador",
        <select {...register("smokingStatus")}>
          <option value="Never">Nunca</option>
          <option value="Former">Anteriormente</option>
          <option value="Current">Actualmente</option>
        </select>,
        errors.smokingStatus?.message)}

      {field("Nivel de Actividad Física",
        <select {...register("physicalActivityLevel")}>
          <option value="Low">Bajo</option>
          <option value="Moderate">Moderado</option>
          <option value="High">Alto</option>
        </select>,
        errors.physicalActivityLevel?.message)}
      
      {/* Botones */}
      <div style={{ display: "flex", gap: 8 }}>
        <button type="submit">Enviar</button>
        <button type="button" onClick={() => reset()}>Limpiar</button>
      </div>
    </form>
  );
}

function field(label: string, control: React.ReactNode, err?: string) {
  return (
    <label style={{ display: "grid", gap: 6 }}>
      <span style={{ fontSize: 13, opacity: .8 }}>{label}</span>
      {control}
      {err && <span style={{ color: "#ef4444", fontSize: 12 }}>{err}</span>}
    </label>
  );
}