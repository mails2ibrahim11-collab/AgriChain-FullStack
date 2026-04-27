
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import pickle
import warnings
warnings.filterwarnings("ignore")

from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score



df = pd.read_csv("mandi_prices.csv")
print("=== Raw Dataset ===")
print(f"Shape: {df.shape}")
print(df.head())



df.columns = df.columns.str.strip().str.lower().str.replace(" ", "_")

DATE_COL = "price_date"
TARGET   = "modal_price"
cat_cols = ["state", "district_name", "market_name", "commodity", "variety", "grade"]
cat_cols = [c for c in cat_cols if c in df.columns]

print(f"\nRows before cleaning : {len(df)}")

# Parse dates
parsed = pd.to_datetime(df[DATE_COL], format="%d/%m/%Y", errors="coerce")
failed = parsed.isna()
if failed.sum() > 0:
    parsed[failed] = pd.to_datetime(df.loc[failed, DATE_COL], errors="coerce")
df[DATE_COL] = parsed
print(f"Rows lost to bad dates  : {df[DATE_COL].isna().sum()}")
df.dropna(subset=[DATE_COL], inplace=True)

# Date features
df["year"]      = df[DATE_COL].dt.year
df["month"]     = df[DATE_COL].dt.month
df["week"]      = df[DATE_COL].dt.isocalendar().week.astype(int)
df["quarter"]   = df[DATE_COL].dt.quarter
df["dayofweek"] = df[DATE_COL].dt.dayofweek

# Target
df[TARGET] = pd.to_numeric(df[TARGET], errors="coerce")
print(f"Rows lost to bad target : {df[TARGET].isna().sum()}")
df.dropna(subset=[TARGET], inplace=True)


for col in ["min_price", "max_price"]:
    if col in df.columns:
        df.drop(columns=[col], inplace=True)
print("Dropped min_price and max_price (not available at prediction time)")


le_encoders = {}
for col in cat_cols:
    df[col] = df[col].astype(str).str.strip().str.lower()
    df[col] = df[col].replace("nan", "unknown").fillna("unknown")
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col])
    le_encoders[col] = le

df.drop(columns=[DATE_COL], inplace=True)

before_final = len(df)
df.dropna(inplace=True)
print(f"Rows lost in final drop : {before_final - len(df)}")
print(f"Rows after cleaning     : {len(df)}")



FEATURES = [c for c in df.columns if c != TARGET]
X = df[FEATURES]
y = df[TARGET]
print(f"\nFeatures used : {FEATURES}")
print(f"Target        : {TARGET}")



X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)
print(f"\nTrain: {X_train.shape[0]} rows | Test: {X_test.shape[0]} rows")



print("\nTraining Random Forest... (this may take a minute)")
model = RandomForestRegressor(
    n_estimators=100,
    max_depth=None,
    min_samples_split=5,
    random_state=42,
    n_jobs=-1
)
model.fit(X_train, y_train)
print("[OK] Random Forest model trained.")



y_pred = model.predict(X_test)

mae  = mean_absolute_error(y_test, y_pred)
rmse = np.sqrt(mean_squared_error(y_test, y_pred))
r2   = r2_score(y_test, y_pred)



print("\n=== Random Forest Results ===")
print(f"  MAE        : {mae:.2f}")
print(f"  RMSE       : {rmse:.2f}")
print(f"  R2 Score   : {r2:.4f}")
print(f"  Test rows  : {len(y_test)}")



fig, axes = plt.subplots(1, 2, figsize=(14, 5))
fig.suptitle("Random Forest - Crop Demand Prediction", fontsize=14, fontweight="bold")

ax1 = axes[0]
sample = min(500, len(y_test))
idx = np.random.choice(len(y_test), sample, replace=False)
ax1.scatter(y_test.values[idx], y_pred[idx], alpha=0.4, color="#55A868", s=20)
lims = [min(y_test.min(), y_pred.min()), max(y_test.max(), y_pred.max())]
ax1.plot(lims, lims, "k--", lw=1.5, label="Perfect Fit")
ax1.set_title(f"Actual vs Predicted\nR2 = {r2:.4f}")
ax1.set_xlabel("Actual Modal Price")
ax1.set_ylabel("Predicted Modal Price")
ax1.legend()

ax2 = axes[1]
fi = pd.Series(model.feature_importances_, index=FEATURES).sort_values(ascending=True)
fi.plot(kind="barh", ax=ax2, color="#55A868")
ax2.set_title("Feature Importances")
ax2.set_xlabel("Importance Score")

plt.tight_layout()
plt.savefig("rf_results.png", dpi=150, bbox_inches="tight")
plt.show()
print("Saved: rf_results.png")



model_bundle = {
    "model":           model,
    "le_encoders":     le_encoders,
    "features":        FEATURES,
    "all_commodities": sorted(le_encoders["commodity"].classes_.tolist()),
}

with open("agrichain_model.pkl", "wb") as f:
    pickle.dump(model_bundle, f)

print("\n[OK] Model saved to agrichain_model.pkl")
print("     Now run step2_crop_demand_predictor.py")
print("\n[OK] Training -- Done!")
