// webapp_frontend/lib/api.ts

import axios from "axios";
import { clinicalMessage, toPercent } from "./clinical"; 

// --- 1. Definición de Tipos (Usando camelCase del Front-end) ---

// Este tipo debe coincidir con los datos que recolecta el formulario
export interface PatientInput {
    age: number;
    gender: string;
    bmi: number;
    alcoholConsumption: string;      // Corregido: camelCase
    smokingStatus: string;           // Corregido: camelCase
    hepatitisB: number;              // Corregido: camelCase
    hepatitisC: number;              // Corregido: camelCase
    liverFunctionScore: number;      // Corregido: camelCase
    alphaFetoproteinLevel: number;   // Corregido: camelCase
    cirrhosisHistory: number;        // Corregido: camelCase
    familyHistoryCancer: number;     // Corregido: camelCase
    physicalActivityLevel: string;   // Corregido: camelCase
    diabetes: number;
}

type BackendResponse =
    | { risk_percent: number; action_message?: string }
    | { risk_percentage: number; message?: string }
    | { probability: number; message?: string; action_message?: string };


// --- 2. Funciones de Ayuda (Conversión y URL) ---

// Convierte de camelCase (JS) a snake_case (Python)
function camelToSnake(str: string): string {
    // Reemplaza cada letra mayúscula con un guion bajo y su minúscula
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
}

// Mapea todas las keys del objeto para que el Back-end las entienda
function mapToBackendKeys(payload: Record<string, unknown>): Record<string, unknown> {
    const transformed: Record<string, unknown> = {};
    for (const key in payload) {
        if (Object.prototype.hasOwnProperty.call(payload, key)) {
            const backendKey = camelToSnake(key);
            transformed[backendKey] = payload[key];
        }
    }
    return transformed;
}

function apiBase(): string {
    const fromLocal = localStorage.getItem("apiBase");
    const fromEnv = import.meta.env.VITE_API_BASE || "http://localhost:8000";
    return (fromLocal || fromEnv).replace(/\/$/, "");
}

function extractPercentAndMessage(data: BackendResponse) {
    let percent: number | undefined;

    if ("risk_percent" in data && typeof data.risk_percent === "number") {
        percent = data.risk_percent;
    } else if ("risk_percentage" in data && typeof data.risk_percentage === "number") {
        percent = data.risk_percentage;
    } else if ("probability" in data && typeof data.probability === "number") {
        percent = toPercent(data.probability);
    }

    if (percent == null) {
        throw new Error("Respuesta inválida del backend (/predict): falta porcentaje.");
    }

    // Mensaje clínico (prioriza lo que venga del back si existe)
    const msg =
        ("action_message" in data && typeof data.action_message === "string" && data.action_message) ||
        ("message" in data && typeof data.message === "string" && data.message) ||
        clinicalMessage(percent);

    return { riskPercent: percent, message: msg };
}

function isMockEnabled() {
    return localStorage.getItem("useMock") === "1";
}

// Simulador simple (opcional)
function mockPredict(payload: Record<string, any>) {
    const w = {
        age: 0.15, gender: 0.05, bilirubin: 0.25, alk_phosphate: 0.1,
        sgpt: 0.08, sgot: 0.08, total_proteins: -0.12, albumin: -0.18, hist_cancer: 0.25,
    };
    let z = -2.0;
    for (const k in w) z += (Number(payload[k]) || 0) * (w as any)[k];
    const prob = 1 / (1 + Math.exp(-z));
    const percent = toPercent(prob);
    return { riskPercent: Math.round(percent * 10) / 10, message: clinicalMessage(percent) };
}


// --- 3. Función Principal de Predicción (Corregida) ---

export async function predict(payload: PatientInput) {
    if (isMockEnabled()) {
        return mockPredict(payload as any);
    }

    // 🔑 CLAVE: Mapear de camelCase (JS) a snake_case (Python) para evitar el error 422
    const body = mapToBackendKeys(payload as unknown as Record<string, unknown>);

    const { data } = await axios.post<BackendResponse>(`${apiBase()}/predict`, body, {
        headers: { "Content-Type": "application/json" },
        timeout: 10000,
    });

    return extractPercentAndMessage(data);
}