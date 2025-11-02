// webapp_frontend/lib/schema.ts (Contenido completo)

import { z } from "zod";

export const patientSchema = z.object({
  // Numéricos a escalar
  age: z.number().min(1).max(120),
  bmi: z.number().min(0.1).max(100),
  liverFunctionScore: z.number().min(0.1).max(1000),
  alphaFetoproteinLevel: z.number().min(0.01).max(1000),

  // Binarios (0 o 1)
  hepatitisB: z.number().min(0).max(1).int(),
  hepatitisC: z.number().min(0).max(1).int(),
  cirrhosisHistory: z.number().min(0).max(1).int(),
  familyHistoryCancer: z.number().min(0).max(1).int(),
  diabetes: z.number().min(0).max(1).int(),

  // Categóricos (Strings)
  gender: z.enum(["Male", "Female"]),
  alcoholConsumption: z.enum(["Never", "Occasional", "Regular"]),
  smokingStatus: z.enum(["Never", "Former", "Current"]),
  physicalActivityLevel: z.enum(["Low", "Moderate", "High"]),
});

export type PatientInput = z.infer<typeof patientSchema>;