export enum FileKind {
    PDF,
    DOCX,
    RAW,
}

export const KIND_BY_EXT: Record<string, FileKind> = {
    '.pdf': FileKind.PDF,
    '.docx': FileKind.DOCX,
};

export function resolveFileKind(ext: string): FileKind {
    return KIND_BY_EXT[ext] ?? FileKind.RAW;
}
