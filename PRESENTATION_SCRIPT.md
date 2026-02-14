# VIVARO — Presentation Script
### AI-Powered Clinical Decision Support System for ICU Patient Monitoring

**Estimated Duration:** 15–20 minutes + 5 minutes Q&A

---

## SLIDE 1 — Title Slide
**[Show: Title slide with project name, your name, guide name, institution]**

> Good morning/afternoon everyone. My name is [Your Name], and today I'll be presenting my internship project — **Vivaro**, an AI-powered Clinical Decision Support System designed for real-time ICU patient monitoring and risk prediction.

> The name "Vivaro" is inspired by the Latin word for "to live" — which perfectly captures the purpose of this project: helping clinicians save lives through early detection of patient deterioration.

---

## SLIDE 2 — Table of Contents
**[Show: Agenda slide]**

> Here's a quick overview of what I'll be covering today. I'll start with the problem we're solving, walk you through the objectives, explain the methodology and model architecture, demonstrate the application, share the results, and conclude with future scope.

---

## SLIDE 3 — Introduction
**[Show: Introduction slide]**

> So, what is Vivaro? It is a full-stack web application that acts as a **Digital Twin System** for ICU patients. It uses a deep learning model called **ClinicalRiskNet** to predict patient deterioration for two critical conditions:

> **First, Sepsis** — a life-threatening organ dysfunction caused by infection. Sepsis affects nearly 49 million people worldwide each year and has a mortality rate of up to 30%.

> **Second, ADHF** — Acute Decompensated Heart Failure — a sudden worsening of heart failure symptoms that requires immediate medical intervention.

> Why does this matter? ICU mortality rates range from 10 to 29 percent globally. Studies have shown that early detection of deterioration can reduce mortality by up to 20 percent. However, traditional clinical scoring systems like SOFA and APACHE provide only static assessments — they lack real-time predictive capability. That's the gap Vivaro fills.

---

## SLIDE 4 — Problem Statement
**[Show: Problem statement slide]**

> Let me explain the core challenges we're addressing:

> **First**, early detection of deteriorating ICU patients is extremely challenging with traditional clinical assessment methods. Clinicians rely on periodic manual checks and static scoring systems.

> **Second**, existing scoring systems provide point-in-time assessments, not continuous real-time predictions. By the time a score indicates danger, the window for optimal intervention may have already passed.

> **Third**, clinicians face information overload — they're dealing with complex, multi-modal patient data from monitors, lab results, and clinical notes simultaneously.

> **Fourth**, there's a lack of interpretable AI in clinical settings. Even when AI models exist, clinicians often can't understand WHY a prediction was made, which reduces trust and adoption.

> And **finally**, there's insufficient fairness validation — most existing models haven't been validated across different patient demographics to ensure equitable performance.

---

## SLIDE 5 — Objectives
**[Show: Objectives slide]**

> Based on these challenges, we defined five key objectives:

> **One** — Develop ClinicalRiskNet, a high-performance deep learning model for predicting patient deterioration in Sepsis and ADHF.

> **Two** — Build an intuitive, user-friendly web application for real-time ICU patient monitoring and risk assessment.

> **Three** — Enable clinical interpretability through SHAP-based feature importance, so clinicians can understand what's driving each prediction.

> **Four** — Support clinical decision-making by implementing what-if simulation tools that allow clinicians to explore different treatment scenarios.

> **Five** — Ensure model fairness by validating equitable performance across different patient demographics — age groups, sex, and admission types.

---

## SLIDE 6 — Literature Survey
**[Show: Literature survey table]**

> Before building Vivaro, we conducted a thorough literature survey. Let me highlight the key studies:

> Seymour et al. in 2016 established the Sepsis-3 clinical criteria, but their approach relies on static scoring without real-time prediction.

> Rajkomar et al. in 2018 demonstrated that deep learning can be applied to electronic health records, but their work had limited interpretability.

> Lundberg and Lee in 2017 introduced SHAP — SHapley Additive exPlanations — for model interpretability, but it hadn't been applied to clinical prediction systems.

> Johnson et al. created the MIMIC-III database, and Pollard et al. created the eICU database — both are publicly available critical care datasets that we used for training.

> The key **research gap** we identified is that no existing system combines real-time multi-horizon prediction, interpretability, treatment simulation, AND fairness validation in a single clinical tool. That's exactly what Vivaro does.

---

## SLIDE 7 — Methodology
**[Show: Methodology slide with 4 phases]**

> Our methodology followed four phases:

> **Phase 1 — Data Collection and Preparation.** We used two major critical care databases: MIMIC-IV with 27,134 patients and eICU Collaborative with 18,542 patients — totaling 45,676 patients. We extracted 12 clinical features: 5 vital signs — heart rate, respiratory rate, MAP, SpO2, and temperature; 5 lab values — lactate, WBC, creatinine, sodium, and potassium; and 2 demographics — age and sex. All features were normalized using Z-score normalization.

> **Phase 2 — Model Development.** We built a Deep Neural Network with the architecture 12 input neurons, followed by hidden layers of 64, 32, and 16 neurons, and 4 output neurons. We used ReLU activation for hidden layers and Sigmoid for the output. We applied Platt scaling for probability calibration and SHAP for feature importance.

> **Phase 3 — Application Development.** We built the frontend using React with TypeScript and TailwindCSS, the backend using Supabase with PostgreSQL, ML inference using TensorFlow.js running directly in the browser, and data visualization using Recharts.

> **Phase 4 — Testing and Deployment.** We conducted unit testing, integration testing, UI/UX testing, fairness validation across demographics, and deployed to production.

---

## SLIDE 8 — System Architecture
**[Show: Architecture diagram]**

> Here's the system architecture. The application follows a three-tier architecture:

> At the **data layer**, we have Supabase — a PostgreSQL database that stores patient records, vital signs, lab values, and alert history. It uses Row Level Security for data protection.

> At the **application layer**, we have a React frontend that fetches data through custom React hooks. The UI is built with TypeScript for type safety and TailwindCSS for styling.

> At the **AI layer**, we have TensorFlow.js running the ClinicalRiskNet model directly in the browser. This means predictions happen locally — no patient data needs to be sent to external servers, which is critical for healthcare privacy.

> The data flow is: patient data is stored in Supabase, the React app fetches it, passes it to TensorFlow.js for inference, displays predictions on the dashboard, and stores results back to the database for tracking.

---

## SLIDE 9 — Model Architecture
**[Show: Neural network diagram — the one we built in the app]**

> Now let me explain the ClinicalRiskNet model architecture in detail.

> The model is a **Deep Neural Network** — also called a Feedforward Neural Network or Multi-Layer Perceptron.

> **Input Layer** — 12 neurons, one for each clinical feature. The vital signs are heart rate, respiratory rate, mean arterial pressure, oxygen saturation, and temperature. The lab values are lactate, white blood cell count, creatinine, sodium, and potassium. And the demographics are age and sex.

> **Hidden Layer 1** — 64 neurons with ReLU activation and 30% dropout for regularization.

> **Hidden Layer 2** — 32 neurons with ReLU activation and 20% dropout.

> **Hidden Layer 3** — 16 neurons with ReLU activation.

> **Output Layer** — 4 neurons with Sigmoid activation, each producing a probability between 0 and 1 for a different time horizon: 6 hours, 12 hours, 24 hours, and 48 hours.

> The model uses the Adam optimizer with a learning rate of 0.001 and binary cross-entropy as the loss function. After raw predictions, we apply Platt scaling for probability calibration and clinical rule adjustments based on established medical criteria like Sepsis-3.

---

## SLIDE 10 — Application Demo
**[Show: Live app or screenshots — walk through each page]**

> Now let me walk you through the actual application. Vivaro has 8 fully functional pages. Let me demonstrate each one.

### Page 1 — Login Page
> The application starts with a **secure login page**. Users authenticate with their email and password. The authentication is handled through Supabase Auth, ensuring secure access to patient data.

### Page 2 — Dashboard
> After logging in, users land on the **Dashboard** — the central hub of the application.

> At the top, you can see **Critical Alerts** — a table showing patients who need immediate attention, with their patient ID, name, bed number, condition, risk level, and a button to view the patient.

> Below that are **Active Patient Cards** — each card shows the patient's name, age, sex, bed number, condition badge (Sepsis or ADHF), 6-hour and 24-hour risk percentages with trend indicators, and current vital signs — heart rate, respiratory rate, MAP, and temperature. Each card has an "Open Digital Twin" button.

> At the bottom, we have **System Statistics** — total active patients, critical patients, high-risk patients, and active alerts. And finally, an **ML Model Info bar** showing the active model name, architecture, AUROC score, and framework.

### Page 3 — Patient List
> The **Patient List** page provides a searchable, filterable table of all patients. You can search by name or MRN, filter by condition (Sepsis or ADHF), and sort by risk level. There's also an **"Add New Patient"** button that opens a modal form where you can enter patient details, initial vital signs, and lab values. The new patient is saved to the Supabase database.

### Page 4 — Patient Detail
> This is the most comprehensive page. When you click on a patient, you see their **Digital Twin** — a complete clinical picture.

> On the **left panel**, you see:
> - **Deterioration Risk** — predictions for 6h, 12h, 24h, and 48h with confidence intervals and trend arrows. There's an "ML Predict" button that runs the ClinicalRiskNet model in real-time.
> - **Current Vitals** — heart rate, MAP, respiratory rate, SpO2, and temperature with status indicators.
> - **Recent Labs** — lactate, WBC, creatinine, sodium, and potassium values.

> In the **center panel**, you see:
> - **Risk Trajectory Chart** — a line chart showing how the patient's risk has changed over time, with selectable time ranges of 6h, 12h, 24h, and 48h.
> - **Vital Signs Trends** — area charts showing heart rate, MAP, and SpO2 trends over time.

> On the **right panel**, you see:
> - **Feature Importance** — a SHAP-based bar chart showing which clinical features are driving this patient's risk prediction. For example, for a sepsis patient, lactate and MAP might be the top contributors.
> - **What-If Simulation** — this is a unique feature. Clinicians can select an intervention type like IV fluids, antibiotics, or vasopressors, set the timing, dose, and duration, and run a simulation to see how the predicted risk would change. This helps clinicians make informed treatment decisions.

### Page 5 — Analytics
> The **Analytics** page provides a comprehensive view of model performance and clinical analytics.

> It shows the model info bar with ClinicalRiskNet details, performance metrics comparison between Sepsis and ADHF models, calibration curves, decision curve analysis comparing our model against SOFA and SAPS scores, and risk distribution charts.

> There are two functional buttons: **"Export Report"** generates a text report with all analytics data, and **"Download Data"** exports the data as a CSV file.

### Page 6 — Model Performance
> The **Model Performance** page is dedicated to monitoring the AI model's accuracy and reliability.

> At the top, you see the model info card and a toggle to switch between Sepsis and ADHF models.

> Below that is the **Neural Network Architecture visualization** — an interactive SVG diagram showing all 5 layers of the ClinicalRiskNet model with labeled neurons, connection lines, activation functions, and dropout rates. You can hover over neurons and layers to highlight connections.

> Then we have **7 key metric cards** — AUROC, AUPRC, Sensitivity, Specificity, PPV, F1 Score, and Brier Score — each with a color-coded badge indicating whether it meets the target threshold.

> Below that are four charts: the **ROC Curve**, **Calibration Curve**, **Temporal Performance Stability** showing AUROC over time, and **Feature Importance** bar chart.

> And at the bottom, **Subgroup Fairness Analysis** showing AUROC across age groups, sex, and admission types — all within acceptable range — and an **Alert Threshold Analysis** table.

### Page 7 — User Guide
> The **User Guide** page provides complete documentation for the application.

> It includes a **Getting Started** section with step-by-step instructions, an **FAQ** section answering common questions about the model and its accuracy, and a **Training Dataset** section with preview cards for MIMIC-IV and eICU databases, a sample data table showing actual feature values, feature descriptions, and direct links to the PhysioNet datasets.

### Page 8 — Settings
> The **Settings** page has four tabs:

> - **User Profile** — view and edit your name, email, role, and department.
> - **Notifications** — configure email alerts, push notifications, SMS alerts, and set the risk threshold for alerts.
> - **Display Settings** — choose theme, time format, units, and layout preferences.
> - **System Config** — view ML model configuration including model name, architecture, framework, training data, input features, and performance metrics.

---

## SLIDE 11 — Results & Model Performance
**[Show: Performance metrics table and charts]**

> Now let me share the results. Here are the key performance metrics:

> For the **Sepsis Model**: AUROC of 0.872, Sensitivity of 81%, Specificity of 89%, F1 Score of 0.79, Brier Score of 0.082, and Expected Calibration Error of 0.031.

> For the **ADHF Model**: AUROC of 0.858, Sensitivity of 78%, Specificity of 87%, F1 Score of 0.76, Brier Score of 0.091, and ECE of 0.038.

> Key findings:
> - Both models exceed the 0.85 AUROC threshold considered necessary for clinical utility.
> - The predictions are well-calibrated with ECE below 0.04, meaning when the model says there's a 70% risk, the actual observed frequency is close to 70%.
> - High specificity of 87-89% reduces false alarms and alert fatigue — a major problem in ICUs.
> - The model performs equitably across all patient subgroups — age groups, sex, and admission types — with no significant performance disparity.

---

## SLIDE 12 — Tech Stack
**[Show: Technology stack slide]**

> Here's a quick overview of the technology stack:

> **Frontend:** React with TypeScript for type-safe development, TailwindCSS for responsive styling, Recharts for interactive data visualizations, and Lucide for icons.

> **Backend:** Supabase — an open-source Firebase alternative built on PostgreSQL. It provides the database, authentication, and Row Level Security.

> **Machine Learning:** TensorFlow.js for browser-based neural network inference — no server-side ML infrastructure needed.

> **Development Tools:** Vite as the build tool, ESLint for code quality, and Git for version control.

---

## SLIDE 13 — Future Scope
**[Show: Future scope slide]**

> Looking ahead, there are several exciting directions for Vivaro:

> In the **short term**, we plan to integrate with Electronic Health Record systems for seamless data flow, develop a mobile application for bedside decision support, and add real-time alert notifications via SMS and email.

> In the **medium term**, we want to expand to multi-condition prediction — adding acute kidney injury and respiratory failure. We also plan to implement continuous model retraining with new patient data and develop personalized treatment recommendations.

> In the **long term**, we envision federated learning for privacy-preserving multi-hospital collaboration, causal inference for understanding intervention effects, regulatory approval through FDA and CE marking, and deployment across multiple hospital systems.

---

## SLIDE 14 — Conclusion
**[Show: Conclusion slide]**

> To conclude:

> We successfully developed **ClinicalRiskNet**, a deep learning model achieving an AUROC of 0.872 for Sepsis and 0.858 for ADHF — both exceeding the clinical utility threshold.

> We built a complete **full-stack web application** with 8 functional pages for real-time ICU patient monitoring, including features like what-if simulation, SHAP-based interpretability, and model fairness analysis.

> We implemented **interpretable AI** — clinicians can see exactly which features are driving each prediction, building trust in the system.

> We validated **model fairness** across patient demographics, ensuring equitable performance for all patient groups.

> Vivaro demonstrates that AI can meaningfully enhance clinical decision-making in critical care while maintaining transparency, trust, and clinical utility.

> Thank you.

---

## SLIDE 15 — References
**[Show: References slide]**

> Here are the key references for this project. I'll keep this slide available for anyone who wants to look at the specific papers and datasets we used.

---

## SLIDE 16 — Thank You & Q&A
**[Show: Thank you slide with contact details]**

> Thank you for your time and attention. I'm happy to take any questions. I also have the live application running if anyone would like a more detailed demonstration of any specific feature.

---

## ANTICIPATED Q&A — Prepare for These Questions

### Q: Why did you choose a Deep Neural Network over Random Forest or other algorithms?
> DNNs natively support multi-output prediction — we need 4 time horizons simultaneously. They capture complex non-linear interactions between clinical features automatically. And TensorFlow.js allows browser-based inference, which is critical for healthcare privacy — no patient data leaves the browser.

### Q: How is the model different from existing clinical scoring systems like SOFA?
> SOFA provides a static, point-in-time assessment. Vivaro provides continuous, real-time predictions across 4 time horizons with confidence scores. It also provides interpretability through SHAP values and what-if simulation — features that SOFA doesn't offer.

### Q: How do you ensure the model is fair across different patient groups?
> We validated performance across age groups (under 50, 50-70, over 70), sex (male/female), and admission types (surgical/medical). All subgroups achieved AUROC above 0.85, confirming equitable performance.

### Q: What happens if the ML model fails?
> The system has a fallback mechanism. If the TensorFlow.js model fails, it automatically switches to a rule-based scoring system inspired by SOFA and qSOFA clinical criteria. Predictions are always available.

### Q: Why TensorFlow.js instead of a server-side model?
> Healthcare data is sensitive. By running inference in the browser, no patient data needs to be sent to external servers. This simplifies deployment, reduces latency, and addresses privacy concerns.

### Q: What is the clinical significance of AUROC 0.872?
> An AUROC of 0.5 means random guessing. An AUROC of 1.0 means perfect prediction. In clinical AI, an AUROC above 0.85 is generally considered clinically useful. Our model at 0.872 for Sepsis means it correctly ranks a deteriorating patient higher than a stable patient 87.2% of the time.

### Q: How does the What-If Simulation work?
> The simulation takes the current patient's clinical features, applies the selected intervention's expected physiological effects (e.g., IV fluids reducing lactate, vasopressors increasing MAP), and re-runs the prediction with modified inputs. This shows clinicians the potential impact of different treatment choices.

---

## PRESENTATION TIPS

- **Pace:** Speak slowly and clearly. Aim for 15-20 minutes.
- **Demo:** Have the app running at http://localhost:5173 for live demonstration.
- **Eye contact:** Look at the audience, not the screen.
- **Emphasis:** Spend extra time on Slides 9 (Model Architecture), 10 (Demo), and 11 (Results).
- **Confidence:** You built this from scratch — own it.
