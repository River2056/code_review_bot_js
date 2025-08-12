export const Language: { [key: string]: "java" | "typescript" } = {
  JAVA: "java",
  TYPESCRIPT: "typescript",
} as const;

export const FetcherMode: { [key: string]: "git" } = {
  GIT: "git",
} as const;

export const ValidFiles: { [key: string]: string[] } = {
  [Language.JAVA]: ["java"],
  [Language.TYPESCRIPT]: ["html", "ts"],
} as const;
