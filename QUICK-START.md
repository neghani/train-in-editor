# 🚀 Quick Start Guide - AI-Powered Learning Extension

## Prerequisites Check ✅

Make sure these are running:

### 1. API Server
```bash
cd apps/api-server
PORT=3005 pnpm run dev
```

Check: `curl http://localhost:3005/rag/search?q=test`

Should return: `{"success":true,...}`

---

## 🎯 Option 1: Launch Extension (Recommended)

Run this script from the project root:
```bash
./launch-extension.sh
```

This will:
1. Build the extension
2. Open a new VS Code window with the extension loaded
3. You can test all commands there!

---

## 🎯 Option 2: Manual Launch

### Step 1: Open the Extension Project
```bash
code /Users/ganeshkumar/Projects/integrated-teaching-model/apps/vscode-ext
```

### Step 2: Press F5
This will:
- Build the extension automatically
- Launch a new "Extension Development Host" window
- Load your extension in that window

### Step 3: In the NEW window, press `Cmd+Shift+P` and run:
```
Learn: Generate Learning Program with AI
```

---

## 📝 Available Commands

Once the extension is loaded, press `Cmd+Shift+P` and type `Learn:` to see all commands:

- ✨ **Learn: Generate Learning Program with AI** - Create new program
- 📚 **Learn: Select Program** - Choose from generated programs  
- 📖 **Learn: Start Lesson** - Pick a lesson
- 🤖 **Learn: Ask AI Coach** - Get help
- 💻 **Learn: Start DS&A** - Practice algorithms

---

## 🧪 Test the AI Generation

### In the Extension Development Host window:

1. **Press** `Cmd+Shift+P`
2. **Type** `Learn: Generate`
3. **Select** "Learn: Generate Learning Program with AI"
4. **Enter** a topic: `Python Functions`
5. **Wait** 30-60 seconds for AI to generate
6. **Click** "Start Learning" when done!

---

## 🐛 Troubleshooting

### "Command not found"
**Cause:** Extension not activated

**Fix:**
```bash
# Make sure you launched in development mode
./launch-extension.sh

# OR press F5 in VS Code with the extension project open
```

### "Extension doesn't start"
**Cause:** Build files missing

**Fix:**
```bash
cd apps/vscode-ext
pnpm run build
# Then launch again
```

### "Failed to generate program"
**Cause:** API server not running or Ollama issue

**Fix:**
```bash
# Terminal 1: Start API server
cd apps/api-server
PORT=3005 pnpm run dev

# Terminal 2: Check Ollama
curl http://localhost:11434/api/tags
```

---

## 📊 What to Expect

When you run `Learn: Generate Learning Program with AI`:

1. **Input Box** appears → Enter your topic
2. **Progress Notification** shows:
   - "Creating program outline with AI..."
   - "Saving program and N lessons..."
   - "Refreshing local registry..."
3. **Success Notification** with button: "🎉 Generated program with N lessons! [Start Learning]"
4. **Files Created** in `packs/{program-id}/`:
   - `program.json`
   - `lesson-*.json` (one per lesson)

---

## 🎓 Example Topics

Try these:
- "Python Functions and Loops"
- "JavaScript Async/Await"
- "React useState Hook"
- "Git Branching Workflow"
- "SQL JOIN Operations"

Keep them focused for best results!

---

## ✨ Next Steps

Once you have a program generated:

1. **Start Learning:** Click the button or run `Learn: Select Program`
2. **Begin Lesson:** Run `Learn: Start Lesson`
3. **Get Help:** Run `Learn: Ask AI Coach` anytime
4. **Practice:** Run `Learn: Start DS&A` for algorithms

Happy Learning! 🚀

