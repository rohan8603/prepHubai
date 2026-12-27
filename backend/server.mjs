import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();

app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server running on port 5000 🚀");
});

// Limit: 20 questions per IP in 15 minutes
const hits = new Map();
setInterval(() => hits.clear(), 15 * 60 * 1000);

async function askGemini(message) {
  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      signal: AbortSignal.timeout(45000),
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: "You are PrepHub AI, a tutor for Indian college students. Answer simply, in the student's language, in plain text." }],
        },
        contents: [{ role: "user", parts: [{ text: message }] }],
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const reply = data.candidates?.[0]?.content?.parts
    ?.filter((p) => !p.thought)
    .map((p) => p.text || "")
    .join("");
  if (!reply) throw new Error("Empty Gemini reply");
  return reply;
}

// Basic answers, used when GEMINI_API_KEY is not set. First match wins.
const answers = [
  [["string"], 'A String in Java is a sequence of characters used to store text.\n\nExample:\nString name = "Rohan";'],
  [["javascript"], "JavaScript makes websites interactive."],
  [["java"], "Java is a high-level, object-oriented programming language. It is used for Backend Development, Android Apps, Desktop Software and Enterprise Applications."],
  [["dbms"], "DBMS (Database Management System) is software used to store, organize, retrieve and manage data efficiently."],
  [["oop"], "OOPS has four main pillars:\n\n1. Encapsulation\n2. Inheritance\n3. Polymorphism\n4. Abstraction"],
  [["array"], "Array is a collection of same data type.\n\nExample:\nint[] arr = {1,2,3};"],
  [["placement"], "Placement Preparation Roadmap:\n\n• Aptitude\n• DSA\n• Java\n• DBMS\n• Operating System\n• Computer Networks\n• OOPS\n• Projects\n• Resume\n• Interview"],
  [["html"], "HTML is used to create the structure of web pages."],
  [["css"], "CSS is used to design web pages."],
  [["react"], "React is a JavaScript library for building user interfaces."],
  [["python"], "Python is widely used in AI, Machine Learning, Data Science and Automation."],
  [["c language"], "C is a procedural programming language."],
  [["algorithm"], "An Algorithm is a step-by-step procedure used to solve a problem."],
  [["data structure", "dsa"], "Data Structures include Array, Linked List, Stack, Queue, Tree and Graph."],
  [["resume"], "A good resume should contain Education, Skills, Projects, Internship, Achievements and Contact Details."],
  [["interview"], "Interview Preparation includes Technical Questions, HR Questions, Projects, Communication Skills and Mock Interviews."],
];

function keywordReply(message) {
  const text = message.toLowerCase();
  if (text === "c") return "C is a procedural programming language.";
  const found = answers.find(([keys]) => keys.some((k) => text.includes(k)));
  return found
    ? found[1]
    : "👋 Hello! I am PrepHub AI.\n\nYou can ask me about:\n\n• Java\n• Python\n• HTML\n• CSS\n• JavaScript\n• React\n• DBMS\n• OOPS\n• DSA\n• Placement\n• Resume\n• Interview\n• Engineering Subjects";
}

app.post("/chat", async (req, res) => {
  const message = req.body?.message;

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ reply: "Please enter a question." });
  }
  if (message.length > 4000) {
    return res.status(400).json({ reply: "Question is too long." });
  }

  const count = (hits.get(req.ip) || 0) + 1;
  hits.set(req.ip, count);
  if (count > 20) {
    return res.status(429).json({ reply: "Too many questions. Try again in 15 minutes." });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.json({ reply: keywordReply(message) });
  }

  try {
    res.json({ reply: await askGemini(message) });
  } catch (err) {
    console.error(err.message);
    res.status(502).json({ reply: "AI is not responding. Please try again." });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT} 🚀`);
});
