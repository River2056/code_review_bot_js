import { Language, FetcherMode } from "./constants";

export default {
  language: Language.TYPESCRIPT,
  // 逐行review所使用的模型
  detailReviewModel: "qwen2.5-coder:7b",
  // 逐行review完之後, 整體summary所使用的模型
  summaryReviewModel: "qwen3:8b",
  fetcher: FetcherMode.GIT,

  // git diff fetcher config
  repoLocation: "/Users/kevintung/code/nanobankapp",
  reviewBranch: "feature/kevin/1016/9151",
  targetBranch: "release/RC_20251016",
};
