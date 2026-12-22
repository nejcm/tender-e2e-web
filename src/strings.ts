// shortcut: only trims ASCII spaces, use a Unicode-aware trim when input is not ASCII
export const trimSpaces = (s: string) => s.replace(/^ +| +$/g, "");
