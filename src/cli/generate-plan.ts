import "dotenv/config";

import { createJobPaths, writeJsonFile } from "../lib/jobs.js";
import { createMockVideoPlan } from "../lib/mock-plan.js";
import { videoPlanSchema } from "../schemas/video-plan.js";

function readPrompt() {
  const prompt = process.argv.slice(2).join(" ").trim();

  if (!prompt) {
    throw new Error(
      'Missing prompt. Example: npm run plan -- "Create a 45-second video about black holes"',
    );
  }

  return prompt;
}

async function main() {
  const prompt = readPrompt();
  const job = await createJobPaths();
  const plan = videoPlanSchema.parse(createMockVideoPlan(prompt));

  await writeJsonFile(job.planPath, plan);

  console.log(`Created job: ${job.id}`);
  console.log(`Saved plan: ${job.planPath}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
