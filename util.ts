import { readFileSync } from "fs";

export function getDateTimeStr(): string {
  const date = new Date();
  const month =
    date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : date.getMonth() + 1;
  const hour = date.getHours() < 10 ? `0${date.getHours()}` : date.getHours();
  const minutes =
    date.getMinutes() < 10 ? `0${date.getMinutes()}` : date.getMinutes();
  const sec =
    date.getSeconds() < 10 ? `0${date.getSeconds()}` : date.getSeconds();
  return `${date.getFullYear()}${month}${date.getDate()}_${hour}${minutes}${sec}`;
}

export function readPrompt(path: string): string {
  return readFileSync(path, { encoding: "utf8" }).toString();
}

export function startLoadingSpinner(msg: string): NodeJS.Timeout {
  const frames = ["|", "/", "-", "\\"];
  let idx = 0;

  return setInterval(() => {
    process.stdout.write(`\r${frames[idx++ % frames.length]} ${msg}`);
  }, 100);
}

export function stopLoadingSpinner(intervalId: NodeJS.Timeout) {
  clearInterval(intervalId);
}
