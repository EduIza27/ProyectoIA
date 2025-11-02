# api_backend/app.py

from fastapi import FastAPI
from pydantic import BaseModel
import torch
import torch.nn as nn
import numpy as np
import joblib
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import os # Necesario para las rutas

# --- 1. Definición del Modelo (Copia exacta de tu notebook) ---
class LiverCancer(nn.Module):
    def __init__(self, input_size):
        super(LiverCancer, self).__init__()
        # Usamos los tamaños de capa que tu modelo fue entrenado
        hidden_size_1 = 128
        hidden_size_2 = 64
        self.block1 = nn.Sequential(
            nn.Linear(input_size, hidden_size_1), nn.ReLU(), nn.Dropout(p=0.5)
        )
        self.block2 = nn.Sequential(
            nn.Linear(hidden_size_1, hidden_size_2), nn.ReLU(), nn.Dropout(p=0.5)
        )
        self.block3 = nn.Sequential(
            nn.Linear(hidden_size_2, 32), nn.ReLU(), nn.Dropout(p=0.5)
        )
        self.output_layer = nn.Linear(32, 1)

    def forward(self, x):
        logits = self.output_layer(self.block3(self.block2(self.block1(x))))
        return logits

# --- 2. Configuración y Carga de Recursos con Rutas Corregidas ---

# Obtenemos la ruta base para encontrar la carpeta 'models'
BASE_DIR = os.path.dirname(os.path.abspath(__file__)) 
INPUT_SIZE = 20 # El tamaño final de tus features (numéricas + OHE)

# Rutas de carga apuntando a la subcarpeta 'models'
MODEL_PATH = os.path.join(BASE_DIR, "models", "best_liver_model.pt")
SCALER_PATH = os.path.join(BASE_DIR, "models", "scaler.pkl")
ENCODER_PATH = os.path.join(BASE_DIR, "models", "encoder.pkl")

# Definición de Columnas (¡Debe coincidir con la lógica que usaste para crear los .pkl!)
CATEGORICAL_COLS = ['gender', 'alcohol_consumption', 'smoking_status', 'physical_activity_level']
SCALABLE_COLS = ['age', 'bmi', 'liver_function_score', 'alpha_fetoprotein_level']
# Columnas Binarias/Integer que no escalan ni se codifican (el resto)
BINARY_COLS = ['hepatitis_b', 'hepatitis_c', 'cirrhosis_history', 'family_history_cancer', 'diabetes']


app = FastAPI()
model, scaler, encoder = None, None, None

try:
    model = LiverCancer(INPUT_SIZE)
    model.load_state_dict(torch.load(MODEL_PATH))
    model.eval()
    scaler = joblib.load(SCALER_PATH)
    encoder = joblib.load(ENCODER_PATH)
    print("✅ Recursos cargados: Modelo, Escalador y Codificador listos.")
except Exception as e:
    print(f"🛑 ERROR CRÍTICO al cargar recursos. Verifique que los archivos .pkl y .pt existan en 'api_backend/models/'. Error: {e}")

# Configuración de CORS (Permite al Front-end comunicarse)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 3. Esquema de Datos de Entrada (Datos CRUDOS del Front-end) ---
class PatientData(BaseModel):
    # Los 13 campos deben coincidir exactamente con los IDs de tu index.html
    age: float
    gender: str
    bmi: float
    alcohol_consumption: str
    smoking_status: str
    hepatitis_b: float
    hepatitis_c: float
    liver_function_score: float
    alpha_fetoprotein_level: float
    cirrhosis_history: float
    family_history_cancer: float
    physical_activity_level: str
    diabetes: float

# --- 4. Endpoint de Predicción ---
# --- 4. Endpoint de Predicción (LÓGICA CORREGIDA) ---
@app.post("/predict")
def predict_risk(data: PatientData):
    if not model or not scaler or not encoder:
        return {"error": "El servidor no está inicializado correctamente."}, 500

    # a) Convertir Pydantic a DataFrame
    input_df = pd.DataFrame([data.dict()])

    # b) Aplicar OHE (solo a las categóricas)
    input_categorical = input_df[CATEGORICAL_COLS]
    one_hot_data = encoder.transform(input_categorical)
    one_hot_df = pd.DataFrame(one_hot_data, columns=encoder.get_feature_names_out(CATEGORICAL_COLS))
    
    # c) Separar las tres secciones de features
    # (4) Columnas que van a escalar
    X_scalable = input_df[SCALABLE_COLS].values.astype(np.float32)
    
    # (5) Columnas binarias (ya listas)
    X_binary = input_df[BINARY_COLS].values.astype(np.float32)
    
    # (11) Columnas OHE (ya listas)
    X_ohe = one_hot_df.values.astype(np.float32)

    # d) Aplicar el escalado SOLO a las 4 columnas numéricas
    scaled_features_only = scaler.transform(X_scalable)

    # e) Unir todas las features en el orden final (4 escaladas + 5 binarias + 11 OHE = 20)
    final_input_array = np.concatenate([scaled_features_only, X_binary, X_ohe], axis=1)
    
    # f) Convertir a tensor para PyTorch
    scaled_tensor = torch.from_numpy(final_input_array)
    
    # g) Predicción con el modelo
    with torch.no_grad():
        logits = model(scaled_tensor)
        probability = torch.sigmoid(logits).item() 

    # h) Regla Clínica
    risk_percentage = int(probability * 100)
    action_message = "Alerta: Cita clínica inmediata." if risk_percentage > 50 else "Recomendación de seguimiento/chequeos."

    return {
        "risk_percentage": risk_percentage,
        "action_message": action_message
    }