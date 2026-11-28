const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const natural = require("natural");
const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));
// MongoDB Connection (with automatic fallback if local MongoDB is not running)
let isMongoConnected = false;
let memoryReports = [];

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/fakenewsdb";
mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 })
  .then(() => {
    isMongoConnected = true;
    console.log("MongoDB Connected");
  })
  .catch(() => {
    isMongoConnected = false;
    console.log("Local MongoDB not found - Running in In-Memory Storage mode!");
  });

const ReportSchema = new mongoose.Schema({
  reportId: String,
  newsText: String,
  label: String,
  confidence: Number,
  createdAt: { type: Date, default: Date.now }
});
const Report = mongoose.model("Report", ReportSchema);

// Train NLP Classifier
const classifier = new natural.BayesClassifier();

classifier.addDocument("Government announces new education policy and scholarship scheme for students", "REAL");
classifier.addDocument("Scientists discover high levels of water ice on the lunar surface", "REAL");
classifier.addDocument("Reserve Bank updates digital payment security guidelines for banks", "REAL");
classifier.addDocument("Prime Minister inaugurates new highway project connecting major cities", "REAL");
classifier.addDocument("Health ministry releases annual vaccination report showing steady progress", "REAL");

classifier.addDocument("Breaking news aliens landed in New York City and took over the mayor office", "FAKE");
classifier.addDocument("Drink this magic lemon juice every morning to cure all diseases in 24 hours", "FAKE");
classifier.addDocument("Secret celebrity scandal proves the moon landing was filmed in a basement", "FAKE");
classifier.addDocument("Shocking truth doctors do not want you to know about eating plastic", "FAKE");
classifier.addDocument("Free smartphones distributed to everyone who forwards this message ten times", "FAKE");

classifier.train();

// API: Analyze News
app.post("/api/predict", async (req, res) => {
  try {
    const { newsText } = req.body;
    if (!newsText || !newsText.trim()) {
      return res.status(400).json({ error: "Please enter news text" });
    }

    const classifications = classifier.getClassifications(newsText);
    const topResult = classifications[0];
    const totalScore = classifications.reduce((sum, item) => sum + item.value, 0);
    const confidence = totalScore > 0
      ? Math.min(99.5, Math.max(55.0, ((topResult.value / totalScore) * 100))).toFixed(1)
      : 75.0;

    const reportData = {
      _id: Date.now().toString(),
      reportId: "FND-" + Date.now(),
      newsText,
      label: topResult.label,
      confidence: Number(confidence),
      createdAt: new Date()
    };

    if (isMongoConnected) {
      const saved = await Report.create(reportData);
      return res.json(saved);
    } else {
      memoryReports.unshift(reportData);
      return res.json(reportData);
    }
  } catch (err) {
    res.status(500).json({ error: "Server error during analysis" });
  }
});

// API: Get Recent History
app.get("/api/history", async (req, res) => {
  if (isMongoConnected) {
    const reports = await Report.find().sort({ createdAt: -1 }).limit(5);
    return res.json(reports);
  }
  res.json(memoryReports.slice(0, 5));
});

// API: Download PDF with QR Code
app.post("/api/download-pdf", async (req, res) => {
  const { reportId, newsText, label, confidence, createdAt } = req.body;
  const qrData = `ID: ${reportId} | Result: ${label} (${confidence}%)`;
  const qrImage = await QRCode.toDataURL(qrData);

  const doc = new PDFDocument();
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=${reportId}.pdf`);
  doc.pipe(res);

  doc.fontSize(20).text("Fake News Detection - Verification Report", { align: "center" });
  doc.moveDown();
  doc.fontSize(12).text(`Report ID: ${reportId}`);
  doc.text(`Date: ${new Date(createdAt).toLocaleString()}`);
  doc.moveDown();
  doc.fontSize(15).fillColor(label === "FAKE" ? "red" : "green").text(`Result: ${label} (Confidence: ${confidence}%)`);
  doc.fillColor("black").moveDown();
  doc.fontSize(12).text("Analyzed Content:");
  doc.fontSize(10).text(newsText.slice(0, 800));
  doc.moveDown();
  doc.image(qrImage, { width: 100 });
  doc.fontSize(9).text("Scan QR Code to Verify");
  doc.end();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));