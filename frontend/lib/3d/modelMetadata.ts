/* Registry of educational 3D models and their selectable parts.
 *
 * To add a new model:
 *   1. Drop a .glb/.gltf in /public/models.
 *   2. Add an entry here with cameraPosition, defaultScale and `parts`.
 *   3. Pass its `id` to <ModelViewer modelId="..." />.
 *
 * Part `meshNames` are matched case-insensitively as substrings against the
 * names of meshes/groups in the loaded GLB. Add the actual mesh names your
 * model uses (run the app, or inspect the console log which prints all names).
 */
import type { Model3D, ModelPart } from "./type";

export const HUMAN_BRAIN_MODEL_ID = "human-brain";

const HUMAN_BRAIN_PARTS: ModelPart[] = [
  {
    id: "frontal-lobe",
    meshNames: ["frontal"],
    displayName: "Frontal lobe",
    description:
      "Largest lobe, responsible for decision-making, planning, personality and voluntary movement. Damage here can change behaviour and problem-solving.",
    color: "#7C3AED",
  },
  {
    id: "parietal-lobe",
    meshNames: ["parietal"],
    displayName: "Parietal lobe",
    description:
      "Processes touch, pressure, pain and spatial awareness — it helps you know where your body is in space and coordinate movements.",
    color: "#0891B2",
  },
  {
    id: "temporal-lobe",
    meshNames: ["temporal"],
    displayName: "Temporal lobe",
    description:
      "Involved in hearing, language comprehension and memory formation. The hippocampus, which stores new memories, sits here.",
    color: "#8B5CF6",
  },
  {
    id: "occipital-lobe",
    meshNames: ["occipital"],
    displayName: "Occipital lobe",
    description:
      "The visual processing centre at the back of the brain, decoding everything your eyes see into shapes, colour and motion.",
    color: "#06B6D4",
  },
  {
    id: "cerebellum",
    meshNames: ["cerebell"],
    displayName: "Cerebellum",
    description:
      "Coordinates balance, posture and fine motor control. It refines movements so they are smooth and accurate.",
    color: "#F59E0B",
  },
  {
    id: "brainstem",
    meshNames: ["brainstem", "brain stem", "medulla", "pons"],
    displayName: "Brainstem",
    description:
      "Connects the brain to the spinal cord and controls automatic functions like breathing, heartbeat and sleep-wake cycles.",
    color: "#EC4899",
  },
];

export const MODELS: Model3D[] = [
  {
    id: HUMAN_BRAIN_MODEL_ID,
    title: "Human Brain",
    description:
      "Explore the major regions of the brain. Select a region to read a short explanation of what it does.",
    modelPath: "/models/brain.glb",
    cameraPosition: [4, 2, 6],
    defaultScale: 1.2,
    tint: "#c4b5fd",
    keywords: [
      "brain",
      "neuroscience",
      "neuron",
      "nervous system",
      "cerebr",
      "cerebell",
      "frontal",
      "parietal",
      "temporal",
      "occipital",
      "cortex",
      "cranial",
      "spinal cord",
      "biology",
      "anatomy",
      "human body",
      "biopsychology",
    ],
    parts: HUMAN_BRAIN_PARTS,
  },
  /*
   * Future models — add these when you drop the corresponding GLB files in
   * /public/models and fill in the real mesh names.
   * {
   *   id: "human-heart",
   *   title: "Human Heart",
   *   modelPath: "/models/heart.glb",
   *   cameraPosition: [4, 2, 6],
   *   defaultScale: 1.2,
   *   parts: [
   *     { id: "left-ventricle", meshNames: ["left_ventricle"], displayName: "Left ventricle", description: "..." },
   *   ],
   * },
   * { id: "solar-system", title: "Solar System", modelPath: "/models/solar-system.glb", ... },
   * { id: "dna", title: "DNA", modelPath: "/models/dna.glb", ... },
   * { id: "cell", title: "Cell", modelPath: "/models/cell.glb", ... },
   * { id: "volcano", title: "Volcano", modelPath: "/models/volcano.glb", ... },
   * { id: "engine", title: "Engine", modelPath: "/models/engine.glb", ... },
   * { id: "molecule", title: "Molecule", modelPath: "/models/molecule.glb", ... },
   */
];

/** Look up a model by id. Returns undefined if unknown. */
export function getModel(modelId: string): Model3D | undefined {
  return MODELS.find((m) => m.id === modelId);
}

/**
 * Match a document to an available 3D model based on its subject matter.
 * Scans the document's filename and text for each model's subject keywords.
 * Returns the best matching model, or `null` when no registered model applies
 * so callers don't show an irrelevant model (e.g. always a brain).
 */
export function getModelForDocument(text: string): Model3D | null {
  const haystack = text.toLowerCase();
  let best: Model3D | null = null;
  let bestScore = 0;
  for (const model of MODELS) {
    if (!model.keywords?.length) continue;
    let score = 0;
    for (const keyword of model.keywords) {
      if (haystack.includes(keyword.toLowerCase())) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = model;
    }
  }
  return bestScore > 0 ? best : null;
}
