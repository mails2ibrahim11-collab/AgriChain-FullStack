import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import pickle
import warnings
warnings.filterwarnings("ignore")



print("Loading trained model...")
try:
    with open("agrichain_model.pkl", "rb") as f:
        bundle = pickle.load(f)
except FileNotFoundError:
    print("\n[ERROR] agrichain_model.pkl not found!")
    print("        Please run step1_train_random_forest.py first.")
    exit()

model           = bundle["model"]
le_encoders     = bundle["le_encoders"]
FEATURES        = bundle["features"]
all_commodities = bundle["all_commodities"]

df_raw = pd.read_csv("mandi_prices.csv")
df_raw.columns = df_raw.columns.str.strip().str.lower().str.replace(" ", "_")
df_raw["state"]         = df_raw["state"].str.strip().str.lower()
df_raw["district_name"] = df_raw["district_name"].str.strip().str.lower()

print(f"[OK] Model loaded. ({len(all_commodities)} crops available)\n")



print("=" * 55)
print("   AgriChain - Crop Demand Advisor for Farmers")
print("=" * 55)

# State input
all_states = sorted(df_raw["state"].unique().tolist())
print("\nAvailable States:")
for i, s in enumerate(all_states):
    print(f"  {i+1:>2}. {s.title()}")

while True:
    farmer_state = input("\nEnter your State : ").strip().lower()
    if farmer_state in all_states:
        break
    matches = [s for s in all_states if farmer_state in s]
    if matches:
        print(f"  Did you mean: {', '.join([m.title() for m in matches])}?")
    else:
        print(f"  [!] Not found. Please choose from the list above.")

# District input
state_districts = sorted(
    df_raw[df_raw["state"] == farmer_state]["district_name"].unique().tolist()
)
print(f"\nAvailable Districts in {farmer_state.title()}:")
for i, d in enumerate(state_districts):
    print(f"  {i+1:>2}. {d.title()}")

while True:
    farmer_district = input("\nEnter your District : ").strip().lower()
    if farmer_district in state_districts:
        break
    matches = [d for d in state_districts if farmer_district in d]
    if matches:
        print(f"  Did you mean: {', '.join([m.title() for m in matches])}?")
    else:
        print(f"  [!] Not found. Please choose from the list above.")

# Month input
while True:
    try:
        farmer_month = int(input("\nEnter Month (1-12)  : ").strip())
        if 1 <= farmer_month <= 12:
            break
        print("  [!] Enter a number between 1 and 12.")
    except ValueError:
        print("  [!] Enter a valid number.")

farmer_year      = 2025
farmer_quarter   = (farmer_month - 1) // 3 + 1
farmer_week      = farmer_month * 4
farmer_dayofweek = 0



print(f"\nAnalyzing demand for all crops in "
      f"{farmer_district.title()}, {farmer_state.title()}, "
      f"Month {farmer_month}...\n")

def safe_encode(le, val):
    if val in le.classes_:
        return int(le.transform([val])[0])
    return 0

results = []
for commodity in all_commodities:
    try:
        input_data = {}
        for feat in FEATURES:
            if feat == "state":
                input_data[feat] = safe_encode(le_encoders["state"], farmer_state)
            elif feat == "district_name":
                input_data[feat] = safe_encode(le_encoders["district_name"], farmer_district)
            elif feat == "market_name":
                input_data[feat] = int(pd.Series(le_encoders["market_name"].classes_).index[0]) if "market_name" in le_encoders else 0
            elif feat == "commodity":
                input_data[feat] = safe_encode(le_encoders["commodity"], commodity)
            elif feat == "variety":
                input_data[feat] = 0
            elif feat == "grade":
                input_data[feat] = 0
            elif feat == "year":
                input_data[feat] = farmer_year
            elif feat == "month":
                input_data[feat] = farmer_month
            elif feat == "week":
                input_data[feat] = farmer_week
            elif feat == "quarter":
                input_data[feat] = farmer_quarter
            elif feat == "dayofweek":
                input_data[feat] = farmer_dayofweek
            else:
                input_data[feat] = 0

        predicted_price = model.predict(pd.DataFrame([input_data]))[0]
        results.append({
            "Commodity":       commodity.title(),
            "Predicted_Price": round(predicted_price, 2),
        })
    except Exception:
        continue



results_df = pd.DataFrame(results).sort_values(
    "Predicted_Price", ascending=False
).reset_index(drop=True)

total = len(results_df)
def demand_label(rank, total):
    if rank < total * 0.4:    return "HIGH   [GROW THIS]"
    elif rank < total * 0.75: return "MEDIUM"
    else:                      return "LOW"

results_df["Demand"] = [demand_label(i, total) for i in range(total)]

print("=" * 62)
print("  CROP DEMAND REPORT")
print(f"  Location : {farmer_district.title()}, {farmer_state.title()}")
print(f"  Month    : {farmer_month}  |  Season : Q{farmer_quarter}")
print("=" * 62)
print(f"  {'Rank':<6} {'Crop':<15} {'Pred. Price (Rs.)':<22} {'Demand'}")
print("-" * 62)
for i, row in results_df.iterrows():
    print(f"  {i+1:<6} {row['Commodity']:<15} {row['Predicted_Price']:<22} {row['Demand']}")
print("=" * 62)

print("\n  TOP CROPS TO GROW THIS SEASON:")
print("-" * 40)
for i, row in results_df[results_df["Demand"].str.startswith("HIGH")].iterrows():
    print(f"  {i+1}. {row['Commodity']:<18} Rs. {row['Predicted_Price']}")



colors = [
    "#2ecc71" if "HIGH" in row["Demand"] else
    "#f39c12" if "MEDIUM" in row["Demand"] else
    "#e74c3c"
    for _, row in results_df.iterrows()
]

fig, ax = plt.subplots(figsize=(10, 5))
ax.barh(results_df["Commodity"][::-1], results_df["Predicted_Price"][::-1],
        color=colors[::-1], edgecolor="white", height=0.5)
ax.set_title(
    f"Crop Demand Forecast - {farmer_district.title()}, "
    f"{farmer_state.title()} (Month {farmer_month})",
    fontsize=13, fontweight="bold"
)
ax.set_xlabel("Predicted Modal Price (Rs.)  —  Higher = More Demand")

from matplotlib.patches import Patch
ax.legend(handles=[
    Patch(color="#2ecc71", label="HIGH Demand - Grow This"),
    Patch(color="#f39c12", label="MEDIUM Demand"),
    Patch(color="#e74c3c", label="LOW Demand"),
], loc="lower right")

for bar in ax.patches:
    ax.text(bar.get_width() + 10, bar.get_y() + bar.get_height() / 2,
            f"Rs.{bar.get_width():.0f}", va="center", fontsize=9)

plt.tight_layout()
plt.savefig("crop_demand_report.png", dpi=150, bbox_inches="tight")
plt.show()
print("\nSaved: crop_demand_report.png")
print("\n[OK] Crop Demand Predictor -- Done!")
