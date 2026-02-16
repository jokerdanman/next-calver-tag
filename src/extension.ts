import * as vscode from "vscode";
import { exec } from "child_process";
import { promisify } from "util";
import * as path from "path";

const execAsync = promisify(exec);

export async function getGitRoot(cwd: string): Promise<string | null> {
  try {
    const { stdout } = await execAsync("git rev-parse --show-toplevel", { cwd });
    return stdout.trim();
  } catch {
    return null;
  }
}

export async function getReleaseTags(cwd: string): Promise<string[]> {
  try {
    const { stdout } = await execAsync("git tag --sort=-creatordate", { cwd });
    return stdout
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean);
  } catch (error) {
    console.error("Failed to fetch git tags:", error);
    return [];
  }
}

// ---------------------- Date helpers ----------------------

function getYearSuffix(): string {
  const year = new Date().getFullYear();
  return (year % 100).toString().padStart(2, "0");
}

function getWeekNumber(): string {
  const today = new Date();

  const target = new Date(today.valueOf());
  const dayNumber = (today.getDay() + 6) % 7;
  target.setDate(today.getDate() - dayNumber + 3);

  const firstThursday = new Date(target.getFullYear(), 0, 4);
  const diff = target.getTime() - firstThursday.getTime();
  const weekNumber = 1 + Math.round(diff / (7 * 24 * 60 * 60 * 1000));

  return weekNumber.toString().padStart(2, "0");
}

// ---------------------- CalVer logic ----------------------

function getNextCalVerTag(lastTag: string | null): string {
  const year = getYearSuffix();
  const week = getWeekNumber();
  const currentYearWeek = `${year}${week}`;

  if (!lastTag) {
    return `${year}.${week}.01`;
  }

  const dotFormatMatch = lastTag.match(/^(\d{2})\.(\d{2})\.(\d{2})$/);
  const compactFormatMatch = lastTag.match(/^(\d{4})\.(\d{2})$/);

  let lastYear: string;
  let lastWeek: string;
  let lastRelease: number;
  let useCompact = false;

  if (dotFormatMatch) {
    lastYear = dotFormatMatch[1];
    lastWeek = dotFormatMatch[2];
    lastRelease = parseInt(dotFormatMatch[3], 10);
  } else if (compactFormatMatch) {
    useCompact = true;
    lastYear = compactFormatMatch[1].substring(0, 2);
    lastWeek = compactFormatMatch[1].substring(2, 4);
    lastRelease = parseInt(compactFormatMatch[2], 10);
  } else {
    return `${year}.${week}.01`;
  }

  const lastYearWeek = `${lastYear}${lastWeek}`;

  if (lastYearWeek === currentYearWeek) {
    const nextRelease = (lastRelease + 1).toString().padStart(2, "0");

    if (useCompact) {
      return `${currentYearWeek}.${nextRelease}`;
    }

    return `${year}.${week}.${nextRelease}`;
  }

  if (useCompact) {
    return `${currentYearWeek}.01`;
  }

  return `${year}.${week}.01`;
}

export function activate(context: vscode.ExtensionContext) {
	console.log('Congratulations, your extension "next-calver-tag" is now active!', '');
}

export function deactivate() {}
