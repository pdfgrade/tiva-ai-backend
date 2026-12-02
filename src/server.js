import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json());

/*
  TIVA AI BUSINESS CALLING AGENT
  Version 1 MVP

  This version provides:
  - Business information
  - AI-style conversation flow
  - Interest detection
  - Do-not-call handling
  - Lead recording
  - Callback requests
  - Test endpoints

  Phone calling will be connected in the next stage.
*/

const business = {
  name: "Authorised Business Representative",
  offer: {
    name: "Commercial Space at Grace Plaza",
    price: "₦25,000,000",
    location: "Grace Plaza, Umuahia, Abia",
    type: "Commercial space",
    size: "23 sqm"
  }
};

const leads = [];
const doNotCall = new Set();

function detectIntent(message) {
  const text = message.toLowerCase().trim();

  if (
    text.includes("remove my number") ||
    text.includes("don't call") ||
    text.includes("do not call") ||
    text.includes("stop calling") ||
    text.includes("not interested")
  ) {
    return "DO_NOT_CALL";
  }

  if (
    text.includes("yes") ||
    text.includes("interested") ||
    text.includes("tell me more") ||
    text.includes("more information") ||
    text.includes("how much") ||
    text.includes("where") ||
    text.includes("details") ||
    text.includes("whatsapp") ||
    text.includes("speak with someone")
  ) {
    return "INTERESTED";
  }

  if (
    text.includes("call me later") ||
    text.includes("later") ||
    text.includes("another time") ||
    text.includes("busy")
  ) {
    return "CALLBACK";
  }

  if (
    text === "no" ||
    text.includes("not interested") ||
    text.includes("no thanks")
  ) {
    return "NOT_INTERESTED";
  }

  return "UNKNOWN";
}

function generateReply(message) {
  const intent = detectIntent(message);

  if (intent === "DO_NOT_CALL") {
    return {
      intent,
      reply:
        "I understand. I will record your request not to receive further calls. Thank you for your time. Have a great day."
    };
  }

  if (intent === "NOT_INTERESTED") {
    return {
      intent,
      reply:
        "No problem. Thank you for your time. Have a great day."
    };
  }

  if (intent === "CALLBACK") {
    return {
      intent,
      reply:
        "Certainly. I can record that you would like a callback from the authorised property team. What would be a convenient time for them to contact you?"
    };
  }

  if (intent === "INTERESTED") {
    return {
      intent,
      reply:
        `Thank you. The property is a ${business.offer.type} at ${business.offer.location}. The listed price is ${business.offer.price}. The listed size is ${business.offer.size}. If you would like the full information, I can record your interest and connect you with the authorised property team.`
    };
  }

  return {
    intent,
    reply:
      "I'm Tiva, an AI assistant calling on behalf of an authorised business representative. I can provide basic information about the approved property offer or connect you with the official property team."
  };
}

/*
  Health check
*/
app.get("/", (req, res) => {
  res.json({
    service: "Tiva AI Business Calling Agent",
    status: "online",
    version: "1.0.0"
  });
});

/*
  Approved business information
*/
app.get("/api/business", (req, res) => {
  res.json({
    business,
    approved: true
  });
});

/*
  Test conversation
*/
app.post("/api/chat", (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({
      error: "Message is required"
    });
  }

  const result = generateReply(message);

  res.json({
    success: true,
    ...result
  });
});

/*
  Record a lead
*/
app.post("/api/leads", (req, res) => {
  const {
    name,
    phone,
    interest,
    purpose,
    callbackTime
  } = req.body;

  if (!phone) {
    return res.status(400).json({
      error: "Phone number is required"
    });
  }

  if (doNotCall.has(phone)) {
    return res.status(403).json({
      error: "This phone number is on the Do Not Call list."
    });
  }

  const lead = {
    id: leads.length + 1,
    name: name || "Unknown",
    phone,
    interest: interest || "Interested",
    purpose: purpose || "Not specified",
    callbackTime: callbackTime || null,
    createdAt: new Date().toISOString(),
    status: "New"
  };

  leads.push(lead);

  res.status(201).json({
    success: true,
    lead
  });
});

/*
  Get leads
*/
app.get("/api/leads", (req, res) => {
  res.json({
    total: leads.length,
    leads
  });
});

/*
  Add phone number to Do Not Call list
*/
app.post("/api/do-not-call", (req, res) => {
  const { phone } = req.body;

  if (!phone) {
    return res.status(400).json({
      error: "Phone number is required"
    });
  }

  doNotCall.add(phone);

  res.json({
    success: true,
    message: "Phone number added to Do Not Call list."
  });
});

/*
  Check Do Not Call status
*/
app.get("/api/do-not-call/:phone", (req, res) => {
  const blocked = doNotCall.has(req.params.phone);

  res.json({
    phone: req.params.phone,
    doNotCall: blocked
  });
});

app.listen(PORT, () => {
  console.log(`Tiva AI backend running on port ${PORT}`);
});
