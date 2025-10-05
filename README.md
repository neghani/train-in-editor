# Train-in-Editor

Interactive programming education with DS&A, Git, and AI coaching inside VS Code.

## 🎯 Overview

Train-in-Editor is a VS Code extension that provides interactive programming education with:
- **Programs & Lessons** - Structured learning paths with step-by-step guidance
- **DS&A Practice** - Data structures and algorithms problems with sandboxed execution
- **Git & GitHub** - Version control mastery through hands-on practice
- **AI Coach** - Intelligent assistance with citations and code suggestions
- **Progress Tracking** - Comprehensive learning analytics and badges

## 🏗️ Architecture

This is a monorepo built with modern TypeScript and following microservices principles:

```
/learn-monorepo
├── /apps                    # Applications
│   ├── /vscode-ext         # VS Code Extension
│   ├── /api-server         # Backend API
│   └── /sandbox-exec       # Code execution service
├── /packages               # Shared libraries
│   ├── /schemas           # JSON schemas & validation
│   ├── /validator         # Code validation engine
│   ├── /rag-client        # RAG & AI integration
│   ├── /ui-webview        # Shared UI components
│   └── /types             # Shared TypeScript types
├── /packs                  # Sample content packs
│   └── /fullstack-essentials
└── /docs                   # Documentation
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- pnpm 8+
- VS Code 1.74+

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/train-in-editor.git
   cd train-in-editor
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Build all packages**
   ```bash
   pnpm build
   ```

4. **Start development servers**
   ```bash
   # Terminal 1: API Server
   cd apps/api-server
   pnpm dev

   # Terminal 2: VS Code Extension
   cd apps/vscode-ext
   pnpm dev
   ```

5. **Install the extension**
   - Open VS Code
   - Go to Extensions view
   - Install the local extension from `apps/vscode-ext`

## 📚 Usage

### Getting Started

1. **Open the Learn panel** - Click the "Learn" icon in the activity bar
2. **Select a program** - Choose from available programs (Git Basics, GitHub Flow, DS&A)
3. **Start learning** - Follow step-by-step instructions with real-time feedback

### Available Commands

- `learn.selectProgram` - Choose a learning program
- `learn.startLesson` - Begin a lesson
- `learn.runCheck` - Verify your progress
- `learn.askCoach` - Get AI assistance
- `learn.startDSA` - Practice algorithms
- `learn.submit` - Submit solutions
- `learn.renderDiagram` - Visualize code structure
- `learn.importPack` - Import content packs
- `learn.exportPack` - Export your progress

### Content Packs

The extension supports content packs (CROs) that can be:
- **Imported** from `.learnpack` directories or zip files
- **Exported** to share with others
- **Validated** against JSON schemas

## 🛠️ Development

### Project Structure

- **`/apps`** - Main applications (VS Code extension, API server)
- **`/packages`** - Shared libraries and utilities
- **`/packs`** - Sample content and learning materials

### Technology Stack

- **Frontend**: TypeScript, React, VS Code API
- **Backend**: Node.js, Express, PostgreSQL
- **Validation**: AJV, Zod schemas
- **Build**: Turbo, Webpack, TypeScript
- **Testing**: Jest, Supertest

### Development Commands

```bash
# Build all packages
pnpm build

# Run tests
pnpm test

# Lint code
pnpm lint

# Type check
pnpm type-check

# Format code
pnpm format

# Clean build artifacts
pnpm clean
```

### Adding New Content

1. **Create CRO files** in `/packs/your-pack/cros/`
2. **Follow the schema** defined in `@learn/schemas`
3. **Validate content** using the built-in validator
4. **Test locally** before sharing

## 📖 API Documentation

The API server provides comprehensive REST endpoints:

- **Authentication**: `/auth/otp`, `/auth/verify`
- **Content**: `/content/:id`, `/packs/import`, `/packs/export`
- **Progress**: `/programs`, `/enroll`, `/progress/me`
- **AI Services**: `/rag/search`, `/coach/answer`, `/diagram/synthesize`
- **DS&A**: `/dsa/submit`
- **Assessments**: `/assessments/start`, `/assessments/submit`

View full API documentation at `http://localhost:3000/docs`

## 🧪 Testing

```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm test --filter @learn/schemas

# Run tests with coverage
pnpm test --coverage

# Run integration tests
pnpm test:integration
```

## 📦 Content Resource Objects (CROs)

CROs are the building blocks of Train-in-Editor content:

- **Program** - Learning path with multiple lessons
- **Lesson** - Step-by-step instruction with checks
- **Quiz** - Knowledge verification questions
- **DSAProblem** - Algorithm practice problems
- **Assessment** - Timed evaluation sessions
- **Reference** - External learning materials

All CROs are validated against JSON schemas and support versioning.

## 🔒 Security

- **Sandboxed execution** for code running
- **No network access** by default in assessments
- **Secrets scrubbing** in all logs
- **JWT authentication** with refresh tokens
- **Rate limiting** on all endpoints

## 📊 Performance

- **Extension startup**: < 2 seconds
- **API response time**: < 200ms (95th percentile)
- **Code execution**: < 5 seconds timeout
- **Memory usage**: < 100MB baseline

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) for details.

## 🙏 Acknowledgments

- VS Code team for the excellent extension API
- The open source community for amazing tools and libraries
- All contributors who help make this project better

---

**Built with ❤️ for the programming education community**

