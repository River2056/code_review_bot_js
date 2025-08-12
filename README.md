# Code Review 機器人

## How to use
1. 本機安裝 `Ollama`
2. 下載模型, 筆電建議使用`qwen2.5-coder` & `qwen3:8b`, 一般都用7b版本
3. 執行 `npm install`
4. 打開 `config.ts`
    - `language`: `java` or `typescript`
    - `detailReviewModel`: 逐行review模型名稱
    - `summaryReviewModel`: 逐行review完之後, 整體summary所使用的模型
    - `fetcher`: "git" 目前只支援透過`git`抓diff內容
    - `repoLocation`: 你本機的repository位置
    - `reviewBranch`: 要review的分支
    - `targetBranch`: 要merge的分支
5. 執行 `npm run start` 開始讓AI review code

AI 將會逐行review, 接著在提供整體summary

## Important!
> 由於目前`git`模式, 會下指令`git reset --hard HEAD` 將repository未commit的內容都先清掉, 
> 所以要執行前, 請先`git stash`或是另外clone一份專門用來review的repository
