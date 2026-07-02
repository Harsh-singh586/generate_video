import { createHash, randomUUID } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

export const imageAssetMetadataSchema = z.object({
  id: z.string().min(1),
  path: z.string().min(1),
  prompt: z.string().min(1),
  normalizedPrompt: z.string().min(1),
  promptHash: z.string().min(1),
  model: z.string().min(1),
  size: z.string().min(1),
  quality: z.string().min(1),
  format: z.string().min(1),
  style: z.string().optional(),
  tags: z.array(z.string()),
  createdAt: z.string().min(1),
  usageCount: z.number().int().nonnegative(),
});

export const assetCacheIndexSchema = z.object({
  version: z.literal(1),
  images: z.array(imageAssetMetadataSchema),
});

export type ImageAssetMetadata = z.infer<typeof imageAssetMetadataSchema>;
export type AssetCacheIndex = z.infer<typeof assetCacheIndexSchema>;

export type ImageAssetLookupInput = {
  prompt: string;
  model: string;
  size: string;
  quality: string;
  format: string;
};

export type SaveGeneratedImageInput = ImageAssetLookupInput & {
  imageBytes: Buffer;
  style?: string;
  tags?: string[];
};

const assetRoot = path.join(process.cwd(), "assets", "openai");
const imageRoot = path.join(assetRoot, "images");
const indexPath = path.join(assetRoot, "index.json");

export function normalizePrompt(prompt: string) {
  return prompt.trim().replace(/\s+/g, " ").toLowerCase();
}

export function createPromptHash(input: ImageAssetLookupInput) {
  const hashInput = {
    prompt: normalizePrompt(input.prompt),
    model: input.model,
    size: input.size,
    quality: input.quality,
    format: input.format,
  };

  return createHash("sha256").update(JSON.stringify(hashInput)).digest("hex");
}

export function getAssetCachePaths() {
  return {
    assetRoot,
    imageRoot,
    indexPath,
  };
}

export async function ensureAssetCache() {
  await mkdir(imageRoot, { recursive: true });

  try {
    await readAssetCacheIndex();
  } catch (error) {
    if (isMissingFileError(error)) {
      await writeAssetCacheIndex({ version: 1, images: [] });
      return;
    }

    throw error;
  }
}

export async function readAssetCacheIndex(): Promise<AssetCacheIndex> {
  const raw = await readFile(indexPath, "utf8");
  return assetCacheIndexSchema.parse(JSON.parse(raw));
}

export async function writeAssetCacheIndex(index: AssetCacheIndex) {
  await mkdir(assetRoot, { recursive: true });
  await writeFile(indexPath, `${JSON.stringify(index, null, 2)}\n`, "utf8");
}

export async function findExactImageAsset(input: ImageAssetLookupInput) {
  await ensureAssetCache();

  const index = await readAssetCacheIndex();
  const promptHash = createPromptHash(input);

  return (
    index.images.find((asset) => asset.promptHash === promptHash) ?? null
  );
}

export async function saveGeneratedImageAsset(
  input: SaveGeneratedImageInput,
): Promise<ImageAssetMetadata> {
  await ensureAssetCache();

  const index = await readAssetCacheIndex();
  const promptHash = createPromptHash(input);
  const existing = index.images.find((asset) => asset.promptHash === promptHash);

  if (existing) {
    return existing;
  }

  const id = `img_${randomUUID()}`;
  const extension = input.format.replace(/^\./, "");
  const absoluteImagePath = path.join(imageRoot, `${id}.${extension}`);
  const relativeImagePath = path.relative(process.cwd(), absoluteImagePath);

  await writeFile(absoluteImagePath, input.imageBytes);

  const asset: ImageAssetMetadata = {
    id,
    path: relativeImagePath,
    prompt: input.prompt,
    normalizedPrompt: normalizePrompt(input.prompt),
    promptHash,
    model: input.model,
    size: input.size,
    quality: input.quality,
    format: input.format,
    style: input.style,
    tags: input.tags ?? [],
    createdAt: new Date().toISOString(),
    usageCount: 0,
  };

  index.images.push(asset);
  await writeAssetCacheIndex(index);

  return asset;
}

export async function incrementImageAssetUsage(assetId: string) {
  await ensureAssetCache();

  const index = await readAssetCacheIndex();
  const asset = index.images.find((candidate) => candidate.id === assetId);

  if (!asset) {
    throw new Error(`Image asset not found: ${assetId}`);
  }

  asset.usageCount += 1;
  await writeAssetCacheIndex(index);

  return asset;
}

export async function copyImageAssetToJob(
  asset: ImageAssetMetadata,
  destinationPath: string,
) {
  const sourcePath = path.resolve(process.cwd(), asset.path);
  await mkdir(path.dirname(destinationPath), { recursive: true });
  await copyFile(sourcePath, destinationPath);
  await incrementImageAssetUsage(asset.id);
}

function isMissingFileError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ENOENT"
  );
}
