# PayPulse — AI Payment Incident Command Center

An AI-assisted payment incident monitoring and investigation platform that helps identify unusual payment failures, understand their impact, investigate possible causes, simulate response strategies, and monitor recovery indicators.

## Overview

Payment failures can occur because of bank errors, payment network issues, device-specific problems, or other operational disruptions. When failures happen across a particular combination of payment method, bank, location, device, or time, the issue may be difficult to identify by looking at overall success rates alone.

**PayPulse** analyses transaction data to identify unusual failure patterns and present the findings through an interactive Flask dashboard.

The project follows this workflow:

**Detect → Investigate → Quantify → Simulate → Recommend → Monitor**

## Key Features

### 1. Payment Health Dashboard
- Displays transaction volume and payment success rate.
- Highlights detected incidents.
- Shows estimated financial exposure and potential recovery.
- Presents investigation findings and recommended responses.

### 2. Anomaly Detection
- Analyses transaction failure patterns.
- Identifies unusual combinations of payment method, bank, state, device, and hour.
- Compares incident failure rates against the overall baseline.

### 3. Incident Fingerprinting
- Generates a unique incident fingerprint from the incident characteristics.
- Helps distinguish one detected incident from another.
- Provides a consistent identifier for investigation and monitoring.

### 4. AI-Assisted Investigation
- Presents an evidence-based investigation summary.
- Highlights the affected transaction segment and observed failure reasons.
- Helps explain why an incident may require attention.

*The current prototype uses rule-based, evidence-grounded investigation logic. It should not be described as a live external LLM integration unless such an integration is added.*

### 5. Blast Radius Analysis
- Examines the affected transaction segment.
- Helps understand which dimensions of the transaction data are associated with the incident.
- Provides context for assessing the scope of the disruption.

### 6. Financial Impact Analysis
- Estimates expected failures using the baseline failure rate.
- Calculates excess failures during the detected incident.
- Estimates transaction value at risk.
- Calculates potential recovery using an assumed recovery percentage.

### 7. Response Simulation
- Allows users to experiment with hypothetical response strategies.
- Supports changes to traffic rerouting percentage, incident duration, and traffic growth.
- Compares projected outcomes under different scenarios.

### 8. Recovery Monitoring
- Displays recovery-related indicators and incident status.
- Helps compare observed payment performance with the baseline.
- Provides a monitoring view for the detected incident.

## Project Architecture

```text
             TRANSACTION DATA
                    |
                    v
                 ANALYTICS
                    |
                    v
              ANOMALY ENGINE
                    |
                    v
            INCIDENT FINGERPRINT
                    |
                    v
             AI INVESTIGATOR
                    |
                    v
              BLAST RADIUS
                    |
                    v
            FINANCIAL IMPACT
                    |
                    v
            RESPONSE SIMULATOR
                    |
                    v
           RESPONSE RECOMMENDATION
                    |
                    v
            RECOVERY MONITORING
```

## Technology Stack

| Area | Technologies |
|---|---|
| Backend | Python, Flask |
| Data Analysis | Pandas, NumPy |
| Frontend | HTML, CSS, JavaScript |
| Data Storage | CSV |
| Analysis | Statistical and rule-based anomaly detection |
| Development | VS Code, GitHub |

## Project Structure

```text
PayPulse/
│
├── app.py
├── requirements.txt
│
├── data/
│   └── transactions.csv
│
├── services/
│   ├── __init__.py
│   ├── analytics.py
│   ├── anomaly.py
│   ├── investigator.py
│   ├── impact.py
│   ├── fingerprint.py
│   ├── blast_radius.py
│   ├── simulator.py
│   ├── recommendation.py
│   └── recovery.py
│
├── templates/
│   ├── dashboard.html
│   ├── incidents.html
│   ├── incident.html
│   ├── analytics.html
│   ├── simulator.html
│   └── recovery.html
│
├── static/
│   ├── style.css
│   ├── dashboard.js
│   ├── incidents.js
│   ├── analytics.js
│   ├── simulator.js
│   └── recovery.js
│
├── README.md
└── .gitignore
```

*The listed structure describes the main project files. Keep any additional files required by your actual working version.*

## How to Run the Project Locally

### Prerequisites
- Python installed on your computer.
- VS Code or another code editor.
- The project files and transaction dataset.

### 1. Download the repository

Download or clone the project to your computer and open the PayPulse folder in VS Code.

### 2. Install the dependencies

Open a terminal in the project folder and run:

```bash
pip install -r requirements.txt
```

### 3. Start the Flask application

Run:

```bash
python app.py
```

### 4. Open the dashboard

Open your browser and visit:

```text
http://127.0.0.1:5000/
```

Use the dashboard navigation to explore incidents, analytics, the response simulator, and recovery monitoring.

## Example Incident Demonstration

The project dataset contains 10,000 transaction records and an injected payment incident for demonstration.

In the example incident:

| Attribute | Observed value |
|---|---|
| Payment method | UPI |
| Bank | HDFC |
| State | Maharashtra |
| Device | Android |
| Hour | 20 |
| Transactions | 18 |
| Successful transactions | 1 |
| Failed transactions | 17 |
| Incident failure rate | 94.44% |
| Overall baseline failure rate | 8.25% |

The incident analysis estimates:

- **Failed transaction value:** ₹4,94,668
- **Estimated value at risk:** ₹4,27,323.61
- **Potential recovery estimate:** ₹2,99,126.53

These values demonstrate how PayPulse identifies a concentrated failure pattern and estimates its potential financial impact.

## Important Notes and Limitations

- The included dataset is synthetic/demo data, not real Razorpay customer or payment data.
- The incident is injected for demonstration and testing.
- Financial exposure and potential recovery are model estimates, not confirmed financial losses or actual recovered funds.
- The potential recovery estimate uses an assumed recovery percentage.
- Response simulation is hypothetical. It does not reroute real payment traffic or execute transactions.
- Recovery monitoring is based on the available dataset and application logic. It does not independently verify live post-intervention recovery.
- This project is a hackathon and portfolio prototype, not production payment infrastructure.

## Future Enhancements

- Integrate live payment event streams.
- Add a configurable external LLM investigation service.
- Improve anomaly detection with machine learning.
- Integrate real-time payment gateway monitoring.
- Add time-series recovery verification.
- Connect simulated response strategies to a controlled test environment.
- Add user authentication, role-based access, and audit logs.

## Project Purpose

PayPulse demonstrates how data analysis, anomaly detection, investigation logic, financial impact estimation, and response simulation can be combined into one payment incident management workflow.

**The goal is not only to detect payment failures, but also to help understand their scope, evaluate their impact, and make better-informed response decisions.**
