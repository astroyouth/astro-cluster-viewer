# 🌌 Gaia Cluster Visualizer

An interactive **React + TypeScript + Vite** web application for exploring **Gaia DR3** stellar fields, visualizing open or globular clusters, and interactively filtering likely members.

---

## 🚀 Quick Start

### 🧩 Requirements
- Node ≥ 18  
- npm ≥ 9  
- (optional) Docker ≥ 24

### 💻 Local Development

```bash
# 1. Clone repository
git clone https://github.com/yourusername/gaia-cluster-viewer.git
cd gaia-cluster-viewer

# 2. Install dependencies
npm install

# 3. Run the dev server
npm run dev
```

App will be available at **http://localhost:5173**

### 🐳 Using Docker (recommended for production)

```bash
docker compose up --build
```

Frontend runs on port 5173, backend API (FastAPI) on port 8000.  
To rebuild after code changes:

```bash
docker compose down
docker compose up --build
```

---

## 🧮 Gaia DR3 Filtering & Membership

This app isolates probable cluster members using Gaia DR3 astrometric and photometric parameters.

### 1️⃣ Quality Cuts

| Filter | Default | Description |
|:--|:--:|:--|
| **RUWE ≤ 1.4** | ✅ | Keeps well-behaved astrometric fits |
| **visibility_periods_used ≥ 8** | ✅ | Ensures sufficient observation epochs |
| **Exclude duplicated_source** | ✅ | Removes duplicates |
| **G ≤ 21.0**, **BP–RP ∈ [−0.5, 3.5]** |  | Removes noisy/extreme photometry |

---

### 2️⃣ Kinematic Selection

The cluster centroid in proper-motion (+ parallax) space is estimated from stars within the *inner core radius* (default 2′), then an elliptical 3D cut is applied:

$$
\left(\frac{\varpi - \tilde{\varpi}}{\sigma_\varpi}\right)^2
+
\left(\frac{\mu_{\alpha*} - \tilde{\mu}_{\alpha*}}{\sigma_{\mu_{\alpha*}}}\right)^2
+
\left(\frac{\mu_\delta - \tilde{\mu}_\delta}{\sigma_{\mu_\delta}}\right)^2
\le k^2
$$

Where:

- \( \tilde{\mu}_{\alpha*}, \tilde{\mu}_\delta, \tilde{\varpi} \) are median values of inner-core stars  
- \( \sigma \) are robust scales (IQR / 1.349 or std)  
- \( k \) is the kinematic threshold (default **3.0**)

Enable or disable the parallax term with **Use parallax**.

---

### 3️⃣ Radial Velocity (optional)

$$
|v_r - v_{r, \text{center}}| \le \Delta v
$$

(default ±15 km/s).

---

### 4️⃣ Geometry & Modes

- **Field of View (FoV):** defines the spatial extent of the query  
- **Inner Core Radius:** defines the centroid region only  
- **Live Mode:** dynamic updates while adjusting sliders  
- **Apply Mode:** manual updates for large datasets

---

## 🎨 Plot Styles

Two visual styles are available for both plots:

| Mode | Description |
|:--|:--|
| **Modern** | High-contrast, uniform symbols, orange–cyan colour scheme |
| **Classic** | Realistic astronomical palette: <br>• Star size ∝ brightness (G mag) <br>• Colour ≈ spectral type using the *jet* colormap |

Switch between modes via the **Style** dropdown in the Filters panel.

---

## ✨ Controls Overview

- 🧮 **Filter Controls** – adjustable thresholds for RUWE, colour range, and kinematic cut  
- 🌠 **Show Variable Stars** – mark variable sources with a purple ×  
- 🎨 **Style Mode** – toggle between Modern and Classic  
- 📊 **Collapsible Filters Panel** – keep the UI clean when exploring data

---

## 🧰 Project Structure

```
src/
 ├── components/
 │   ├── FiltersPanel.tsx
 │   ├── SkyPlot.tsx
 │   ├── HRDiagram.tsx
 │   ├── styles/
 │   │   ├── skyStyles.ts
 │   │   └── hrStyles.ts
 │   └── Info.tsx
 ├── hooks/
 │   └── useFilters.ts
 ├── types/
 │   └── index.ts
 ├── App.tsx
 └── main.tsx
```

---

## ⚙️ Environment Variables

Create a `.env` file:

```bash
VITE_API_BASE=http://localhost:8000/api
```

---

## 🧑‍🔬 Tips

- Start with a moderate FoV (10–20′)
- If plots look noisy: lower `kSigma` or reduce FoV
- If losing members: increase `kSigma` or inner-core radius
- Compare **Classic** and **Modern** to reveal structure vs. realism

---

## 📜 License

MIT © 2025 Your Name or Organization  
Built with ❤️ using React, Vite, and TypeScript.
