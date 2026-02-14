# Vivaro - ICU Digital Twin System

A modern, AI-powered Digital Twin System for monitoring ICU patients with Sepsis and Acute Decompensated Heart Failure (ADHF). The system provides real-time risk predictions, physiological trajectory forecasts, and "what-if" treatment simulations to support clinical decision-making.

![Vivaro Dashboard](https://via.placeholder.com/800x400?text=Vivaro+ICU+Digital+Twin)

## Features

- **Real-time Patient Monitoring**: Track vital signs, lab values, and interventions
- **Multi-Horizon Risk Prediction**: 6h, 12h, 24h, and 48h deterioration risk forecasts
- **Physiological Trajectory Forecasting**: Predict future vital sign trends
- **What-If Treatment Simulation**: Test alternative treatment scenarios
- **Feature Importance Explainability**: Understand what's driving risk predictions
- **Clinical Timeline**: Complete patient history visualization
- **Model Performance Analytics**: AUROC, calibration curves, decision curves
- **Role-Based Access Control**: Clinician, Administrator, Researcher roles

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Backend**: Supabase (PostgreSQL + Auth)
- **Routing**: React Router v6

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
cd Vivaro
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials (optional for demo mode).

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:5173](http://localhost:5173) in your browser.

### Demo Login

Use any email and password to log in (demo mode accepts all credentials).

## Project Structure

```
src/
├── components/
│   ├── ui/           # Reusable UI components (Button, Card, Badge, Input)
│   ├── layout/       # Layout components (Sidebar, TopNav, MainLayout)
│   ├── charts/       # Chart components
│   └── patient/      # Patient-specific components
├── context/          # React Context providers
├── data/             # Mock data for demo
├── hooks/            # Custom React hooks
├── lib/              # Utility functions and Supabase client
├── pages/            # Page components
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── PatientDetail.tsx
│   ├── PatientList.tsx
│   ├── Analytics.tsx
│   └── Settings.tsx
├── types/            # TypeScript type definitions
├── App.tsx           # Main app component with routing
├── main.tsx          # Entry point
└── index.css         # Global styles
```

## Color Palette

### Primary Clinical Palette
- **Deep Charcoal**: #263238 - Background, sidebars
- **Neon Teal**: #26a69a - Primary actions, active states
- **Soft Teal**: #80cbc4 - Secondary elements
- **Clinical White**: #fafafa - Content backgrounds

### Alert Colors
- **Critical Red**: #ff1744 - High-risk alerts
- **Warning Orange**: #ff8a65 - Moderate risk
- **Success Green**: #4caf50 - Low risk, positive trends
- **Info Blue**: #2979ff - Informational elements

### Chart Colors (ICU Monitor Style)
- Heart Rate: #ff5252
- Respiratory: #76ff03
- Oxygen/SpO₂: #00b0ff
- Labs/Lactate: #ffea00
- Interventions: #e040fb

## Key Pages

### Dashboard
- Critical alerts panel
- Patient overview cards with risk indicators
- System statistics

### Patient Detail (Digital Twin)
- 4-panel layout: Status, Trajectory, Simulator, Timeline
- Real-time vital signs monitoring
- Interactive risk trajectory charts
- What-if treatment simulation
- Feature importance explainer

### Analytics
- Model performance metrics (AUROC, Brier, ECE)
- Calibration curves
- Decision curve analysis
- Fairness analysis by subgroup
- Simulation outcome distribution

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## License

MIT License - See LICENSE file for details.

## Acknowledgments

- Design inspired by modern clinical interfaces
- Built with healthcare UX best practices
- WCAG 2.1 AA accessibility compliance
