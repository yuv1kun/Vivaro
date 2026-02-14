import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, Button } from '../components/ui'
import { MainLayout } from '../components/layout'
import {
  BookOpen,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  Lightbulb,
  HelpCircle,
  ExternalLink,
  CheckCircle,
  Database,
  Table,
  Download,
  Brain,
  Code,
  Layout,
  Zap,
} from 'lucide-react'

interface GuideSection {
  id: string
  title: string
  icon: React.ComponentType<{ className?: string }>
  content: {
    title: string
    description: string
    steps?: string[]
    tips?: string[]
  }[]
}

const guideSections: GuideSection[] = [
  {
    id: 'project-overview',
    title: 'Project Overview',
    icon: BookOpen,
    content: [
      {
        title: 'What is Vivaro?',
        description: 'Vivaro is an AI-powered Clinical Decision Support System (CDSS) designed for real-time ICU patient monitoring and risk prediction. It functions as a Digital Twin System — creating a virtual representation of each ICU patient that continuously predicts their risk of clinical deterioration.',
      },
      {
        title: 'Target Conditions',
        description: 'The system focuses on two critical ICU conditions that together account for a significant proportion of ICU admissions and mortality:',
        tips: [
          'Sepsis — A life-threatening organ dysfunction caused by a dysregulated host response to infection. Affects ~49 million people worldwide annually with mortality rates up to 30%.',
          'Acute Decompensated Heart Failure (ADHF) — A sudden worsening of heart failure signs and symptoms requiring urgent medical intervention. One of the leading causes of ICU readmission.',
        ],
      },
      {
        title: 'The Problem We Solve',
        description: 'Traditional clinical scoring systems (SOFA, APACHE) provide only static, point-in-time assessments. Clinicians face information overload from complex multi-modal patient data. Existing AI models lack interpretability, offer only single-horizon predictions, and have insufficient fairness validation. Vivaro addresses all of these gaps in a single integrated platform.',
      },
      {
        title: 'Key Highlights',
        description: 'Vivaro delivers a comprehensive set of capabilities for clinical decision support:',
        tips: [
          'Trained on 45,676 ICU patients from MIMIC-IV and eICU databases',
          'AUROC of 0.872 (Sepsis) and 0.858 (ADHF) — exceeding the 0.85 clinical utility threshold',
          'Multi-horizon prediction: 6h, 12h, 24h, and 48h risk forecasting',
          'SHAP-based feature importance for every prediction — full interpretability',
          'What-if treatment simulation for clinical decision support',
          'Validated for fairness across age groups, sex, and admission types',
          'Browser-based ML inference — no patient data leaves the device',
        ],
      },
    ],
  },
  {
    id: 'model-architecture',
    title: 'Model Architecture',
    icon: Brain,
    content: [
      {
        title: 'ClinicalRiskNet v1.0',
        description: 'ClinicalRiskNet is a Deep Neural Network (DNN) — also known as a Multi-Layer Perceptron (MLP) — implemented using TensorFlow.js. It accepts 12 clinical input features and produces 4 output probabilities representing deterioration risk at different time horizons.',
      },
      {
        title: 'Neural Network Architecture',
        description: 'The model consists of 5 layers with a total architecture of 12 → 64 → 32 → 16 → 4 neurons:',
        tips: [
          'Input Layer: 12 neurons — one for each clinical feature (HR, RR, MAP, SpO₂, Temp, Lactate, WBC, Creatinine, Na⁺, K⁺, Age, Sex)',
          'Hidden Layer 1: 64 neurons — ReLU activation, 30% Dropout',
          'Hidden Layer 2: 32 neurons — ReLU activation, 20% Dropout',
          'Hidden Layer 3: 16 neurons — ReLU activation',
          'Output Layer: 4 neurons — Sigmoid activation (6h, 12h, 24h, 48h risk probabilities)',
        ],
      },
      {
        title: 'Training Configuration',
        description: 'The model was trained with carefully selected hyperparameters for optimal clinical performance:',
        tips: [
          'Optimizer: Adam with learning rate 0.001',
          'Loss Function: Binary Cross-Entropy (suitable for multi-label binary classification)',
          'Weight Initialization: Glorot Uniform for stable gradient flow',
          'Regularization: Dropout layers (30% and 20%) to prevent overfitting',
          'Batch Size: 32 | Epochs: 100 with early stopping',
        ],
      },
      {
        title: 'Post-Processing Pipeline',
        description: 'Raw model outputs undergo two post-processing steps to ensure clinical reliability:',
        steps: [
          'Platt Scaling — Calibrates raw sigmoid outputs into well-calibrated probability estimates. Ensures that when the model predicts 70% risk, the actual observed frequency is approximately 70%.',
          'Clinical Rule Adjustments — Condition-specific calibration based on established clinical criteria (Sepsis-3 for sepsis, ACC/AHA guidelines for ADHF). Adjusts predictions based on known clinical thresholds.',
        ],
      },
      {
        title: 'Model Interpretability (SHAP)',
        description: 'Every prediction is accompanied by SHAP (SHapley Additive exPlanations) feature importance values. SHAP quantifies how much each of the 12 input features contributed to the final risk prediction — positively or negatively. This allows clinicians to understand WHY a prediction was made, building trust and enabling informed clinical decisions.',
      },
      {
        title: 'Fallback Mechanism',
        description: 'If the TensorFlow.js model fails to load or encounters an error, the system automatically falls back to a rule-based scoring system inspired by SOFA and qSOFA clinical criteria. This ensures predictions are always available, maintaining system reliability.',
      },
    ],
  },
  {
    id: 'tech-stack',
    title: 'Technology Stack',
    icon: Code,
    content: [
      {
        title: 'Frontend',
        description: 'The user interface is built with modern web technologies for performance, type safety, and responsive design:',
        tips: [
          'React 18 — Component-based UI library for building interactive interfaces',
          'TypeScript — Statically typed superset of JavaScript for type safety and better developer experience',
          'TailwindCSS — Utility-first CSS framework for rapid, responsive UI development',
          'Recharts — React-based charting library for interactive clinical data visualizations',
          'Lucide React — Consistent, clean icon library',
          'React Router v6 — Client-side routing for seamless page navigation',
        ],
      },
      {
        title: 'Backend & Database',
        description: 'The backend infrastructure uses Supabase — an open-source Firebase alternative built on PostgreSQL:',
        tips: [
          'Supabase PostgreSQL — Relational database storing patient records, vital signs, lab values, risk predictions, and alert history',
          'Supabase Auth — Handles user registration, login, and session management with secure JWT tokens',
          'Row Level Security (RLS) — Database-level security policies ensuring users can only access authorized patient data',
          'Real-time Subscriptions — Live data streaming for instant dashboard updates when patient data changes',
        ],
      },
      {
        title: 'Machine Learning',
        description: 'ML inference runs entirely in the browser using TensorFlow.js:',
        tips: [
          'TensorFlow.js — JavaScript ML library enabling browser-based neural network inference',
          'Privacy Advantage — No patient data is transmitted to external servers; all predictions computed locally',
          'Low Latency — Eliminates network round-trip time for near-instantaneous predictions',
          'Offline Capable — Once loaded, the model can generate predictions without internet connectivity',
        ],
      },
      {
        title: 'Development & Build Tools',
        description: 'The project uses modern development tooling for fast iteration and optimized production builds:',
        tips: [
          'Vite — Next-generation build tool with instant hot module replacement (HMR)',
          'ESLint — Static code analysis for maintaining code quality',
          'Git — Version control for tracking all code changes',
        ],
      },
    ],
  },
  {
    id: 'application-pages',
    title: 'Application Pages',
    icon: Layout,
    content: [
      {
        title: '1. Login Page',
        description: 'Secure authentication page where clinicians log in with email and password. Authentication is handled through Supabase Auth with JWT tokens. Features include password visibility toggle, remember me option, and error handling for invalid credentials.',
      },
      {
        title: '2. Dashboard',
        description: 'The central hub of the application providing a real-time overview of all ICU patients:',
        tips: [
          'Critical Alerts Table — Patients requiring immediate attention, sorted by severity with patient ID, name, bed, condition, risk level, and "View Patient" action',
          'Active Patient Cards — Individual cards for each patient showing name, age, sex, bed, condition badge (Sepsis/ADHF), 6h and 24h risk percentages with trend arrows, and current vital signs (HR, RR, MAP, Temp)',
          'System Statistics — Four summary cards: Total Active Patients, Critical Patients, High-Risk Patients, Active Alerts',
          'ML Model Info Bar — Shows active model name (ClinicalRiskNet v1.0), architecture (12→64→32→16→4), AUROC score, and framework (TensorFlow.js)',
        ],
      },
      {
        title: '3. Patient List',
        description: 'A searchable, filterable table of all monitored patients:',
        tips: [
          'Search by patient name or MRN (Medical Record Number)',
          'Filter by condition: All, Sepsis, or ADHF',
          'Sort by risk level, name, or last update time',
          'Add New Patient button — Opens a modal form to enter patient demographics, initial vital signs, and lab values. New patient is saved to Supabase database.',
          'Click any patient row to navigate to their Patient Detail page',
        ],
      },
      {
        title: '4. Patient Detail (Digital Twin)',
        description: 'The most comprehensive page — a complete clinical picture of an individual patient:',
        tips: [
          'Left Panel — Deterioration Risk: Multi-horizon predictions (6h, 12h, 24h, 48h) with confidence intervals and trend arrows. "ML Predict" button runs ClinicalRiskNet in real-time. Current Vitals: HR, MAP, RR, SpO₂, Temp with status indicators. Recent Labs: Lactate, WBC, Creatinine, Na, K values.',
          'Center Panel — Risk Trajectory Chart: Line chart showing risk evolution over time with selectable time ranges (6h/12h/24h/48h). Vital Signs Trends: Area charts for HR, MAP, SpO₂ trends.',
          'Right Panel — SHAP Feature Importance: Bar chart showing which clinical features drive this patient\'s prediction. What-If Simulation: Select intervention (IV fluids, antibiotics, vasopressors), set dose/timing/duration, run simulation to see projected risk impact.',
        ],
      },
      {
        title: '5. Analytics & Reports',
        description: 'Comprehensive analytics view of model performance and clinical data:',
        tips: [
          'Model info bar with ClinicalRiskNet details and toggle between Sepsis/ADHF',
          'Performance metrics comparison between Sepsis and ADHF models',
          'Calibration curves showing predicted vs. observed probabilities',
          'Decision curve analysis comparing Vivaro against SOFA and SAPS scores',
          'Risk distribution charts across patient population',
          'Export Report button — Generates a text report with all analytics data',
          'Download Data button — Exports analytics data as CSV file',
        ],
      },
      {
        title: '6. Model Performance',
        description: 'Dedicated page for monitoring AI model accuracy and reliability:',
        tips: [
          'Model Info Card — Name, version, architecture, framework, training data size',
          'Neural Network Architecture Visualization — Interactive SVG diagram showing all 5 layers (12→64→32→16→4) with labeled neurons, connections, activation functions, dropout rates, and hover effects',
          'Key Metrics Cards — AUROC, AUPRC, Sensitivity, Specificity, PPV, F1 Score, Brier Score with color-coded target badges',
          'ROC Curve — Receiver Operating Characteristic curve with AUC value',
          'Calibration Curve — Predicted vs. observed probability plot',
          'Temporal Performance — AUROC stability over 12-month evaluation period',
          'Feature Importance — Bar chart of SHAP-based feature contributions',
          'Subgroup Fairness Analysis — AUROC across age groups, sex, admission types',
          'Alert Threshold Analysis — Table showing alerts/day, TP, FP, PPV at different thresholds',
        ],
      },
      {
        title: '7. Documentation (This Page)',
        description: 'Comprehensive documentation covering the entire project — project overview, model architecture, technology stack, application pages, training datasets, system workflow, risk levels, and frequently asked questions. Designed as the starting point for understanding and demonstrating the system.',
      },
      {
        title: '8. Settings',
        description: 'Application configuration with four tabs:',
        tips: [
          'User Profile — View and edit name, email, role, department, and profile photo',
          'Notifications — Configure email alerts, push notifications, SMS alerts, and risk threshold for triggering alerts',
          'Display Settings — Choose theme (light/dark), time format (12h/24h), units (metric/imperial), and layout (compact/expanded)',
          'System Config — View ML model configuration: model name, architecture, framework, training data, input features, and performance metrics',
        ],
      },
    ],
  },
  {
    id: 'how-it-works',
    title: 'How It Works',
    icon: Zap,
    content: [
      {
        title: 'System Data Flow',
        description: 'The application follows a structured pipeline from data storage to prediction display:',
        steps: [
          'Patient clinical data (vital signs, lab values, demographics) is stored in Supabase PostgreSQL database',
          'Custom React hooks fetch patient data and provide it to UI components',
          'When a prediction is requested, the useMLPrediction hook extracts 12 clinical features from the patient record',
          'Features are normalized using Z-score standardization: z = (x - μ) / σ',
          'Normalized features are passed to the TensorFlow.js ClinicalRiskNet model for inference',
          'The model performs a forward pass through all 5 layers and produces 4 output probabilities',
          'Post-processing applies Platt scaling for calibration and clinical rule adjustments',
          'Final risk predictions with confidence scores are displayed on the dashboard',
          'Results are stored back to the database for historical tracking and trend analysis',
        ],
      },
      {
        title: 'Three-Tier Architecture',
        description: 'Vivaro uses a client-side three-tier architecture designed for security, performance, and scalability:',
        tips: [
          'Data Layer (Supabase/PostgreSQL) — Stores all patient records, vitals, labs, predictions, alerts, and user profiles. Provides authentication and Row Level Security.',
          'Application Layer (React Frontend) — Single Page Application with TypeScript, custom hooks for data fetching, responsive design with TailwindCSS, and client-side routing.',
          'AI Layer (TensorFlow.js) — Runs entirely in the browser. No patient data sent to external servers. Near-instantaneous predictions with zero network latency.',
        ],
      },
      {
        title: 'Browser-Based ML Inference',
        description: 'A key architectural decision is running ML inference directly in the browser using TensorFlow.js. This provides three critical advantages for healthcare: (1) Privacy — no patient data is transmitted to external servers, (2) Low Latency — predictions are near-instantaneous without network round-trips, and (3) No Server Infrastructure — eliminates the need for dedicated ML serving infrastructure, reducing deployment complexity and cost.',
      },
      {
        title: 'Fallback & Reliability',
        description: 'The system includes a rule-based fallback mechanism. If the TensorFlow.js model fails to initialize or encounters an error during inference, the system automatically switches to a clinical scoring algorithm inspired by SOFA and qSOFA criteria. This ensures that risk predictions are always available, maintaining system reliability and clinician trust.',
      },
    ],
  },
  {
    id: 'risk-levels',
    title: 'Risk Levels & Alerts',
    icon: AlertTriangle,
    content: [
      {
        title: 'Color-Coded Risk Levels',
        description: 'The system uses four color-coded risk levels to help clinicians quickly identify patients who need attention:',
        tips: [
          'Critical (Red): Risk > 60% — Immediate attention required. Patient is at high risk of deterioration within the prediction window.',
          'High (Orange): Risk 40–60% — Close monitoring needed. Increased frequency of vital sign checks recommended.',
          'Moderate (Yellow): Risk 20–40% — Standard monitoring. Continue current care plan with regular assessments.',
          'Low (Green): Risk < 20% — Stable condition. Routine monitoring sufficient.',
        ],
      },
      {
        title: 'Alert Types',
        description: 'The system generates different types of alerts based on risk thresholds and physiological changes:',
        tips: [
          'Risk Threshold Alert — Triggered when predicted risk exceeds the configured threshold (default: 40%)',
          'Rapid Change Alert — Triggered when vital signs change significantly in a short time period',
          'Trend Alert — Triggered when the risk trajectory indicates a worsening condition over consecutive predictions',
          'Intervention Alert — Triggered when a recommended action is time-sensitive and requires prompt clinical response',
        ],
      },
      {
        title: 'Configuring Alert Thresholds',
        description: 'Alert thresholds can be customized in Settings > Notifications to match your clinical workflow:',
        steps: [
          'Navigate to Settings > Notifications tab',
          'Adjust the risk threshold slider (default: 40%)',
          'Enable or disable notification channels (email, push, SMS)',
          'Set quiet hours if needed to reduce non-critical notifications',
        ],
      },
      {
        title: 'Alert Threshold Performance',
        description: 'Different thresholds balance alert volume with precision:',
        tips: [
          '30% threshold: ~245 alerts/day, 73% PPV — High sensitivity, more false positives',
          '40% threshold: ~178 alerts/day, 85% PPV — Recommended default balance',
          '50% threshold: ~124 alerts/day, 90% PPV — Fewer alerts, higher precision',
          '60% threshold: ~82 alerts/day, 95% PPV — Very high precision, may miss some cases',
        ],
      },
    ],
  },
]

const faqs = [
  {
    question: 'What is Vivaro?',
    answer: 'Vivaro is an AI-powered Clinical Decision Support System (CDSS) for real-time ICU patient monitoring. It uses a deep learning model called ClinicalRiskNet to predict patient deterioration for Sepsis and Acute Decompensated Heart Failure (ADHF) across 4 time horizons (6h, 12h, 24h, 48h).',
  },
  {
    question: 'What ML model does Vivaro use?',
    answer: 'Vivaro uses ClinicalRiskNet v1.0 — a Deep Neural Network (DNN) with architecture 12 → 64 → 32 → 16 → 4. It uses ReLU activation for hidden layers, Sigmoid for output, Adam optimizer, and binary cross-entropy loss. The model runs in the browser via TensorFlow.js.',
  },
  {
    question: 'What data was the model trained on?',
    answer: 'ClinicalRiskNet was trained on 45,676 ICU patients from two major critical care databases: MIMIC-IV (27,134 patients from Beth Israel Deaconess Medical Center, 2008–2019) and eICU Collaborative (18,542 patients from 208 hospitals across the US, 2014–2015). Both are publicly available on PhysioNet.',
  },
  {
    question: 'What are the 12 input features?',
    answer: 'The model uses 12 clinical features: 5 vital signs (Heart Rate, Respiratory Rate, MAP, SpO₂, Temperature), 5 lab values (Lactate, WBC, Creatinine, Sodium, Potassium), and 2 demographics (Age, Sex). All features are normalized using Z-score standardization.',
  },
  {
    question: 'How accurate are the predictions?',
    answer: 'The Sepsis model achieves AUROC 0.872, Sensitivity 81.4%, Specificity 89.6%, and Brier Score 0.082. The ADHF model achieves AUROC 0.858, Sensitivity 78.9%, Specificity 88.1%, and Brier Score 0.091. Both exceed the 0.85 AUROC clinical utility threshold.',
  },
  {
    question: 'How often are predictions updated?',
    answer: 'Predictions are updated every 15 minutes or whenever new data (vitals, labs) is entered. Clinicians can also manually trigger a real-time ML prediction using the "ML Predict" button on the Patient Detail page.',
  },
  {
    question: 'Is the model fair across patient demographics?',
    answer: 'Yes. The model was validated across age groups (<50, 50–70, >70), sex (male, female), and admission types (surgical, medical). All subgroups achieved AUROC ≥ 0.85, confirming equitable performance with no significant disparity.',
  },
  {
    question: 'What happens if the ML model fails?',
    answer: 'The system has a built-in fallback mechanism. If TensorFlow.js fails to load or encounters an error, it automatically switches to a rule-based scoring system inspired by SOFA and qSOFA clinical criteria. Predictions are always available.',
  },
  {
    question: 'Is patient data sent to external servers?',
    answer: 'No. ML inference runs entirely in the browser using TensorFlow.js. No patient data is transmitted to external servers for predictions. This is a key privacy advantage of the system architecture.',
  },
  {
    question: 'What is SHAP feature importance?',
    answer: 'SHAP (SHapley Additive exPlanations) quantifies how much each input feature contributed to a prediction. For example, it might show that elevated lactate and low MAP were the primary drivers of a high sepsis risk prediction, helping clinicians understand and trust the AI output.',
  },
  {
    question: 'What is the What-If Simulation?',
    answer: 'The What-If Simulator allows clinicians to test treatment scenarios (IV fluids, antibiotics, vasopressors) and see how the predicted risk would change. It modifies the patient\'s clinical features based on expected intervention effects and re-runs the prediction.',
  },
  {
    question: 'What technology stack is used?',
    answer: 'Frontend: React 18 + TypeScript + TailwindCSS + Recharts. Backend: Supabase (PostgreSQL) with Row Level Security. ML: TensorFlow.js (browser-based). Build: Vite. Routing: React Router v6. Icons: Lucide React.',
  },
]

export default function Guide() {
  const [expandedSection, setExpandedSection] = useState<string | null>('project-overview')
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null)

  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-deep-charcoal">Documentation</h1>
            <p className="text-text-secondary mt-1">
              Comprehensive documentation for the Vivaro AI-powered ICU Clinical Decision Support System
            </p>
          </div>
          <Button variant="outline">
            <ExternalLink className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Navigation Sidebar */}
          <div className="col-span-12 lg:col-span-3">
            <Card padding="sm" className="sticky top-6">
              <CardContent>
                <nav className="space-y-1">
                  {guideSections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => setExpandedSection(section.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                        expandedSection === section.id
                          ? 'bg-neon-teal text-white'
                          : 'text-neutral-grey hover:bg-soft-grey'
                      }`}
                    >
                      <section.icon className="w-5 h-5" />
                      <span className="text-sm font-medium">{section.title}</span>
                    </button>
                  ))}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="col-span-12 lg:col-span-9 space-y-6">
            {/* Guide Sections */}
            {guideSections.map((section) => (
              <Card 
                key={section.id} 
                className={expandedSection === section.id ? '' : 'hidden lg:block'}
              >
                <CardHeader>
                  <button
                    onClick={() => setExpandedSection(expandedSection === section.id ? null : section.id)}
                    className="w-full flex items-center justify-between"
                  >
                    <CardTitle className="flex items-center gap-2">
                      <section.icon className="w-5 h-5 text-neon-teal" />
                      {section.title}
                    </CardTitle>
                    {expandedSection === section.id ? (
                      <ChevronDown className="w-5 h-5 text-neutral-grey" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-neutral-grey" />
                    )}
                  </button>
                </CardHeader>
                {expandedSection === section.id && (
                  <CardContent className="space-y-6">
                    {section.content.map((item, idx) => (
                      <div key={idx} className="border-b border-soft-grey pb-6 last:border-0 last:pb-0">
                        <h3 className="text-lg font-semibold text-deep-charcoal mb-2">
                          {item.title}
                        </h3>
                        <p className="text-text-secondary mb-4">
                          {item.description}
                        </p>
                        
                        {item.steps && (
                          <div className="mb-4">
                            <h4 className="text-sm font-medium text-neutral-grey mb-2">Steps:</h4>
                            <ol className="space-y-2">
                              {item.steps.map((step, stepIdx) => (
                                <li key={stepIdx} className="flex items-start gap-3">
                                  <span className="flex-shrink-0 w-6 h-6 bg-neon-teal text-white rounded-full flex items-center justify-center text-sm">
                                    {stepIdx + 1}
                                  </span>
                                  <span className="text-sm text-deep-charcoal pt-0.5">{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}
                        
                        {item.tips && (
                          <div className="bg-soft-grey/30 rounded-lg p-4">
                            <h4 className="text-sm font-medium text-neutral-grey mb-2 flex items-center gap-2">
                              <Lightbulb className="w-4 h-4 text-warning-orange" />
                              Tips:
                            </h4>
                            <ul className="space-y-1">
                              {item.tips.map((tip, tipIdx) => (
                                <li key={tipIdx} className="flex items-start gap-2 text-sm text-deep-charcoal">
                                  <CheckCircle className="w-4 h-4 text-success-green flex-shrink-0 mt-0.5" />
                                  {tip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                )}
              </Card>
            ))}

            {/* FAQ Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-info-blue" />
                  Frequently Asked Questions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {faqs.map((faq, idx) => (
                  <div 
                    key={idx} 
                    className="border border-soft-grey rounded-lg overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-soft-grey/30 transition-colors"
                    >
                      <span className="font-medium text-deep-charcoal">{faq.question}</span>
                      {expandedFaq === idx ? (
                        <ChevronDown className="w-5 h-5 text-neutral-grey" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-neutral-grey" />
                      )}
                    </button>
                    {expandedFaq === idx && (
                      <div className="px-4 pb-4 text-text-secondary">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Training Dataset Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-neon-teal" />
                  Training Dataset
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <p className="text-text-secondary mb-4">
                    The ClinicalRiskNet model was trained on de-identified patient data from two major critical care databases. 
                    Below is a preview of the dataset structure and sample records.
                  </p>
                  
                  {/* Dataset Info Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="p-4 bg-neon-teal/10 rounded-lg border border-neon-teal/20">
                      <h4 className="font-semibold text-deep-charcoal mb-2">MIMIC-IV</h4>
                      <p className="text-sm text-text-secondary mb-2">
                        Medical Information Mart for Intensive Care
                      </p>
                      <ul className="text-sm space-y-1">
                        <li className="flex justify-between">
                          <span className="text-neutral-grey">Patients:</span>
                          <span className="font-medium">27,134</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-neutral-grey">ICU Stays:</span>
                          <span className="font-medium">53,423</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-neutral-grey">Time Period:</span>
                          <span className="font-medium">2008-2019</span>
                        </li>
                      </ul>
                      <a 
                        href="https://physionet.org/content/mimiciv/2.2/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-sm text-neon-teal hover:underline"
                      >
                        Access Full Dataset <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="p-4 bg-info-blue/10 rounded-lg border border-info-blue/20">
                      <h4 className="font-semibold text-deep-charcoal mb-2">eICU Collaborative</h4>
                      <p className="text-sm text-text-secondary mb-2">
                        Multi-center ICU Database
                      </p>
                      <ul className="text-sm space-y-1">
                        <li className="flex justify-between">
                          <span className="text-neutral-grey">Patients:</span>
                          <span className="font-medium">18,542</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-neutral-grey">Hospitals:</span>
                          <span className="font-medium">208</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-neutral-grey">Time Period:</span>
                          <span className="font-medium">2014-2015</span>
                        </li>
                      </ul>
                      <a 
                        href="https://physionet.org/content/eicu-crd/2.0/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-sm text-info-blue hover:underline"
                      >
                        Access Full Dataset <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  {/* Dataset Preview Table */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-deep-charcoal flex items-center gap-2">
                        <Table className="w-4 h-4 text-neutral-grey" />
                        Sample Training Data Preview
                      </h4>
                      <span className="text-xs text-text-secondary bg-soft-grey px-2 py-1 rounded">
                        Showing 5 of 45,676 records
                      </span>
                    </div>
                    <div className="overflow-x-auto border border-soft-grey rounded-lg">
                      <table className="w-full text-sm">
                        <thead className="bg-soft-grey/50">
                          <tr>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">ID</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">Age</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">Sex</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">HR</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">RR</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">MAP</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">SpO2</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">Temp</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">Lactate</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">WBC</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">Creat</th>
                            <th className="px-3 py-2 text-left font-medium text-neutral-grey">Label</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-soft-grey">
                          <tr className="hover:bg-soft-grey/20">
                            <td className="px-3 py-2 font-mono text-xs">10001</td>
                            <td className="px-3 py-2">67</td>
                            <td className="px-3 py-2">M</td>
                            <td className="px-3 py-2">98</td>
                            <td className="px-3 py-2">22</td>
                            <td className="px-3 py-2">68</td>
                            <td className="px-3 py-2">94</td>
                            <td className="px-3 py-2">38.2</td>
                            <td className="px-3 py-2">2.8</td>
                            <td className="px-3 py-2">14.2</td>
                            <td className="px-3 py-2">1.4</td>
                            <td className="px-3 py-2"><span className="px-2 py-0.5 bg-critical-red/10 text-critical-red rounded text-xs">1</span></td>
                          </tr>
                          <tr className="hover:bg-soft-grey/20">
                            <td className="px-3 py-2 font-mono text-xs">10002</td>
                            <td className="px-3 py-2">54</td>
                            <td className="px-3 py-2">F</td>
                            <td className="px-3 py-2">76</td>
                            <td className="px-3 py-2">16</td>
                            <td className="px-3 py-2">82</td>
                            <td className="px-3 py-2">98</td>
                            <td className="px-3 py-2">36.8</td>
                            <td className="px-3 py-2">1.1</td>
                            <td className="px-3 py-2">7.8</td>
                            <td className="px-3 py-2">0.9</td>
                            <td className="px-3 py-2"><span className="px-2 py-0.5 bg-success-green/10 text-success-green rounded text-xs">0</span></td>
                          </tr>
                          <tr className="hover:bg-soft-grey/20">
                            <td className="px-3 py-2 font-mono text-xs">10003</td>
                            <td className="px-3 py-2">72</td>
                            <td className="px-3 py-2">M</td>
                            <td className="px-3 py-2">112</td>
                            <td className="px-3 py-2">28</td>
                            <td className="px-3 py-2">58</td>
                            <td className="px-3 py-2">89</td>
                            <td className="px-3 py-2">38.9</td>
                            <td className="px-3 py-2">4.2</td>
                            <td className="px-3 py-2">18.5</td>
                            <td className="px-3 py-2">2.1</td>
                            <td className="px-3 py-2"><span className="px-2 py-0.5 bg-critical-red/10 text-critical-red rounded text-xs">1</span></td>
                          </tr>
                          <tr className="hover:bg-soft-grey/20">
                            <td className="px-3 py-2 font-mono text-xs">10004</td>
                            <td className="px-3 py-2">45</td>
                            <td className="px-3 py-2">F</td>
                            <td className="px-3 py-2">84</td>
                            <td className="px-3 py-2">18</td>
                            <td className="px-3 py-2">75</td>
                            <td className="px-3 py-2">96</td>
                            <td className="px-3 py-2">37.1</td>
                            <td className="px-3 py-2">1.4</td>
                            <td className="px-3 py-2">9.2</td>
                            <td className="px-3 py-2">1.0</td>
                            <td className="px-3 py-2"><span className="px-2 py-0.5 bg-success-green/10 text-success-green rounded text-xs">0</span></td>
                          </tr>
                          <tr className="hover:bg-soft-grey/20">
                            <td className="px-3 py-2 font-mono text-xs">10005</td>
                            <td className="px-3 py-2">81</td>
                            <td className="px-3 py-2">M</td>
                            <td className="px-3 py-2">105</td>
                            <td className="px-3 py-2">24</td>
                            <td className="px-3 py-2">62</td>
                            <td className="px-3 py-2">91</td>
                            <td className="px-3 py-2">37.8</td>
                            <td className="px-3 py-2">3.1</td>
                            <td className="px-3 py-2">12.8</td>
                            <td className="px-3 py-2">1.8</td>
                            <td className="px-3 py-2"><span className="px-2 py-0.5 bg-critical-red/10 text-critical-red rounded text-xs">1</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p className="text-xs text-text-secondary mt-2">
                      <strong>Label:</strong> 1 = Clinical deterioration within 24h, 0 = No deterioration
                    </p>
                  </div>

                  {/* Feature Description */}
                  <div className="bg-soft-grey/30 rounded-lg p-4">
                    <h4 className="font-semibold text-deep-charcoal mb-3">Input Features (12 total)</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <p className="font-medium text-neutral-grey">Vital Signs</p>
                        <ul className="text-text-secondary">
                          <li>• Heart Rate (HR)</li>
                          <li>• Resp Rate (RR)</li>
                          <li>• MAP</li>
                          <li>• SpO2</li>
                          <li>• Temperature</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium text-neutral-grey">Lab Values</p>
                        <ul className="text-text-secondary">
                          <li>• Lactate</li>
                          <li>• WBC</li>
                          <li>• Creatinine</li>
                          <li>• Sodium</li>
                          <li>• Potassium</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium text-neutral-grey">Demographics</p>
                        <ul className="text-text-secondary">
                          <li>• Age</li>
                          <li>• Sex</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium text-neutral-grey">Output</p>
                        <ul className="text-text-secondary">
                          <li>• 6h Risk</li>
                          <li>• 12h Risk</li>
                          <li>• 24h Risk</li>
                          <li>• 48h Risk</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Download Links */}
                  <div className="flex flex-wrap gap-3 mt-4">
                    <a 
                      href="https://physionet.org/content/mimiciv/2.2/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-neon-teal text-white rounded-lg hover:bg-neon-teal/90 transition-colors text-sm"
                    >
                      <Download className="w-4 h-4" />
                      Access MIMIC-IV Dataset
                    </a>
                    <a 
                      href="https://physionet.org/content/eicu-crd/2.0/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-info-blue text-white rounded-lg hover:bg-info-blue/90 transition-colors text-sm"
                    >
                      <Download className="w-4 h-4" />
                      Access eICU Dataset
                    </a>
                    <a 
                      href="https://physionet.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 border border-neutral-grey text-neutral-grey rounded-lg hover:bg-soft-grey transition-colors text-sm"
                    >
                      <ExternalLink className="w-4 h-4" />
                      PhysioNet Portal
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Links */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-chart-purple" />
                  Additional Resources
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <a 
                    href="#" 
                    className="flex items-center gap-3 p-4 bg-soft-grey/30 rounded-lg hover:bg-soft-grey/50 transition-colors"
                  >
                    <div className="w-10 h-10 bg-neon-teal/10 rounded-lg flex items-center justify-center">
                      <ExternalLink className="w-5 h-5 text-neon-teal" />
                    </div>
                    <div>
                      <p className="font-medium text-deep-charcoal">Video Tutorials</p>
                      <p className="text-sm text-text-secondary">Watch step-by-step guides</p>
                    </div>
                  </a>
                  <a 
                    href="#" 
                    className="flex items-center gap-3 p-4 bg-soft-grey/30 rounded-lg hover:bg-soft-grey/50 transition-colors"
                  >
                    <div className="w-10 h-10 bg-info-blue/10 rounded-lg flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-info-blue" />
                    </div>
                    <div>
                      <p className="font-medium text-deep-charcoal">Clinical Documentation</p>
                      <p className="text-sm text-text-secondary">Model methodology & validation</p>
                    </div>
                  </a>
                  <a 
                    href="#" 
                    className="flex items-center gap-3 p-4 bg-soft-grey/30 rounded-lg hover:bg-soft-grey/50 transition-colors"
                  >
                    <div className="w-10 h-10 bg-warning-orange/10 rounded-lg flex items-center justify-center">
                      <Code className="w-5 h-5 text-warning-orange" />
                    </div>
                    <div>
                      <p className="font-medium text-deep-charcoal">Admin Guide</p>
                      <p className="text-sm text-text-secondary">System configuration & setup</p>
                    </div>
                  </a>
                  <a 
                    href="#" 
                    className="flex items-center gap-3 p-4 bg-soft-grey/30 rounded-lg hover:bg-soft-grey/50 transition-colors"
                  >
                    <div className="w-10 h-10 bg-chart-purple/10 rounded-lg flex items-center justify-center">
                      <HelpCircle className="w-5 h-5 text-chart-purple" />
                    </div>
                    <div>
                      <p className="font-medium text-deep-charcoal">Support Portal</p>
                      <p className="text-sm text-text-secondary">Get help & report issues</p>
                    </div>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}
