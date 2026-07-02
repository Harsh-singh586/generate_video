import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export type JobPaths = {
  id: string;
  root: string;
  imagesDir: string;
  planPath: string;
};

export async function createJobPaths(): Promise<JobPaths> {
  const id = new Date().toISOString().replace(/[:.]/g, "-");
  const root = path.join(process.cwd(), "output", id);
  const imagesDir = path.join(root, "images");

  await mkdir(imagesDir, { recursive: true });

  return {
    id,
    root,
    imagesDir,
    planPath: path.join(root, "plan.json"),
  };
}

export async function writeJsonFile(filePath: string, value: unknown) {
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}
