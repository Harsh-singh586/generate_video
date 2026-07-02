import path from "node:path";

import {
  copyImageAssetToJob,
  findExactImageAsset,
  getAssetCachePaths,
  saveGeneratedImageAsset,
} from "../lib/asset-cache.js";
import { createJobPaths } from "../lib/jobs.js";

const cacheInput = {
  prompt: "A cinematic vertical image of a black hole bending starlight, no text",
  model: "gpt-image-2",
  size: "1024x1536",
  quality: "low",
  format: "png",
  style: "cinematic educational",
  tags: ["black holes", "space", "educational"],
};

async function main() {
  const asset = await saveGeneratedImageAsset({
    ...cacheInput,
    imageBytes: Buffer.from("mock image bytes for cache smoke test"),
  });

  const cacheHit = await findExactImageAsset(cacheInput);

  if (!cacheHit) {
    throw new Error("Expected exact cache hit, but none was found.");
  }

  const job = await createJobPaths();
  const copiedPath = path.join(job.imagesDir, "scene-001.png");

  await copyImageAssetToJob(cacheHit, copiedPath);

  const paths = getAssetCachePaths();
  console.log(`Cache index: ${paths.indexPath}`);
  console.log(`Asset: ${asset.path}`);
  console.log(`Copied to job: ${copiedPath}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
