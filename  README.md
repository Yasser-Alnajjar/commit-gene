# 🤖 Commit Gene

> **AI-powered CLI tool** to generate clear and concise commit messages based on your Git changes — powered by OpenAI.

---

## 🚀 Features

- ✨ **AI-generated commit messages** — descriptive and meaningful.
- 🧠 **Understands your changes** — analyzes both staged & unstaged diffs.
- 🛠 **Interactive editing** — review & tweak before committing.
- 📤 **Optional push** — commit and push in one go.
- 💻 **Easy to use** — single command, works in any Git repo.

---

## 📦 Installation

```bash
npm install -g commit-gene
```

## ⚡ Usage

### 1. Set your OpenAI API key

Create a .env file in your home directory or project root:

.env
OPENAI_API_KEY=your_api_key_here
You can get an API key from OpenAI.

### 2. Generate a commit message

From your Git project folder, just run:

commit-gene
The tool will:
Detect your Git changes.
Generate an AI-powered commit message.
Let you edit the message if needed.
Commit your changes.
(Optional) Push to remote.

### 3. Use the generate command

bash
Copy
Edit
commit-gene generate
Same as the default command, just explicitly calls the generator.

## 🛠 Example

$ commit-gene 🤖 AI Commit Message Generator Analyzing your changes...

✓ Changes detected successfully
🤖 Generating commit message with AI...
✓ AI-generated commit message:
"fix: update login form validation to handle empty passwords"

Edit the commit message if needed: (press enter to keep it)

Commit with message: "fix: update login form validation to handle empty passwords"? (Y/n) y
✓ Changes committed successfully!
Push changes to remote repository? (Y/n) y
✓ Changes pushed successfully!

### 🧩 Requirements

Node.js v16+

Git installed and initialized in your project.

OpenAI API key in .env.

### 📄 License

MIT © Yasser Alnajjar
