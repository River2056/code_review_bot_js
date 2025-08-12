import { GitDiffFetcher } from "./content_fetchers/git_content_fetcher";

function test() {
  const diffFetcher = new GitDiffFetcher();
  const parseResult = diffFetcher.parseDiff();
  console.log(parseResult);
}

test();
