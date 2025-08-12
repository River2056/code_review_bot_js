export interface Fetcher {
  fetchDiff(): string;
  parseDiff(): string[];
}
