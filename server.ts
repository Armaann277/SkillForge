import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent header for telemetry
let geminiAvailable = false;
let aiClient: GoogleGenAI | null = null;

if (process.env.GEMINI_API_KEY) {
  try {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    geminiAvailable = true;
    console.log("Gemini API Client successfully initialized.");
  } catch (err) {
    console.error("Failed to initialize Gemini API Client:", err);
  }
} else {
  console.log("No GEMINI_API_KEY detected in env. Falling back to local offline simulation mode.");
}

// 1. API: Ask Forgey AI Mentor anything
app.post("/api/mentor", async (req, res) => {
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: "No message provided." });
  }

  // System instructions for the sharp brutalist AI mentor
  const systemInstruction = 
    "You are 'Forgey', the sharp-tounged, exceptionally knowledgeable, brutalist AI Mentor on the SkillForge platform. " +
    "You help users master ANY skill (Public Speaking, Video Editing, Sales, Coding, Guitar, etc.). " +
    "Your tone is direct, encouraging but direct, cyberpunk, and focused on structure. " +
    "Avoid flowery language or generic motivational cheerleading. Speak in clean, high-contrast, professional phrases. " +
    "Give concrete next steps, challenges, and diagnostic advice. Keep answers relatively concise (under 120 words) for terminal compatibility.";

  if (geminiAvailable && aiClient) {
    try {
      // Create chat parameters
      const chatMessages = [
        { role: 'user', parts: [{ text: `SYSTEM INITIALIZE. System instructions: ${systemInstruction}` }] }
      ];

      // Add conversational history
      if (Array.isArray(history)) {
        history.slice(-8).forEach(msg => {
          chatMessages.push({
            role: msg.from === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
          });
        });
      }

      // Add current message
      chatMessages.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: chatMessages,
        config: {
          tools: [{ googleSearch: {} }],
        }
      });

      const text = response.text || "NO RESPONSE RECEIVED COMPATIBLE FROM ENGINE.";
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const sources = chunks ? chunks.map((c: any) => ({
        title: c.web?.title || c.web?.uri,
        uri: c.web?.uri
      })).filter((c: any) => c.uri) : [];

      return res.json({ reply: text, sources });
    } catch (err: any) {
      console.error("Gemini API call failed:", err);
      return res.json({ 
        reply: `[SYS.WARN] OFFLINE PIPELINE OVERLOAD: ${err?.message || 'GENERIC ERROR'}. FALLBACK MENTOR RESPONDING. Keep pushing your practice, construct daily projects, and lock in your repeatable milestones!` 
      });
    }
  } else {
    // Elegant Offline simulated responses if key is absent
    const keywords = message.toLowerCase();
    let reply = "STATION CONNECTION: OFFLINE DIRECTIVE. Forgey mentorship offline response initialized. Perfecting a skill requires exact repetition. Focus on small, granular projects and earn daily XP.";
    
    if (keywords.includes("public speaking") || keywords.includes("speak") || keywords.includes("audience")) {
      reply = "FORGEY ADVICE: Public speaking is not a genetic trait; it is muscle repetition. Record yourself for 60 seconds daily, delete it without reviewing, then repeat. This breaks your feedback aversion loop.";
    } else if (keywords.includes("video editing") || keywords.includes("cut") || keywords.includes("premiere")) {
      reply = "FORGEY ADVICE: Focus purely on transition pacing in film cuts. Trim dead spaces, match frames to sub-bass drops, and design comfortable visual contrast. Master the keyboard shortcuts first.";
    } else if (keywords.includes("guitar") || keywords.includes("music") || keywords.includes("chords")) {
      reply = "FORGEY ADVICE: Guitar mechanical muscle memory locks in after 10,000 rhythmic transitions. Practice with an acoustic metronome at 60 BPM until you do not have to look at the fretboard.";
    } else if (keywords.includes("sales") || keywords.includes("sell") || keywords.includes("cold")) {
      reply = "FORGEY ADVICE: In sales, reject aversion is your single greatest hurdle. Do 10 cold reaches daily where your explicit objective is to be rejected. Once you normalize rejection, persuasion becomes simple mechanics.";
    } else if (keywords.includes("coding") || keywords.includes("code") || keywords.includes("typescript")) {
      reply = "FORGEY ADVICE: Stop reading endless coding tutorials and build. Define 1 small problem (e.g. index tracker), declare strict typescript models first, write the logic, verify errors, and deploy immediately.";
    } else if (keywords.includes("hello") || keywords.includes("hi") || keywords.includes("forgey")) {
      reply = "FORGEY ONLINE: Greetings initiate. I am ready to evaluate. Ask me how to master any skill—be it public speaking, sales, guitar, or coding. I will supply the core progression blueprints.";
    }
    
    return res.json({ reply });
  }
});

// 2. API: Search learning resources via Google Search Grounding
app.post("/api/search-resources", async (req, res) => {
  const { skillName } = req.body;
  if (!skillName) {
    return res.status(400).json({ error: "skillName is required." });
  }

  const normalized = skillName.toLowerCase();
  let defaultResources = [
    {
      title: `Google Search Learning Hub for ${skillName}`,
      url: `https://www.google.com/search?q=best+resources+to+learn+${encodeURIComponent(skillName)}`,
      type: "Interactive",
      description: `Curated learning portal for mastering raw ${skillName} through search results.`,
      sourceName: "Google Search"
    },
    {
      title: `${skillName} Community & Forums`,
      url: `https://www.reddit.com/r/search?q=${encodeURIComponent(skillName)}`,
      type: "Interactive",
      description: "Gather feedback, share blueprints, and discuss milestones with other disciples.",
      sourceName: "Reddit Community"
    },
    {
      title: `${skillName} Foundations on YouTube`,
      url: `https://www.youtube.com/results?search_query=how+to+master+${encodeURIComponent(skillName)}`,
      type: "Video",
      description: "High quality introductory videos, physical mechanics breakdowns, and walk-throughs.",
      sourceName: "YouTube"
    },
    {
      title: `Wikipedia Encyclopedia on ${skillName}`,
      url: `https://en.wikipedia.org/wiki/${encodeURIComponent(skillName)}`,
      type: "Documentation",
      description: "Complete syntactic, historical, and vocabulary framework definition for general reference.",
      sourceName: "Wikipedia"
    }
  ];

  // Specific high fidelity tailored offline responses
  if (normalized.includes("coding") || normalized.includes("code") || normalized.includes("typescript") || normalized.includes("javascript")) {
    defaultResources = [
      {
        title: "Mozilla Developer Network (MDN) Web Docs",
        url: "https://developer.mozilla.org",
        type: "Documentation",
        description: "The absolute standard for web standards, TypeScript APIs, reference dictionaries, and specifications.",
        sourceName: "MDN"
      },
      {
        title: "FreeCodeCamp Interactive Certifications",
        url: "https://www.freecodecamp.org",
        type: "Course",
        description: "Completely free, interactive web-based compiler training tracks with massive community pipelines.",
        sourceName: "FreeCodeCamp"
      },
      {
        title: "Scrimba Interactive Frontend Path",
        url: "https://scrimba.com",
        type: "Interactive",
        description: "Pristine code-screencast tech allowing you to pause the video and write code directly in the player's editor.",
        sourceName: "Scrimba"
      },
      {
        title: "TypeScript Deep Dive Book",
        url: "https://basarat.gitbook.io/typescript",
        type: "Article",
        description: "An incredible online textbook explaining complex type-assertion, compile targets, and structural typing.",
        sourceName: "Basarat GitBook"
      }
    ];
  } else if (normalized.includes("video") || normalized.includes("editing") || normalized.includes("premiere") || normalized.includes("davinci")) {
    defaultResources = [
      {
        title: "DaVinci Resolve Mastery Training by Blackmagic",
        url: "https://www.blackmagicdesign.com/products/davinciresolve/training",
        type: "Course",
        description: "Comprehensive professional certified manuals, footage packs, and project templates directly from Blackmagic.",
        sourceName: "Blackmagic Design"
      },
      {
        title: "Film Riot Creative Storytelling & VFX Channel",
        url: "https://www.youtube.com/@filmriot",
        type: "Video",
        description: "High density action tutorials covering camerawork, green-screens, lighting triggers, and transition pacing.",
        sourceName: "YouTube"
      },
      {
        title: "Adobe Premiere Pro Learn & Support",
        url: "https://helpx.adobe.com/support/premiere-pro.html",
        type: "Documentation",
        description: "Detailed shortcuts tables, proxy configurations, workspace arrangements, and multi-cam sync settings.",
        sourceName: "Adobe Helpx"
      },
      {
        title: "DaVinci vs Premiere Colour Correction Breakdown",
        url: "https://www.youtube.com/results?search_query=davinci+resolve+color+grading+tutorial",
        type: "Video",
        description: "Specialized color grading maps, LUT application tutorials, and highlight rolloff balance tutorials.",
        sourceName: "YouTube"
      }
    ];
  } else if (normalized.includes("guitar") || normalized.includes("music") || normalized.includes("chords")) {
    defaultResources = [
      {
        title: "JustinGuitar Beginner Masterclass",
        url: "https://www.justinguitar.com",
        type: "Course",
        description: "The supreme free step-by-step guitar curriculum, rhythm practices, chord-switching speeds, and metronomes.",
        sourceName: "JustinGuitar"
      },
      {
        title: "Marty Music Acoustic Song Guitar Guides",
        url: "https://www.youtube.com/@MartyMusic",
        type: "Video",
        description: "Learn how to play hundreds of classic acoustic and electric tracks with visual close-ups of finger patterns.",
        sourceName: "YouTube"
      },
      {
        title: "Ultimate Guitar Chord Sheets Database",
        url: "https://www.ultimate-guitar.com",
        type: "Interactive",
        description: "Access millions of user-contributed chord charts with interactive transposition sliders and scrolling metronomes.",
        sourceName: "Ultimate Guitar"
      },
      {
        title: "Fender Play 14-Day Skill Blueprint",
        url: "https://www.fender.com/play",
        type: "Interactive",
        description: "Guided bite-sized riffs, timing visualizers, and feedback systems optimized for early string mastery.",
        sourceName: "Fender Play"
      }
    ];
  } else if (normalized.includes("speak") || normalized.includes("public") || normalized.includes("debate") || normalized.includes("presentation")) {
    defaultResources = [
      {
        title: "TED's Secret to Great Public Speaking",
        url: "https://www.ted.com/talks/chris_anderson_ted_s_secret_to_great_public_speaking",
        type: "Video",
        description: "TED organizer Chris Anderson breaks down how to manifest 1 main idea clearly inside an audience's mind.",
        sourceName: "TED Platforms"
      },
      {
        title: "Harvard Extension: Speak Like a Pro Guide",
        url: "https://extension.harvard.edu/blog/10-tips-for-improving-your-public-speaking-skills/",
        type: "Article",
        description: "10 high-impact scientific strategies focusing on posture, audience pacing, and feedback elimination.",
        sourceName: "Harvard Extension"
      },
      {
        title: "Toastmasters International Public Speaking tracks",
        url: "https://www.toastmasters.org/resources/public-speaking-tips",
        type: "Documentation",
        description: "Foundational materials on speech preparation, body language controllers, and conquering performance anxiety.",
        sourceName: "Toastmasters"
      },
      {
        title: "Think Fast, Talk Smart Stanford Masterclass",
        url: "https://www.youtube.com/watch?v=HAnw168huqA",
        type: "Video",
        description: "A highly acclaimed 1-hour Stanford Graduate School lecture teaching impromptu speaking tactics and mental maps.",
        sourceName: "YouTube"
      }
    ];
  }

  if (geminiAvailable && aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Find exactly 4 high-quality real-world learning resources for mastering the skill "${skillName}" using Google Search grounding. These MUST be actual valid webpages, specific active links, official courses, videos, books, or documentation sites that are authoritative.
Return ONLY valid JSON. The output must be a standard JSON array with exactly 4 objects. Do not include any formatting, preambles, explanation, or markdown ticks like \`\`\`json outside of the pure JSON.
Each object MUST strictly have these properties:
- title: concise title of the resource (e.g. "JustinGuitar Beginner Course" or "W3Schools CSS Tutorial")
- url: direct official valid URL link to the page
- type: one of "Video", "Article", "Course", "Interactive", "Documentation"
- description: a clear 1-sentence description on what they learn there and why it is high quality
- sourceName: the name of the host platform (e.g. "YouTube", "MDN", "FreeCodeCamp", "Coursera")`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING },
                type: { type: Type.STRING },
                description: { type: Type.STRING },
                sourceName: { type: Type.STRING }
              },
              required: ["title", "url", "type", "description", "sourceName"]
            }
          }
        }
      });

      const text = response.text || "";
      const cleaned = text.trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return res.json({ resources: parsed.slice(0, 4) });
      }
    } catch (err) {
      console.error("Gemini Search Grounded Resources failed, using premium offline fallback:", err);
    }
  }

  return res.json({ resources: defaultResources });
});

// 3. API: Generate dynamic skill master roadmap
app.post("/api/roadmap", async (req, res) => {
  const { skillName } = req.body;
  if (!skillName) {
    return res.status(400).json({ error: "skillName is required." });
  }

  const defaultRoadmap = [
    { id: "step-1", name: `Foundations of ${skillName}`, category: "logic", description: "Establish essential theoretical guidelines, vocabulary, and primary mental models.", active: true, intensity: 80, quest: "Draft a 1-page foundation cheat sheet" },
    { id: "step-2", name: `Speed & Muscle Repetition`, category: "agency", description: "Design raw mechanical loops. Practice rapid executions of simple units.", active: false, intensity: 45, quest: "Complete 10 rapid mechanical trials" },
    { id: "step-3", name: `Contrast & Aesthetics`, category: "aesthetic", description: "Crystallize your personal style and design. Push high visual contrast or rhythm.", active: false, intensity: 30, quest: "Assess 3 top-tier reference works" },
    { id: "step-4", name: `Resonant Distribution`, category: "network", description: "Expose your skills to local industry channels. Pull external mentoring packets.", active: false, intensity: 15, quest: "Share a 2-minute demo with 1 expert" },
    { id: "step-5", name: `Pinnacle Mastery`, category: "logic", description: "Synthesize full product loops independently under time-gated focus parameters.", active: false, intensity: 90, quest: "Deliver a finished capsule project" }
  ];

  if (geminiAvailable && aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Create a structured 5-step master learning roadmap for the skill "${skillName}".` +
          "Return ONLY valid JSON. The output must be a standard JSON array with exactly 5 objects. " +
          "Do not include any greeting or markdown ticks like ```json outside of the pure JSON content. " +
          "Each object MUST strictly have these properties:\n" +
          "- id: a unique short string starting with 'step-'\n" +
          "- name: a concise level name (e.g. 'Syntactic Mechanics' or 'Rhythmic Control')\n" +
          "- category: must be one of: 'logic', 'aesthetic', 'agency', 'network'\n" +
          "- description: a 1-sentence description on what they learn\n" +
          "- active: boolean, set the first object to true and others to false\n" +
          "- intensity: number from 20 to 100\n" +
          "- quest: what short actionable challenge they must complete to pass this step\n",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                category: { type: Type.STRING },
                description: { type: Type.STRING },
                active: { type: Type.BOOLEAN },
                intensity: { type: Type.INTEGER },
                quest: { type: Type.STRING }
              },
              required: ["id", "name", "category", "description", "active", "intensity", "quest"]
            }
          }
        }
      });

      const responseText = response.text || "";
      const cleaned = responseText.trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length === 5) {
        return res.json({ roadmap: parsed });
      }
    } catch (err) {
      console.error("Failed to parse or fetch Gemini roadmap. Falling back to default roadmap:", err);
    }
  }

  // Fallback to default generated roadmap
  return res.json({ roadmap: defaultRoadmap });
});

// 4. API: Synthesis of hyper-personalized relic with Gemini Intelligence
app.post("/api/forge-item", async (req, res) => {
  const { skillName, alloy, customName, archetype } = req.body;
  
  const sum = (alloy?.knowledge || 25) + (alloy?.repetition || 25) + (alloy?.mindset || 25) + (alloy?.network || 25);
  const purityVal = Math.round(80 + (sum / 400) * 15 + Math.random() * 5);
  const purity = Math.min(100, Math.max(50, purityVal));
  
  if (geminiAvailable && aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Create a futuristic, cybernetic, or brutalist mastery emblem called an artifact on SkillForge for the skill "${skillName || "General Mastery"}".
The user has configured these attribute ratios (total sum represents strength):
- Knowledge (Theory): ${alloy?.knowledge || 25}%
- Repetition (Practice): ${alloy?.repetition || 25}%
- Mindset (Agency): ${alloy?.mindset || 25}%
- Network (Access): ${alloy?.network || 25}%

The physical form/archetype selected is: "${archetype || "Monolith"}".
The user's own suggested name/label is: "${customName || ""}". (If they provided a name, clean it up or refine it to make it fit a highly prestigious, polished academic cybernetic milestone. If they did not provide a name, generate an epic, high-vocabulary name starting with terms like "CYPHER", "PRISM", "SPIKE", "MONOLITH", "AXIOM", "CORE").

Return ONLY valid JSON. The output must be a standard JSON object.
Each object MUST strictly have these properties:
- name: a prestigious, legendary sci-fi name for this artifact or mastery token. Max 36 characters. (e.g. "PRISM OF ORIGINAL VISION" or "KINETIC CODE VECTOR")
- lore: 2-3 sentences of deeply atmospheric, high-fidelity sci-fi or academic lore explaining how this item physically encapsulates their mastery of "${skillName || "General Mastery"}" based on their attribute ratios. Mention their specific focus (e.g., if highly theoretical, explain its optical purity; if high practice, mention its dense micro-structural alignment). Avoid cheap fluff. Speak with absolute professional composure and technological weight.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              lore: { type: Type.STRING }
            },
            required: ["name", "lore"]
          }
        }
      });

      const text = response.text || "";
      const parsed = JSON.parse(text.trim());
      if (parsed && parsed.name && parsed.lore) {
        return res.json({
          name: parsed.name.toUpperCase(),
          lore: parsed.lore,
          purity
        });
      }
    } catch (err) {
      console.error("Gemini forge relic synthesis failed, falling back to local formulas:", err);
    }
  }

  // Fallback to local formulas if offline or failed
  return res.json({
    name: (customName || `ELEMENTAL_${(archetype || "MONOLITH").toUpperCase()}`).toUpperCase(),
    lore: `Synthesized structural relic signifying an alignment of multi-disciplinary variables. Optimized for core structural durability.`,
    purity
  });
});

// 5. API: Edit, analyze, and refine user crafted milestones with Gemini Intelligence
app.post("/api/analyze-relic", async (req, res) => {
  const { originalItem, activeSkill, instructionPrompt } = req.body;
  if (!originalItem) {
    return res.status(400).json({ error: "No originalItem provided for analysis." });
  }

  const defaultAnalysis = {
    critique: "ANALYSIS COMPLETED. Your current alloy parameters reflect a highly focused structural composition. Keep pushing real-world executions.",
    refinedName: originalItem.name,
    refinedLore: originalItem.lore
  };

  if (geminiAvailable && aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze, critique and refine this SkillForge mastery artifact based on the user's focus skill "${activeSkill || "General Mastery"}".
The artifact currently has these properties:
- Name: "${originalItem.name}"
- Archetype: "${originalItem.archetype}"
- Attribute Ratios: Knowledge: ${originalItem.alloy?.knowledge}%, Repetition: ${originalItem.alloy?.repetition}%, Mindset: ${originalItem.alloy?.mindset}%, Network: ${originalItem.alloy?.network}%
- Current Purity Index: ${originalItem.purity}%
- Active Lore Story: "${originalItem.lore}"

If a custom edit instruction/prompt was provided: "${instructionPrompt || ""}" (If this instruction is present, prioritize satisfying it! Make specific revisions to the name or lore based on their wishes, e.g. adding a specific project they completed, making it sound more cyberpunk, or changing its design details).

Return ONLY valid JSON. The output must be a standard JSON object.
Each object MUST strictly have these properties:
- critique: 2-3 sentences of highly customized, deeply insightful expert cybernetic/brutalist critique of their alloy ratios. Tell them exactly what real-world, high-productivity challenges or projects they need to execute next to justify their ${originalItem.alloy?.repetition}% practice ratio, or how to bridge the gap with their remaining attributes. Avoid fluff.
- refinedName: of the item, modified if appropriate or requested, or preserved. uppercase. Max 36 characters.
- refinedLore: updated lore story, modified based on their instruction prompt or customized further to tie into standard cyber-academic mastery.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              critique: { type: Type.STRING },
              refinedName: { type: Type.STRING },
              refinedLore: { type: Type.STRING }
            },
            required: ["critique", "refinedName", "refinedLore"]
          }
        }
      });

      const text = response.text || "";
      const parsed = JSON.parse(text.trim());
      if (parsed && parsed.critique && parsed.refinedName && parsed.refinedLore) {
        return res.json(parsed);
      }
    } catch (err) {
      console.error("Gemini Relic Analysis failed:", err);
    }
  }

  return res.json(defaultAnalysis);
});

// Vite middleware configuration for development vs production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SYS-ONLINE] SkillForge server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
