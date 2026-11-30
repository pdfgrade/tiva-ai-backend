import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "64kb" }));

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
  : null;

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "Tiva AI by PDFgrade",
    version: "0.3.0"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body?.message?.trim();

    if (!message) {
      return res.status(400).json({
        error: "Please send a message."
      });
    }

    if (!client) {
      return res.status(503).json({
        error: "AI connection is not configured yet."
      });
    }

    const response = await client.responses.create({
      model: "gpt-5-mini",
      instructions:
        "You are Tiva AI by PDFgrade. Be friendly, helpful and clear. " +
        "Never claim to have performed an action on the user's phone. " +
        "Ask for confirmation before sensitive actions.",
      input: message
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Tiva could not answer right now."
    });
  }
});

app.listen(port, () => {
  console.log(
    "Tiva AI backend is running on port " + port
  );
});
