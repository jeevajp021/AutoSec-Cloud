# AutoSec Cloud
**An Intent-Driven DevSecOps Engine with DPDP Compliance-as-Code**

AutoSec Cloud is a self-service platform that lets a developer deploy a secure, budget-capped, DPDP-compliant application to AWS by uploading a zip file and answering three questions — turning cloud security and Indian data-protection compliance from manual expert work into automated, auditable infrastructure code.

**Author:** Jeeva JP, Cyber Security Practitioner  
**Domain:** Cloud Security, DevSecOps, FinOps  

---

## 🚀 Features

1. **Intent-Based UI:** A simple web dashboard accepting a `.zip` code upload and a configuration form (budget tier, security tier, DPDP compliance toggle).
2. **Shift-Left Security Gate:** Automated pre-deployment scanning using **Trivy** (fs mode for CVEs, secrets, IaC) and **Semgrep** (SAST). Blocks deployment if CRITICAL or HIGH severity threats are found.
3. **Zero-Touch Containerization:** Automatic language detection (Python, Node.js) and Docker image generation.
4. **AWS Serverless Orchestration:** Automated deployment to Amazon ECR and AWS App Runner via `boto3`.
5. **DPDP Compliance-as-Code:** Enforces data localization to `ap-south-1` (Mumbai) and provisions a customer-managed AWS KMS key for AES-256 encryption at rest.
6. **FinOps Cost Control:** CloudWatch idle-traffic monitor and an auto-pause Lambda function to scale idle App Runner costs to near-zero.

---

## 📂 Project Structure

```text
AutoSec-Cloud-Project/
│
├── frontend/                               # MODULE 1: Intent Gateway UI
│   ├── index.html                          # Glassmorphism dashboard
│   ├── style.css                           
│   └── app.js                              # Handles fetch() API calls and terminal rendering
│
├── backend/                                # MODULE 3: Orchestration API
│   ├── main.py                             # FastAPI entry point (/api/deploy)
│   ├── file_manager.py                     # Safe zip extraction and zip-slip guards
│   ├── container_engine.py                 # Language detection and Docker builds
│   ├── cloud_orchestrator.py               # boto3 ECR and App Runner deployment
│   ├── compliance_manager.py               # KMS encryption path and DPDP tags
│   └── finops_lambda.py                    # Auto-Pause lambda function code
│
├── security/                               # MODULE 2: Security Gate
│   ├── security_gate.py                    # Subprocess logic for Trivy/Semgrep
│   └── test_vulnerable_code/               # Seeded vulnerable apps for testing the gate
│
├── docs/                                   # MODULE 4: Documentation
│   ├── AutoSec_Cloud_Report.docx
│   ├── IEEE_Conference_Paper.pdf
│   └── Defense_Presentation.pptx
│
├── requirements.txt                        # Python dependencies
└── README.md