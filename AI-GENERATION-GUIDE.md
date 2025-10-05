# 🤖 AI-Powered Content Generation Guide

## 🎯 What Changed?

We've removed **local pre-made content packs** and replaced them with **AI-generated content on-demand**!

---

## 📦 Old Flow (DEPRECATED)
```
❌ User: "Learn: Select Program"
   → Browse pre-made programs from API
   → Download to local
   → Start learning
```

## ✨ New Flow (AI-POWERED)
```
✅ User: "Learn: Generate Learning Program with AI"
   → Enter what you want to learn (e.g., "React Hooks")
   → AI generates custom program with lessons
   → Saves to local packs/
   → Start learning immediately!
```

---

## 🚀 How to Use

### Step 1: Make Sure Server is Running
```bash
cd apps/api-server
PORT=3005 pnpm run dev
```

### Step 2: Reload VS Code Extension
- Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
- Type: `Developer: Reload Window`

### Step 3: Generate Your Learning Program
- Press `Cmd+Shift+P`
- Type: `Learn: Generate Learning Program with AI`
- Enter what you want to learn:
  - ✅ "Python Basics for Beginners"
  - ✅ "React Hooks and State Management"
  - ✅ "Git and GitHub Workflow"
  - ✅ "JavaScript Promises and Async/Await"
  - ✅ "SQL Joins and Subqueries"

### Step 4: Wait for AI Magic ✨
- Takes 30-120 seconds depending on topic complexity
- Progress shown in notification
- AI generates:
  - Program outline with 3-5 modules
  - 8-15 detailed lessons
  - Quizzes and exercises
  - Code examples

### Step 5: Start Learning!
- Click "Start Learning" button when done
- Or run: `Learn: Select Program` to choose from generated programs

---

## 🔍 Available Commands

| Command | What it does |
|---------|-------------|
| `Learn: Generate Learning Program with AI` | 🆕 **Create new program with AI** |
| `Learn: Select Program` | Choose from generated programs |
| `Learn: Start Lesson` | Pick a lesson to work on |
| `Learn: Ask AI Coach` | Get help from AI assistant |
| `Learn: Start DS&A` | Practice algorithms |

---

## 🐛 Troubleshooting

### "Failed to generate program"
**Cause:** AI model generated invalid JSON (common with small models)

**Solutions:**
1. Try a simpler topic name
2. Wait a moment and try again
3. Check server logs: `tail -f /tmp/api-server.log`

### "No programs available"
**Cause:** Haven't generated any programs yet

**Solution:** Run `Learn: Generate Learning Program with AI` first!

### "Server not responding"
**Cause:** API server not running

**Solution:**
```bash
cd apps/api-server
PORT=3005 pnpm run dev
```

---

## 📊 What Gets Generated?

### Program Structure
```json
{
  "id": "ai-react-hooks-basics",
  "title": "React Hooks Basics",
  "description": "Learn React Hooks from scratch...",
  "difficulty": "beginner",
  "estimatedHours": 8,
  "objectives": ["...", "...", "..."],
  "syllabus": [
    {
      "moduleId": "module-1",
      "title": "Introduction to Hooks",
      "lessons": ["lesson-1", "lesson-2"]
    }
  ]
}
```

### Lesson Structure
```json
{
  "id": "lesson-1",
  "title": "Understanding useState",
  "estimatedMinutes": 30,
  "steps": [
    {
      "type": "instruction",
      "title": "What is useState?",
      "content": "# useState Hook\n\n..."
    }
  ],
  "quiz": {
    "questions": [...]
  }
}
```

---

## 🎓 Example Topics to Try

- **Web Development:** "Building REST APIs with Express", "CSS Flexbox and Grid"
- **Programming:** "Object-Oriented Programming in Python", "Functional Programming Basics"
- **DevOps:** "Docker Containerization", "CI/CD with GitHub Actions"
- **Data Science:** "Data Visualization with Matplotlib", "Pandas DataFrames"
- **Algorithms:** "Sorting Algorithms", "Dynamic Programming Fundamentals"

---

## 🔮 Future Enhancements

- [ ] Support for different AI models (small/medium/large)
- [ ] Customize lesson depth and style
- [ ] Generate DSA problems with test cases
- [ ] Multi-language support
- [ ] Save favorite programs to library
- [ ] Share programs with team

---

## 🤝 Need Help?

Generated content not what you expected? The AI is learning! Try:
1. **Be specific:** "React Hooks for state management" vs "React"
2. **Set level:** "Python basics for beginners" vs "Advanced Python"
3. **Focus topic:** "Git branching workflow" vs "Learn everything about Git"

Happy Learning! 🚀

