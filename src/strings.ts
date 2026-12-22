export const trimSpaces = (s: string) => s.replace(/^[\p{Zs}\p{Zl}\p{Zp}]+|[\p{Zs}\p{Zl}\p{Zp}]+$/gu, "");
