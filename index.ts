import { ChatPromptTemplate } from "@langchain/core/prompts";
import { Ollama } from "@langchain/ollama";
import { mkdirSync, writeFileSync } from "fs";
import path from "path";

import config from "./config.js";
import { FetcherMode, Language } from "./constants";
import type { Fetcher } from "./content_fetchers/fetchers.js";
import { GitDiffFetcher } from "./content_fetchers/git_content_fetcher.js";
import {
  getDateTimeStr,
  readPrompt,
  startLoadingSpinner,
  stopLoadingSpinner,
} from "./util";

const FETCHER_MAP: { [key: string]: Fetcher } = {
  [FetcherMode.GIT]: new GitDiffFetcher(),
};

async function main() {
  let rules: string;
  if (Language.JAVA === config.language) {
    rules = readPrompt("./prompt-backend.md");
  } else {
    rules = readPrompt("./prompt-frontend.md");
  }

  // fetch content to review
  let fetcher: Fetcher = FETCHER_MAP[config.fetcher];
  const content = fetcher.parseDiff();

  let intervalId = startLoadingSpinner("running detailed code review...");

  const detailLLM = new Ollama({
    baseUrl: "http://127.0.0.1:11434",
    model: config.detailReviewModel,
    temperature: 0,
    maxRetries: 2,
  });

  const promptTemplates = ChatPromptTemplate.fromMessages([
    [
      "system",
      "You are a professional software engineer with years of experience.",
    ],
    [
      "user",
      `
        You will be reviewing some code diffs, provide your thoughts and perspective in an organized structure.
        Before you start reviewing code diffs, here are some rules you should strictly follow: 
        {rules}

        Here are the code diffs you will be reviewing: {content}
      `,
    ],
  ]);

  const chain = promptTemplates.pipe(detailLLM);

  // review each code portion
  const fullReview: string[] = [];
  for (const c of content) {
    const response = await chain.invoke({ rules, content: c });
    fullReview.push(c + "\n" + response);
  }

  stopLoadingSpinner(intervalId);

  intervalId = startLoadingSpinner("running summary...");
  const summaryLLM = new Ollama({
    baseUrl: "http://127.0.0.1:11434",
    model: config.summaryReviewModel,
    temperature: 0,
    maxRetries: 2,
  });

  const summaryPromptTemplates = ChatPromptTemplate.fromMessages([
    [
      "system",
      "You are a professional software system architect, especially proficient in Java and TypeScript.",
    ],
    [
      "user",
      `
        You will be handed some code diffs, your peers have already reviewed them and provided their code reviews below each diff.
        Provide a structured summary of the information handed to you, and add in any comments as you see fit.
        Review the whole thing from a higher level perspective.
        Here's the information: {content}
      `,
    ],
  ]);

  // summarize the code review from a system architect perspective
  const itaChain = summaryPromptTemplates.pipe(summaryLLM);
  const summary = await itaChain.invoke({ content: fullReview.join("\n") });
  stopLoadingSpinner(intervalId);

  const completeReview = [
    "# Detailed code review",
    ...fullReview,
    "# Summary",
    summary,
  ];
  completeReview.forEach((line) => console.log(line));

  // write response to a file
  const outputLogFileName = `code_review_${config.targetBranch.replace(/\//g, "_")}__${config.reviewBranch.replace(/\//g, "_")}_${getDateTimeStr()}.log`;
  let outputDirPath;
  switch (config.language) {
    case "java":
      outputDirPath = path.join("output", "backend");
      break;
    case "typescript":
      outputDirPath = path.join("output", "frontend");
      break;
  }
  mkdirSync(outputDirPath, { recursive: true });
  const outputLogFilePath = path.join(outputDirPath, outputLogFileName);
  writeFileSync(outputLogFilePath, completeReview.join("\n"), {
    encoding: "utf8",
    flag: "w+",
  });
}

await main();
