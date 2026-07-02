import type { VideoPlan } from "../schemas/video-plan.js";

export function createMockVideoPlan(prompt: string): VideoPlan {
  const topic = prompt.trim() || "AI video generation";

  return {
    title: `Quick Guide: ${topic}`,
    format: "short_vertical",
    durationSeconds: 45,
    style: "cinematic educational short with crisp captions",
    voice: {
      provider: "elevenlabs",
      selectionSource: "openai_recommended",
      name: "Default educational narrator",
      reason:
        "A clear, warm narrator fits an educational short for beginners.",
    },
    voiceover: [
      `Here is a simple way to understand ${topic}.`,
      "First, we introduce the core idea with a strong visual hook.",
      "Then we break it into a few clear moments, each supported by one image.",
      "Finally, we end with a memorable takeaway that feels complete.",
    ].join(" "),
    scenes: [
      {
        id: "scene-001",
        narration: `Here is a simple way to understand ${topic}.`,
        caption: "Start with the big idea",
        imagePrompt: `A cinematic vertical image introducing ${topic}, dramatic lighting, clear focal point, no text`,
        motion: "slow_zoom",
      },
      {
        id: "scene-002",
        narration:
          "First, we introduce the core idea with a strong visual hook.",
        caption: "Make the concept visual",
        imagePrompt: `A clean educational visual metaphor for ${topic}, premium editorial style, no text`,
        motion: "push_in",
      },
      {
        id: "scene-003",
        narration:
          "Then we break it into a few clear moments, each supported by one image.",
        caption: "Break it into moments",
        imagePrompt: `A cinematic sequence-like composition about ${topic}, layered depth, vertical format, no text`,
        motion: "pan_left",
      },
      {
        id: "scene-004",
        narration:
          "Finally, we end with a memorable takeaway that feels complete.",
        caption: "End with a takeaway",
        imagePrompt: `A polished final scene symbolizing clarity about ${topic}, inspiring mood, vertical format, no text`,
        motion: "pan_right",
      },
    ],
  };
}
