# # 🛡️ VeriFact AI — Fake News Credibility Analyzer

**VeriFact AI** is a full-stack MERN web application that analyzes headlines, viral forwards, and news articles in real time using **Naive Bayes Natural Language Processing (NLP)** to evaluate credibility and generate **QR-verified downloadable PDF reports**.

---

## 🌐 Live Links
* **Live Web Application:** https://verifact-ai-8w8d.onrender.com
* **GitHub Repository:** https://github.com/mythilichinnu81-commits/verifact-ai

---

## ✨ Key Features
* **Real-Time Credibility Analysis:** Classifies input text as **REAL** or **FAKE** with a confidence probability score using a lightweight Naive Bayes NLP text classifier.
* **Quick Test Samples:** Built-in sample presets (`Fake Sample 1/2`, `Real Sample 1/2`) for instant one-click testing.
* **QR-Verified PDF Reports:** Generates downloadable PDF verification certificates embedded with a scannable QR code and unique Report ID to prevent tampering.
* **Persistent Verification Logs:** Stores recent analysis history, timestamps, and scores in **MongoDB** for auditability.
* **24/7 Cloud Availability:** Deployed on **Render** with continuous uptime monitoring.

---

## 🛠️ Tech Stack
| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, Bootstrap, React.js (CDN), JavaScript (ES6+) |
| **Backend** | Node.js, Express.js (REST API) |
| **NLP & Reporting** | Naive Bayes Text Classification, PDFKit / jsPDF, QR Code Generator |
| **Database** | MongoDB & Mongoose ODM |
| **Deployment** | GitHub, Render Cloud, UptimeRobot |

---

## ⚙️ System Architecture
1. **Input Submission:** User pastes a news article/headline or selects a quick test sample.
2. **NLP Classification:** Express REST API (`POST /predict`) tokenizes the text and computes Naive Bayes log-probabilities to determine credibility.
3. **Database Logging:** Verification metadata, classification status, and confidence score are persisted in MongoDB.
4. **QR PDF Export:** User downloads a tamper-evident PDF certificate (`POST /download-pdf`) containing a unique verification ID and scannable QR code.

---

## 🚀 Local Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/mythilichinnu81-commits/verifact-ai.git](https://github.com/mythilichinnu81-commits/verifact-ai.git)
   cd verifact-ai
   
