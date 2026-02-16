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

export function activate(context: vscode.ExtensionContext) {
	console.log('Congratulations, your extension "next-calver-tag" is now active!', '');
}

export function deactivate() {}
