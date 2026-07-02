# AI Video Generator Project Tracker

## Project Summary

Build an AI video generator that turns a user prompt into a finished MP4 using:

- OpenAI for structured script planning and scene image generation
- ElevenLabs for voiceover generation
- Remotion for video composition, animation, captions, and rendering

The project is local-only. The first target is a local MVP that generates short vertical videos from a single prompt without login, accounts, or hosted user management.

## Product Goal

Users should be able to enter a topic locally, choose basic settings, and receive a polished short-form video with AI-generated visuals, narration, captions, transitions, and camera motion.

## Target MVP Flow

```txt
User prompt
  -> Generate structured video plan with OpenAI
  -> Search local asset cache for reusable OpenAI-generated images
  -> Generate missing scene images with OpenAI
  -> Store new OpenAI assets for future reuse
  -> Select voice from user choice or OpenAI recommendation based on ElevenLabs voices
  -> Generate voiceover with ElevenLabs
  -> Calculate scene and caption timing
  -> Render final video with Remotion
  -> Output MP4
```

## Status Legend

| Status | Meaning |
| --- | --- |
| Backlog | Not started |
| Ready | Defined enough to start |
| In Progress | Currently being built |
| Blocked | Waiting on decision, dependency, or credential |
| Review | Built and needs verification |
| Done | Completed and verified |

## Epics

| Epic ID | Epic | Status | Goal |
| --- | --- | --- | --- |
| EPIC-001 | Project Foundation | In Progress | Set up the repo, configuration, scripts, and basic architecture |
| EPIC-002 | OpenAI Planning | Backlog | Generate reliable structured video plans from prompts |
| EPIC-003 | OpenAI Image Generation | Backlog | Generate scene images from planned prompts |
| EPIC-004 | ElevenLabs Voiceover | Backlog | Generate narration audio from the video script |
| EPIC-005 | Timing and Captions | Backlog | Align scenes and captions with voiceover duration |
| EPIC-006 | Remotion Rendering | Backlog | Compose assets into a final MP4 |
| EPIC-007 | Local CLI MVP | Backlog | Run the full pipeline from a command |
| EPIC-008 | Local UI | Backlog | Add local prompt UI, progress tracking, preview, and downloads without login |
| EPIC-009 | Quality and Safety | Backlog | Add retries, validation, moderation handling, and cost controls |
| EPIC-010 | Asset Cache and Reuse | In Progress | Store generated OpenAI assets and reuse them wherever possible to reduce API cost |

## Sprint 1: Local End-to-End Prototype

### Goal

Generate one complete vertical MP4 locally from a text prompt.

### Scope

| Ticket | Title | Status | Priority | Owner |
| --- | --- | --- | --- | --- |
| VID-001 | Initialize Node/TypeScript project | Done | P0 | Codex |
| VID-002 | Add environment configuration | Done | P0 | Codex |
| VID-003 | Define `VideoPlan` schema | Done | P0 | Codex |
| VID-004 | Generate structured plan with OpenAI | Backlog | P0 | Unassigned |
| VID-005 | Generate scene images with OpenAI | Backlog | P0 | Unassigned |
| VID-006 | Generate voiceover with ElevenLabs | Backlog | P0 | Unassigned |
| VID-007 | Create Remotion composition | Backlog | P0 | Unassigned |
| VID-008 | Render MP4 from generated assets | Backlog | P0 | Unassigned |
| VID-009 | Save job output folder | Backlog | P1 | Unassigned |
| VID-010 | Add basic error handling and logs | Backlog | P1 | Unassigned |
| VID-018 | Add generated asset cache | Done | P0 | Codex |
| VID-019 | Reuse cached scene images before API calls | Backlog | P0 | Unassigned |
| VID-021 | Add ElevenLabs voice catalog and selection | Backlog | P0 | Unassigned |

## Backlog

### EPIC-001: Project Foundation

#### VID-001: Initialize Node/TypeScript project

Status: Done  
Priority: P0

Description:
Set up the base project with TypeScript, scripts, formatting, and dependencies.

Acceptance Criteria:

- `package.json` exists
- TypeScript config exists
- Project can run a local CLI command
- Basic folders are created for source, Remotion, and output files

Notes:

- Added `package.json`, `tsconfig.json`, TypeScript dependencies, and `npm run plan`
- Verified with `npm run typecheck`

#### VID-002: Add environment configuration

Status: Done  
Priority: P0

Description:
Add required environment variable documentation and validation.

Required Variables:

```txt
OPENAI_API_KEY=
ELEVENLABS_API_KEY=
ELEVENLABS_VOICE_ID=
```

Acceptance Criteria:

- Missing keys produce clear errors
- Secrets are not committed
- `.env.example` documents required values

Notes:

- Added `.env.example`
- Added `.gitignore` rules for local secrets and generated output

### EPIC-002: OpenAI Planning

#### VID-003: Define `VideoPlan` schema

Status: Done  
Priority: P0

Description:
Create a typed schema for the model-generated video plan.

Draft Shape:

```ts
type VideoPlan = {
  title: string;
  format: "short_vertical";
  durationSeconds: number;
  style: string;
  voice: VoiceSelection;
  voiceover: string;
  scenes: Scene[];
};

type VoiceSelection = {
  id?: string;
  name?: string;
  provider: "elevenlabs";
  selectionSource: "openai_recommended" | "user_selected";
  reason?: string;
};

type Scene = {
  id: string;
  narration: string;
  caption: string;
  imagePrompt: string;
  motion: "slow_zoom" | "pan_left" | "pan_right" | "push_in";
  startSeconds?: number;
  endSeconds?: number;
  imagePath?: string;
};
```

Acceptance Criteria:

- Schema is validated before rendering
- Invalid plans fail with useful messages
- Scene count is constrained for MVP

Notes:

- Added `videoPlanSchema` and `sceneSchema`
- Added image cache fields: `imageAssetId` and `imageSource`
- Current CLI writes a schema-validated mock `plan.json`

#### VID-004: Generate structured plan with OpenAI

Status: Done  
Priority: P0

Description:
Use OpenAI to convert the user prompt into a valid `VideoPlan`.

Acceptance Criteria:

- Returns JSON matching the schema
- Includes narration, captions, and image prompts per scene
- Supports target duration, style, and audience
- Saves `plan.json` in the job output folder

### EPIC-003: OpenAI Image Generation

#### VID-005: Generate scene images with OpenAI

Status: Backlog  
Priority: P0

Description:
Generate one portrait image per scene using each scene's `imagePrompt`.

Suggested Defaults:

```txt
model: gpt-image-2
size: 1024x1536
quality: low for draft, medium/high for final
format: png or jpeg
```

Acceptance Criteria:

- Each scene receives an image file
- Image paths are written back into the plan
- Existing cached assets are checked before calling OpenAI
- Newly generated images are stored in the asset cache
- Cache metadata records prompt, model, size, quality, format, and creation time
- Failed image generations are logged clearly
- MVP limits scene image count to control cost and latency

### EPIC-004: ElevenLabs Voiceover

#### VID-006: Generate voiceover with ElevenLabs

Status: Backlog  
Priority: P0

Description:
Send the full voiceover script to ElevenLabs using the selected voice and save narration audio.

Acceptance Criteria:

- Produces `voiceover.mp3`
- Uses the user-selected voice when provided
- Falls back to the OpenAI-recommended ElevenLabs voice when the user does not choose one
- Handles provider errors clearly
- Stores duration metadata if available

#### VID-021: Add ElevenLabs voice catalog and selection

Status: Backlog  
Priority: P0

Description:
Fetch available ElevenLabs voices, pass voice metadata to OpenAI when generating the video plan, and allow the user to override the recommended voice for each video.

Selection Rules:

- If the user selects a voice, use that voice for the video
- If the user does not select a voice, OpenAI recommends a voice from the ElevenLabs catalog
- OpenAI should base the recommendation on topic, tone, audience, pacing, and video style
- The final plan must record the selected voice and selection source

Acceptance Criteria:

- ElevenLabs voice catalog can be loaded and normalized
- OpenAI receives a compact list of available voices when planning
- `VideoPlan.voice.selectionSource` is `user_selected` or `openai_recommended`
- The selected voice ID is used for ElevenLabs voiceover generation
- CLI supports an optional voice override
- Future UI can present voice options before generation

### EPIC-005: Timing and Captions

#### VID-011: Calculate scene timing

Status: Backlog  
Priority: P0

Description:
Assign start and end times for every scene based on voiceover duration and narration length.

Acceptance Criteria:

- Every scene has `startSeconds` and `endSeconds`
- Scene durations sum to final video duration
- Timing is deterministic and saved to `plan.json`

#### VID-012: Add caption timing

Status: Backlog  
Priority: P1

Description:
Generate readable caption chunks and show them at the right moments.

Acceptance Criteria:

- Captions do not overflow the frame
- Caption text is readable on mobile
- Captions sync approximately with narration

### EPIC-006: Remotion Rendering

#### VID-007: Create Remotion composition

Status: Backlog  
Priority: P0

Description:
Build the first vertical video template in Remotion.

Features:

- 1080x1920 vertical canvas
- Scene image background
- Camera motion per scene
- Caption overlay
- Voiceover audio
- Simple transitions

Acceptance Criteria:

- Composition accepts `VideoPlan` as input props
- Renders all scenes in order
- Supports at least three motion styles

#### VID-008: Render MP4 from generated assets

Status: Backlog  
Priority: P0

Description:
Use Remotion renderer to produce a final MP4.

Acceptance Criteria:

- Outputs `final.mp4`
- Audio is included
- Render can run from CLI
- Render failures include actionable logs

### EPIC-007: Local CLI MVP

#### VID-013: Add `generate` CLI command

Status: Backlog  
Priority: P0

Description:
Create a command that runs the full pipeline.

Example:

```bash
npm run generate -- "Create a 45-second video about black holes for beginners"
```

Acceptance Criteria:

- Creates a unique job folder
- Runs plan, images, voice, timing, and render steps
- Prints final MP4 path

#### VID-009: Save job output folder

Status: Backlog  
Priority: P1

Description:
Store all generated assets in a predictable output directory.

Folder Shape:

```txt
output/job-id/
  plan.json
  voiceover.mp3
  images/
    scene-001.png
    scene-002.png
  final.mp4
```

Acceptance Criteria:

- Every run creates a unique folder
- Intermediate assets are preserved
- Final output path is easy to find
- Job scene images may reference copied or linked cached assets

### EPIC-008: Local UI

#### VID-014: Prompt and settings UI

Status: Backlog  
Priority: P2

Description:
Create a local UI for entering prompts and generation settings. This UI must not include login, accounts, cloud sync, or hosted user management.

Settings:

- Duration
- Voice
- Style
- Aspect ratio
- Draft/final quality

Acceptance Criteria:

- User can submit a job
- Form validates required fields
- UI is optimized for repeated generation
- No login or account flow exists
- All generated data is stored locally

#### VID-015: Job progress UI

Status: Backlog  
Priority: P2

Description:
Show progress through pipeline stages.

Stages:

```txt
Planning
Generating images
Generating voiceover
Timing captions
Rendering video
Complete
```

Acceptance Criteria:

- Progress updates while job runs
- Errors are visible to the user
- Completed video can be downloaded
- Job history is read from local output folders

### EPIC-009: Quality and Safety

#### VID-010: Add basic error handling and logs

Status: Backlog  
Priority: P1

Description:
Improve developer visibility into provider and render failures.

Acceptance Criteria:

- API request failures include provider and request context
- No secrets are logged
- Failed jobs preserve partial output for debugging

#### VID-016: Add cost and latency controls

Status: Backlog  
Priority: P1

Description:
Prevent runaway generation cost or very slow jobs.

Acceptance Criteria:

- Max scene count is enforced
- Draft mode uses lower image quality
- User-visible estimate is possible before running a job

#### VID-017: Add content safety handling

Status: Backlog  
Priority: P1

Description:
Handle blocked or unsafe prompts gracefully.

Acceptance Criteria:

- OpenAI image moderation blocks produce user-friendly messages
- Provider errors are categorized
- Prompts can be revised without losing job context

### EPIC-010: Asset Cache and Reuse

#### VID-018: Add generated asset cache

Status: Backlog  
Priority: P0

Description:
Create a persistent asset cache for OpenAI-generated images so repeated or similar video jobs can reuse existing assets instead of generating new ones.

Suggested Folder Shape:

```txt
assets/
  openai/
    images/
      asset-id.png
    index.json
```

Suggested Metadata:

```ts
type GeneratedImageAsset = {
  id: string;
  path: string;
  prompt: string;
  normalizedPrompt: string;
  promptHash: string;
  model: string;
  size: string;
  quality: string;
  format: string;
  style?: string;
  tags: string[];
  createdAt: string;
  usageCount: number;
};
```

Acceptance Criteria:

- Generated OpenAI images are stored outside individual job folders
- Asset metadata is searchable by prompt hash, tags, style, size, and quality
- Job folders can reference cached assets without losing reproducibility
- Cache files are not deleted when a job folder is removed

Notes:

- Added local asset cache utilities in `src/lib/asset-cache.ts`
- Added exact prompt/settings hash lookup
- Added image metadata index at `assets/openai/index.json`
- Added cache smoke test command: `npm run cache:smoke`
- Generated cache files are ignored by Git

#### VID-019: Reuse cached scene images before API calls

Status: Backlog  
Priority: P0

Description:
Before generating a scene image, check whether a suitable cached OpenAI-generated image already exists.

Reuse Rules:

- Exact prompt hash match should reuse automatically when model, size, quality, and format match
- Similar prompt reuse can be suggested later, but should not silently replace exact intent in the MVP
- If no match exists, generate a new image and add it to the cache
- If a cached image is reused, increment `usageCount`

Acceptance Criteria:

- OpenAI image generation is skipped for exact cache hits
- Logs clearly show cache hits and cache misses
- The final `plan.json` records whether each scene image was generated or reused
- Reused assets render correctly in Remotion

#### VID-020: Add reusable asset library UI

Status: Backlog  
Priority: P2

Description:
Add a future UI for browsing and selecting existing generated images.

Acceptance Criteria:

- Users can view previously generated images
- Users can manually assign an asset to a scene
- Users can filter by style, topic, size, and usage

## Technical Decisions

### Decision Summary

| ID | Decision | Choice | Status |
| --- | --- | --- | --- |
| TD-001 | Product scope | Local-only app | Accepted |
| TD-002 | First interface | CLI first, local UI later | Accepted |
| TD-003 | Runtime | Node.js with TypeScript | Accepted |
| TD-004 | Data storage | Local filesystem for MVP | Accepted |
| TD-005 | Job history | Read from `output/` folders | Accepted |
| TD-006 | Asset storage | Persistent local asset cache | Accepted |
| TD-007 | Initial video format | Vertical short video | Accepted |
| TD-008 | Planning provider | OpenAI structured output | Accepted |
| TD-009 | Image provider | OpenAI Image API with cache-first reuse | Accepted |
| TD-010 | Voice provider | ElevenLabs with user override and OpenAI recommendation | Accepted |
| TD-011 | Render engine | Remotion | Accepted |
| TD-012 | Animation style | Camera motion over generated stills for MVP | Accepted |
| TD-013 | Character animation | Lottie/Rive later, not MVP | Accepted |
| TD-014 | Error strategy | Preserve partial outputs and fail clearly | Accepted |
| TD-015 | Cost strategy | Cache-first assets and draft quality defaults | Accepted |

### TD-001: Product Scope

Decision:
The project is local-only.

Rationale:
The goal is to generate videos on the user's machine, using local files for configuration, generated assets, job history, and final MP4s.

Implications:

- No login
- No accounts
- No cloud sync
- No hosted user management
- No payment, team, workspace, or permission system
- API keys stay in local environment files

### TD-002: First Interface

Decision:
Build a CLI first, then add a local UI after the generation pipeline works.

Rationale:
A CLI gets the full engine working fastest and keeps the early surface area small.

Initial Commands:

```bash
npm run plan -- "Create a 45-second video about black holes"
npm run generate -- "Create a 45-second video about black holes"
```

The `generate` command will be added after planning, image generation, voiceover, timing, and rendering are wired together.

### TD-003: Runtime

Decision:
Use Node.js and TypeScript.

Rationale:
Remotion is React/Node-based, OpenAI and ElevenLabs both work well from Node, and TypeScript gives us useful schema-driven safety for the video plan.

Current Stack:

- Node.js
- TypeScript
- Zod for runtime validation
- OpenAI Node SDK
- Remotion later for rendering

### TD-004: Data Storage

Decision:
Use the local filesystem for the MVP.

Rationale:
The app is local-only, so a database is not required until local querying/filtering becomes painful.

Storage Layout:

```txt
output/
  job-id/
    plan.json
    voiceover.mp3
    images/
    final.mp4

assets/
  openai/
    images/
    index.json
  elevenlabs/
    voices.json
```

Future Option:
SQLite can be added later if asset search, job filtering, or local UI performance needs it.

### TD-005: Job History

Decision:
Job history is derived from local `output/` folders.

Rationale:
Every generation run should be reproducible and inspectable from disk.

Implications:

- `plan.json` is the source of truth for each job
- Partial outputs are preserved after failures
- Local UI can list previous jobs by scanning `output/`

### TD-006: Asset Storage

Decision:
OpenAI-generated images are stored in a persistent local asset cache outside individual job folders.

Rationale:
Generated images cost money and time. Reusing exact matches should be automatic.

Cache Rule:
Check cache before calling OpenAI. Generate only on cache miss.

MVP Matching:
Exact hash match on normalized prompt plus model, size, quality, and format.

Later Matching:
Embeddings or manual asset selection can suggest similar reusable images.

### TD-007: Initial Video Format

Decision:
Start with vertical short-form video.

Defaults:

```txt
aspect ratio: 9:16
canvas: 1080x1920
duration: 45 seconds
scene count: 4-8
```

Rationale:
Vertical short-form videos are a focused MVP target and work well with generated portrait images.

### TD-008: Planning Provider

Decision:
Use OpenAI structured output to create a validated `VideoPlan`.

Rationale:
The rest of the pipeline needs predictable fields for scenes, narration, image prompts, captions, voice choice, and animation hints.

The planner must produce:

- Title
- Style
- Duration
- Voiceover script
- ElevenLabs voice recommendation when the user has not selected one
- Scenes
- Captions
- Image prompts
- Motion hints

### TD-009: Image Provider

Decision:
Use OpenAI Image API for scene images, with cache-first reuse.

Defaults:

```txt
size: 1024x1536
quality: low for draft, medium for normal final
format: png or jpeg
```

Rationale:
One generated portrait image per scene is enough for a strong first version when combined with Remotion camera motion.

Rule:
Never call OpenAI for an image until the local cache has been checked.

### TD-010: Voice Provider

Decision:
Use ElevenLabs for voiceover. The user can select a voice. If they do not, OpenAI recommends one from the ElevenLabs voice catalog.

Voice Selection Priority:

1. User-selected voice ID
2. OpenAI-recommended voice from local ElevenLabs catalog
3. Configured fallback voice ID

Rationale:
User choice should win, but automatic voice selection makes the default flow smoother.

### TD-011: Render Engine

Decision:
Use Remotion for video composition and MP4 rendering.

Rationale:
Remotion lets us build the video as React components, which fits generated JSON plans and reusable templates.

Render Inputs:

- `plan.json`
- Scene images
- Voiceover audio
- Caption timing
- Optional reusable animation assets

Render Output:

```txt
final.mp4
```

### TD-012: Animation Style

Decision:
For MVP, use camera motion, text motion, transitions, overlays, and caption animation over still images.

Rationale:
This creates a polished video without requiring true AI video generation or character rigging.

Included:

- Slow zoom
- Push in
- Pan left
- Pan right
- Caption animation
- Scene transitions

### TD-013: Character Animation

Decision:
Do not build true character animation in the MVP.

Rationale:
Walking people or animated characters require separate assets such as Lottie, Rive, sprite sheets, transparent video clips, or a video generation model.

Later:
Add Lottie/Rive support for reusable character and icon animations.

### TD-014: Error Strategy

Decision:
Each pipeline step should write progress to disk and preserve partial outputs.

Rationale:
Provider calls can fail due to safety blocks, quota, rate limits, network issues, or invalid inputs. A failed job should still be debuggable.

Implications:

- Do not delete failed job folders automatically
- Log which provider failed
- Never log secret keys
- Save provider request context where safe
- Make reruns possible from existing `plan.json`

### TD-015: Cost Strategy

Decision:
Optimize cost through draft defaults, image reuse, scene limits, and explicit final-quality upgrades.

Rules:

- Use low image quality for drafts
- Use medium image quality for normal final renders
- Limit MVP videos to 4-8 scenes
- Cache every generated OpenAI image
- Reuse cached exact matches automatically
- Do not regenerate images unless prompt/settings changed or user requests it

## Open Questions

| Question | Options | Decision |
| --- | --- | --- |
| First video type | Educational, marketing, story, product demo | Educational for first test videos |
| First duration | 30s, 45s, 60s | 45s default |
| Voice strategy | User-selected, OpenAI-recommended from ElevenLabs catalog, fixed default | User-selected if provided; otherwise OpenAI recommends |
| Image quality default | Low, medium, high | Low for draft, medium for normal final |
| Local data store | File system, SQLite | File system for MVP |
| Cache match strategy | Exact prompt hash, embeddings, manual selection | Exact prompt hash for MVP |

## Definition of Done

A ticket is done when:

- Code or documentation is complete
- It has been manually verified
- Failure cases are handled or documented
- Any generated files are stored in the expected location
- The README tracker status is updated

## Immediate Next Steps

1. Add OpenAI generated image asset cache.
2. Replace mock planner with real OpenAI structured output.
3. Add ElevenLabs voice catalog loading and optional voice override.
4. Generate scene images with cache-first reuse.
5. Generate the first voiceover file.
6. Add the first Remotion render.
