import { z } from "zod";

export const sceneMotionSchema = z.enum([
  "slow_zoom",
  "pan_left",
  "pan_right",
  "push_in",
]);

export const sceneSchema = z.object({
  id: z.string().min(1),
  narration: z.string().min(1),
  caption: z.string().min(1),
  imagePrompt: z.string().min(1),
  motion: sceneMotionSchema,
  startSeconds: z.number().nonnegative().optional(),
  endSeconds: z.number().positive().optional(),
  imagePath: z.string().optional(),
  imageAssetId: z.string().optional(),
  imageSource: z.enum(["generated", "cache"]).optional(),
});

export const voiceSelectionSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  provider: z.literal("elevenlabs"),
  selectionSource: z.enum(["openai_recommended", "user_selected"]),
  reason: z.string().min(1).optional(),
});

export const videoPlanSchema = z.object({
  title: z.string().min(1),
  format: z.literal("short_vertical"),
  durationSeconds: z.number().int().min(15).max(90),
  style: z.string().min(1),
  voice: voiceSelectionSchema,
  voiceover: z.string().min(1),
  scenes: z.array(sceneSchema).min(3).max(8),
});

export type SceneMotion = z.infer<typeof sceneMotionSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type VoiceSelection = z.infer<typeof voiceSelectionSchema>;
export type VideoPlan = z.infer<typeof videoPlanSchema>;
