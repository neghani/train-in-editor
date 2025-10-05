# Project Principles & Best Practices
## Train-in-Editor VS Code Extension

---

## 🎯 Core Principles

### 1. **Learner-First Design**
- Every feature must directly benefit the learning experience
- Prioritize clarity and educational value over technical complexity
- Design for different skill levels (beginner to advanced)
- Provide immediate feedback and guidance

### 2. **Offline-First Architecture**
- Core functionality works without internet connection
- Sync when online, work when offline
- Local content packs for self-contained learning
- Graceful degradation when services are unavailable

### 3. **Security & Privacy by Design**
- No PII collection without explicit consent
- Sandboxed execution environments
- Secrets scrubbing in all logs and outputs
- License compliance for all content

### 4. **Extensibility & Modularity**
- Plugin architecture for new content types
- API-first design for integrations
- Clear separation of concerns
- Easy to add new programming languages

---

## 🏗️ Technical Architecture Principles

### 1. **Monorepo Structure**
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
│   └── /ui-webview        # Shared UI components
├── /packs                  # Sample content packs
│   ├── /fullstack-essentials
│   └── /dsa-fundamentals
└── /docs                   # Documentation
```

### 2. **Technology Stack Standards**

#### **Frontend (VS Code Extension)**
- **Language:** TypeScript (strict mode)
- **Framework:** React 18+ with hooks
- **State Management:** Zustand or Redux Toolkit
- **Styling:** CSS Modules or Styled Components
- **Testing:** Jest + React Testing Library
- **Bundling:** Webpack 5 or Vite

#### **Backend (API Server)**
- **Language:** TypeScript
- **Framework:** NestJS or Express + Zod
- **Database:** PostgreSQL with Prisma ORM
- **Authentication:** JWT with refresh tokens
- **Validation:** Zod schemas
- **Testing:** Jest + Supertest
- **Documentation:** OpenAPI/Swagger

#### **Code Execution (Sandbox)**
- **Containerization:** Docker
- **Languages:** TypeScript, Python, Java, C++
- **Resource Limits:** CPU, Memory, Time
- **Security:** No network access by default

#### **AI & RAG**
- **Embeddings:** OpenAI or Sentence Transformers
- **Vector DB:** PostgreSQL with pgvector or Pinecone
- **Crawling:** Puppeteer or Playwright
- **Content Processing:** Unified diff, AST parsing

### 3. **Code Quality Standards**

#### **TypeScript Configuration**
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noUncheckedIndexedAccess": true
  }
}
```

#### **ESLint Configuration**
```json
{
  "extends": [
    "@typescript-eslint/recommended",
    "@typescript-eslint/recommended-requiring-type-checking",
    "prettier"
  ],
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/prefer-nullish-coalescing": "error",
    "@typescript-eslint/prefer-optional-chain": "error",
    "@typescript-eslint/no-unnecessary-type-assertion": "error"
  }
}
```

---

## 📁 Project Structure Guidelines

### 1. **Package Organization**

#### **Apps Directory**
Each app should follow this structure:
```
/apps/vscode-ext/
├── src/
│   ├── commands/          # VS Code commands
│   ├── providers/         # Data providers
│   ├── views/            # Webview panels
│   ├── types/            # TypeScript types
│   └── utils/            # Utility functions
├── webview/              # React webview code
├── package.json
├── tsconfig.json
└── webpack.config.js
```

#### **Packages Directory**
Shared packages should be:
- **Pure functions** when possible
- **Framework agnostic** (except UI packages)
- **Well documented** with JSDoc
- **Thoroughly tested** (90%+ coverage)

### 2. **Naming Conventions**

#### **Files & Directories**
- **kebab-case** for directories: `user-progress/`
- **camelCase** for files: `userProgress.ts`
- **PascalCase** for React components: `UserProgress.tsx`
- **UPPER_CASE** for constants: `API_ENDPOINTS`

#### **Code Elements**
- **camelCase** for variables and functions
- **PascalCase** for classes and interfaces
- **UPPER_CASE** for enums
- **kebab-case** for CSS classes

### 3. **Import Organization**
```typescript
// 1. Node modules
import React from 'react';
import { z } from 'zod';

// 2. Internal packages (absolute imports)
import { validateCRO } from '@learn/schemas';
import { UserProgress } from '@learn/types';

// 3. Relative imports
import { useProgress } from '../hooks/useProgress';
import './UserProgress.css';
```

---

## 🔧 Development Workflow

### 1. **Git Workflow**
- **Main branch:** `main` (production-ready)
- **Feature branches:** `feature/epic-name`
- **Hotfix branches:** `hotfix/issue-description`
- **Conventional commits:** `feat:`, `fix:`, `docs:`, `refactor:`

### 2. **Code Review Process**
- **Minimum 2 reviewers** for all PRs
- **Automated checks** must pass (lint, test, build)
- **Manual testing** required for user-facing changes
- **Documentation updates** for API changes

### 3. **Testing Strategy**

#### **Unit Tests**
- **90%+ coverage** for business logic
- **Mock external dependencies**
- **Test edge cases and error conditions**
- **Fast execution** (< 5 seconds per test suite)

#### **Integration Tests**
- **API endpoints** with real database
- **VS Code extension** commands and views
- **Sandbox execution** with real containers
- **End-to-end** user workflows

#### **Test Structure**
```typescript
describe('UserProgress', () => {
  describe('when user completes a lesson', () => {
    it('should update progress atomically', async () => {
      // Arrange
      const userId = 'user-123';
      const lessonId = 'lesson-456';
      
      // Act
      const result = await updateProgress(userId, lessonId);
      
      // Assert
      expect(result.success).toBe(true);
      expect(result.progress).toMatchSnapshot();
    });
  });
});
```

---

## 📦 Content Resource Objects (CRO) Standards

### 1. **Schema Design Principles**
- **Immutable** once published
- **Versioned** with semantic versioning
- **Validated** against JSON Schema
- **Extensible** for future content types

### 2. **Content Quality Standards**
- **Clear learning objectives** for each lesson
- **Progressive difficulty** within programs
- **Machine-verifiable** checks where possible
- **Accessible** content (WCAG 2.1 AA)

### 3. **Reference Standards**
- **Attribution** required for all external content
- **License compliance** verification
- **URL validation** and link checking
- **Content freshness** tracking

---

## 🚀 Performance Standards

### 1. **Extension Performance**
- **Startup time:** < 2 seconds
- **Command execution:** < 500ms
- **Webview load:** < 1 second
- **Memory usage:** < 100MB baseline

### 2. **API Performance**
- **Response time:** < 200ms (95th percentile)
- **Throughput:** 1000+ requests/second
- **Database queries:** < 50ms average
- **File uploads:** < 10MB limit

### 3. **Sandbox Performance**
- **Code execution:** < 5 seconds timeout
- **Container startup:** < 2 seconds
- **Resource limits:** 512MB RAM, 1 CPU core
- **Concurrent executions:** 50+ simultaneous

---

## 🔒 Security Standards

### 1. **Data Protection**
- **Encryption at rest** for sensitive data
- **TLS 1.3** for all communications
- **JWT tokens** with short expiration
- **Rate limiting** on all endpoints

### 2. **Code Execution Security**
- **Docker containers** with minimal base images
- **No network access** by default
- **Resource limits** enforced
- **File system** read-only except temp directories

### 3. **Content Security**
- **CSP headers** for webviews
- **Input sanitization** for all user content
- **XSS protection** in all UI components
- **CSRF protection** for state-changing operations

---

## 📊 Monitoring & Observability

### 1. **Logging Standards**
- **Structured logging** (JSON format)
- **Log levels:** ERROR, WARN, INFO, DEBUG
- **No PII** in logs
- **Correlation IDs** for request tracing

### 2. **Metrics Collection**
- **Application metrics:** response times, error rates
- **Business metrics:** lesson completions, user engagement
- **Infrastructure metrics:** CPU, memory, disk usage
- **Custom metrics:** code execution success rates

### 3. **Error Handling**
- **Graceful degradation** when services fail
- **User-friendly error messages**
- **Error reporting** to monitoring service
- **Retry logic** with exponential backoff

---

## 🧪 Quality Assurance

### 1. **Code Quality Gates**
- **TypeScript strict mode** enabled
- **ESLint** with zero warnings
- **Prettier** for code formatting
- **Husky** pre-commit hooks

### 2. **Automated Testing**
- **Unit tests** run on every commit
- **Integration tests** run on PR
- **E2E tests** run nightly
- **Performance tests** run weekly

### 3. **Manual Testing**
- **Cross-platform** testing (Windows, macOS, Linux)
- **Accessibility** testing with screen readers
- **User acceptance** testing with real users
- **Security** testing with penetration tests

---

## 📚 Documentation Standards

### 1. **Code Documentation**
- **JSDoc** for all public APIs
- **README** for each package
- **Architecture Decision Records** (ADRs)
- **API documentation** with OpenAPI

### 2. **User Documentation**
- **Getting started** guide
- **Tutorial** for creating content packs
- **FAQ** for common issues
- **Video tutorials** for complex workflows

### 3. **Maintenance**
- **Keep documentation current** with code changes
- **Review documentation** quarterly
- **User feedback** integration
- **Version documentation** for breaking changes

---

## 🔄 Continuous Improvement

### 1. **Regular Reviews**
- **Architecture review** monthly
- **Security review** quarterly
- **Performance review** quarterly
- **User feedback** review weekly

### 2. **Technical Debt Management**
- **Track technical debt** in issues
- **Allocate 20%** of sprint time to debt
- **Refactor** before adding features
- **Document** debt decisions

### 3. **Learning & Growth**
- **Team knowledge sharing** sessions
- **External conference** attendance
- **Open source** contributions
- **Mentoring** junior developers

---

## 🎯 Success Metrics

### 1. **Technical Metrics**
- **Code coverage:** > 90%
- **Build time:** < 5 minutes
- **Deployment frequency:** Daily
- **Mean time to recovery:** < 1 hour

### 2. **User Metrics**
- **User satisfaction:** > 4.5/5
- **Lesson completion rate:** > 80%
- **Time to first success:** < 10 minutes
- **Support ticket volume:** < 5% of users

### 3. **Business Metrics**
- **Content pack adoption:** > 50% of users
- **Assessment pass rate:** > 70%
- **User retention:** > 60% after 30 days
- **Community contributions:** > 10% external

---

*This document should be reviewed and updated quarterly to reflect evolving best practices and project needs.*
