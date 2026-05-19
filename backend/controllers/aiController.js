const axios = require("axios");
const Complaint = require("../models/Complaint");

const analyzeComplaint = async (req, res) => {
  const { title, description, category, complaintId } = req.body;

  try {
    const prompt = `
You are an AI assistant for a Smart Complaint Management System. Analyze the following complaint and respond ONLY in valid JSON format with no extra text.

Complaint Title: ${title}
Category: ${category}
Description: ${description}

Return exactly this JSON structure:
{
  "priority": "High" or "Medium" or "Low",
  "department": "name of the responsible department",
  "autoResponse": "a polite automated response message to the complainant (2-3 sentences)",
  "summary": "a brief 1-2 sentence summary of the complaint"
}
    `;

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "openai/gpt-oss-20b:free",
        messages: [{ role: "user", content: prompt }],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:5000",
          "X-Title": "Smart Complaint Management",
        },
      }
    );

    const raw = response.data.choices[0].message.content;
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    const aiResult = jsonMatch ? JSON.parse(jsonMatch[0]) : {
      priority: "Medium",
      department: "General Department",
      autoResponse: "Thank you for your complaint. We will look into it shortly.",
      summary: description.slice(0, 100),
    };

    // Save AI result to complaint if ID provided
    if (complaintId) {
      await Complaint.findByIdAndUpdate(complaintId, {
        aiAnalysis: aiResult,
      });
    }

    res.json({ success: true, aiAnalysis: aiResult });
  } catch (err) {
    console.error("AI Error:", err.response?.data || err.message);
    res.status(500).json({
      message: "AI server is busy right now. Please try again in a few seconds.",
      error: err.response?.data?.error?.message || err.message,
    });
  }
};

module.exports = { analyzeComplaint };