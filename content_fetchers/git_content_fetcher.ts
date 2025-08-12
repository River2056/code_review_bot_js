import { execSync } from "child_process";
import config from "../config";
import { ValidFiles } from "../constants";
import type { Fetcher } from "./fetchers";

export class GitDiffFetcher implements Fetcher {
  fetchDiff(): string {
    const cwd = process.cwd();

    process.chdir(config.repoLocation);

    // preparations for fetching diff content
    execSync("git reset --hard HEAD");
    execSync("git fetch --all");
    execSync(`git checkout ${config.targetBranch}`);
    execSync(`git pull origin ${config.targetBranch}`);
    execSync(`git checkout ${config.reviewBranch}`);

    const clone_review_branch_name = `${config.reviewBranch}_review`;

    try {
      // check if clone_review_branch_name already exists, delete if exists
      execSync(`git branch -D ${clone_review_branch_name}`);
    } catch {
      console.warn(
        `delete ${clone_review_branch_name} failed, probably don't exists, skip...`,
      );
    }

    execSync(`git checkout -b ${clone_review_branch_name}`);

    // reabase to minimize diff results
    try {
      const rebaseResult = execSync(
        `git rebase ${config.targetBranch}`,
      ).toString();
      console.log(rebaseResult);
    } catch (error) {
      console.error(
        `error occurred while rebasing ${config.targetBranch} to ${clone_review_branch_name}`,
      );
      console.error(error);
    }

    // fetch git diff
    let diffResults;
    try {
      diffResults = execSync(
        `git diff ${config.targetBranch}..${clone_review_branch_name}`,
      ).toString();
    } catch (error: any) {
      console.error(
        `an error occurred while executing git diff, error: ${error}`,
      );
      process.exit(error.code);
    }

    // delete clone_review_branch_name after getting diff
    execSync(`git checkout ${config.reviewBranch}`);
    execSync(`git branch -D ${clone_review_branch_name}`);

    // cd back to original location
    process.chdir(cwd);

    return diffResults;
  }

  parseDiff(): string[] {
    const diffResults = this.fetchDiff();
    if (!diffResults) {
      console.error("error while fetching diff results, abort...");
      process.exit(1);
    }

    const diffArr: string[] = [];
    let temp: string[] = [];
    diffResults.split("\n").forEach((line) => {
      if (line.startsWith("diff") && temp.length > 0) {
        diffArr.push(temp.join("\n"));
        temp = [];
      }

      temp.push(line);
    });

    // only focus on code related snippets
    const codeFiles = diffArr.filter((line) => {
      const arr = line.split("@@");

      const fileReg = new RegExp("diff --git .* .*");
      const regSearchResult = fileReg.exec(arr[0]) || [];
      if (regSearchResult) {
        const diff = regSearchResult[0]?.split(" ");
        if (!diff) return false;

        const diffFile = diff[diff.length - 1];
        const fileNameExt = diffFile.substring(diffFile.lastIndexOf("\.") + 1);
        return ValidFiles[config.language].includes(fileNameExt);
      }
    });

    return codeFiles;
  }
}
