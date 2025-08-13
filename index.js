#!/usr/bin/env node
const { program } = require("commander");
const simpleGit = require("simple-git");
const inquirer = require("inquirer");
const chalk = require("chalk");
const { execSync } = require("child_process");

const { green, blue, cyan, yellow, gray } = chalk;
const git = simpleGit();

// Get Git diff
async function getGitDiff() {
  const isRepo = await git.checkIsRepo();
  if (!isRepo) throw new Error("❌ Not a Git repository.");

  const status = await git.status();
  if (status.staged.length > 0) {
    const stagedDiff = await git.diff(["--cached"]);
    if (!stagedDiff.trim()) throw new Error("❌ No staged changes to commit.");
    return { diff: stagedDiff.trim(), onlyStaged: true };
  } else if (status.files.length > 0 || status.not_added.length > 0) {
    await git.add(status.not_added);
    const fullDiff = await git.diff(["--cached"]);
    return { diff: fullDiff.trim(), onlyStaged: false };
  } else {
    throw new Error("❌ No changes found.");
  }
}

// Generate multiple commit message suggestions in Copilot style
async function generateWithOllama(diff) {
  const prompt = `
You are an expert software engineer. Based on the following Git diff, 
generate **3 different** commit message suggestions in Copilot-style:

Rules:
- Use **Conventional Commits** format:
  <type>(<scope>): <emoji> <short summary>
- Common types: feat, fix, refactor, docs, style, chore, test, perf
- Scope: based on affected part (e.g., ui, api, auth, db)
- Use a relevant emoji:
  feat ✨, fix 🐛, refactor ♻️, docs 📝, style 💄, chore 🔧, test ✅, perf ⚡
- Summary: ≤ 72 characters, imperative mood (e.g., "add" not "added")
- Optionally add a body:
  • Explain WHY, not just WHAT changed
  • Use bullet points (•) if multiple points
  • Wrap lines at ~72 chars
- Separate each suggestion with a line starting with "---"

Git diff:
${diff}
`;

  try {
    const result = execSync(
      `ollama run mistral "${prompt.replace(/"/g, '\\"')}"`,
      { encoding: "utf-8" }
    );

    const suggestions = result
      .split("---")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    return suggestions;
  } catch (err) {
    throw new Error(`Ollama error: ${err.message}`);
  }
}

// Let user choose or write commit message
async function chooseCommitMessage(suggestions) {
  const { choice } = await inquirer.prompt([
    {
      type: "list",
      name: "choice",
      message: "Select a commit message:",
      choices: [
        ...suggestions.map((msg, i) => ({
          name: chalk.cyan(`${i + 1}. ${msg.split("\n")[0]}`),
          value: msg,
        })),
        { name: chalk.yellow("✏️  Write my own"), value: "custom" },
      ],
    },
  ]);

  if (choice === "custom") {
    const { customMessage } = await inquirer.prompt([
      {
        type: "input",
        name: "customMessage",
        message: "Enter your custom commit message:",
        validate: (input) =>
          input.trim().length > 0 || "Commit message cannot be empty",
      },
    ]);
    return customMessage.trim();
  }

  return choice;
}

// Confirm commit & push
async function confirmAndCommit(commitMessage, onlyStaged) {
  const { confirm } = await inquirer.prompt([
    {
      type: "confirm",
      name: "confirm",
      message: `Commit with message: "${commitMessage}"?`,
      default: true,
    },
  ]);
  if (!confirm) {
    console.log(yellow("⚠️ Commit cancelled."));
    return;
  }

  if (!onlyStaged) await git.add(".");
  await git.commit(commitMessage);
  console.log(green("✓ Changes committed successfully!"));

  const { push } = await inquirer.prompt([
    {
      type: "confirm",
      name: "push",
      message: "Push changes to remote?",
      default: true,
    },
  ]);
  if (push) {
    await git.push();
    console.log(green("✓ Changes pushed successfully!"));
  }
}

// Main function
async function main() {
  try {
    console.log(blue("🤖 AI Commit Message Generator (Ollama Mistral)"));
    console.log(gray("Analyzing changes...\n"));

    const { diff, onlyStaged } = await getGitDiff();
    console.log(green("✓ Changes detected successfully"));

    console.log(blue("\n🤖 Generating commit messages..."));
    const suggestions = await generateWithOllama(diff);

    console.log(green(`✓ ${suggestions.length} suggestions generated`));

    const finalMessage = await chooseCommitMessage(suggestions);
    await confirmAndCommit(finalMessage, onlyStaged);
  } catch (err) {
    console.error(yellow(err.message));
  }
}

// CLI commands
program
  .name("commit-gene")
  .description(
    "Offline AI-powered CLI tool for generating commit messages based on Git diff (Ollama + Mistral)"
  )
  .version("1.1.0");

program.command("generate").description("Generate commit message").action(main);

if (process.argv.length === 2) {
  main();
} else {
  program.parse();
}
