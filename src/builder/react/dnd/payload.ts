export const BUILDER_DND_MIME = "application/x-react-craft-builder";

export type PaletteDragItem = {
  blockType: string;
  kind: "new-block";
};

export function serializePaletteDragItem(item: PaletteDragItem): string {
  return JSON.stringify(item);
}

export function parsePaletteDragItem(value: string): PaletteDragItem | null {
  try {
    const parsed = JSON.parse(value) as Partial<PaletteDragItem>;

    if (parsed.kind !== "new-block" || typeof parsed.blockType !== "string") {
      return null;
    }

    return {
      kind: "new-block",
      blockType: parsed.blockType,
    };
  } catch {
    return null;
  }
}
