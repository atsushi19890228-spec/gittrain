# CLAUDE.md - AI Assistant Guide for gittrain

**Last Updated**: 2025-12-06
**Repository**: gittrain
**Current State**: Initial repository setup

## Table of Contents

1. [Repository Overview](#repository-overview)
2. [Codebase Structure](#codebase-structure)
3. [Development Workflow](#development-workflow)
4. [Key Conventions](#key-conventions)
5. [Common Tasks](#common-tasks)
6. [AI Assistant Guidelines](#ai-assistant-guidelines)

---

## Repository Overview

### Current State
This is a fresh repository in its initial state. The project structure is minimal and ready for development.

### Project Purpose
The `gittrain` repository appears to be a training or demonstration project for Git workflows and development practices.

### Tech Stack
- **Version Control**: Git
- **Current Files**: README.md only
- **Branch Strategy**: Feature branches with `claude/` prefix for AI-assisted development

---

## Codebase Structure

```
gittrain/
├── .git/                 # Git version control
├── README.md            # Project documentation
└── CLAUDE.md           # This file - AI assistant guide
```

### Directory Conventions

As the project grows, follow these conventions:

- **`/src/`** - Source code files
- **`/tests/`** - Test files (unit, integration, e2e)
- **`/docs/`** - Additional documentation
- **`/scripts/`** - Build and utility scripts
- **`/config/`** - Configuration files
- **`.github/`** - GitHub workflows and templates

---

## Development Workflow

### Branch Strategy

1. **Development Branches**
   - All AI-assisted work happens on branches prefixed with `claude/`
   - Branch naming: `claude/claude-md-{session-id}-{unique-id}`
   - Current branch: `claude/claude-md-mitsxhzmcele80dv-01CmW2a19WEtuhdXBSkEJJLN`

2. **Branch Creation**
   ```bash
   git checkout -b claude/feature-name-{session-id}
   ```

3. **Never Push to Main**
   - All changes must go through the designated feature branch
   - Push to the specified `claude/` branch only

### Git Operations

#### Pushing Changes
```bash
# Always use -u flag for first push
git push -u origin <branch-name>

# Branch MUST start with 'claude/' and end with matching session ID
# Otherwise push will fail with 403 HTTP code
```

#### Retry Logic for Network Issues
- Retry up to 4 times with exponential backoff: 2s, 4s, 8s, 16s
- Applies to: push, fetch, pull operations

#### Fetching Updates
```bash
# Prefer specific branch fetches
git fetch origin <branch-name>

# For pulls
git pull origin <branch-name>
```

### Commit Conventions

1. **Commit Message Format**
   ```
   <type>: <short description>

   <optional detailed description>

   <optional footer>
   ```

2. **Commit Types**
   - `feat`: New feature
   - `fix`: Bug fix
   - `docs`: Documentation changes
   - `refactor`: Code refactoring
   - `test`: Adding or updating tests
   - `chore`: Maintenance tasks
   - `style`: Code style changes (formatting, etc.)
   - `perf`: Performance improvements

3. **Best Practices**
   - Write clear, descriptive commit messages
   - Focus on WHY rather than WHAT
   - Keep commits atomic and focused
   - Reference issues when applicable

### Example Workflow

```bash
# 1. Ensure you're on the correct branch
git status

# 2. Make your changes
# (edit files)

# 3. Stage changes
git add <files>

# 4. Check what will be committed
git status
git diff --staged

# 5. Commit with descriptive message
git commit -m "feat: add initial project structure"

# 6. Push to remote
git push -u origin claude/feature-name-{session-id}
```

---

## Key Conventions

### Code Style

As the project develops, maintain these standards:

1. **Consistency**
   - Follow existing patterns in the codebase
   - Use the same naming conventions throughout
   - Match indentation and formatting style

2. **Readability**
   - Write self-documenting code
   - Use descriptive variable and function names
   - Add comments only when logic isn't self-evident

3. **Security**
   - Never commit secrets, API keys, or credentials
   - Validate input at system boundaries
   - Follow OWASP security guidelines
   - Avoid common vulnerabilities (XSS, SQL injection, etc.)

### File Organization

1. **Naming Conventions**
   - Use lowercase with hyphens for file names: `my-file.ext`
   - Use descriptive, clear names
   - Group related files together

2. **Configuration Files**
   - Keep configuration separate from code
   - Use `.env` files for environment variables (never commit these)
   - Document required configuration in README

### Testing

When tests are added:
- Place test files adjacent to source files or in `/tests/` directory
- Name test files: `*.test.*` or `*.spec.*`
- Write tests for new features and bug fixes
- Run tests before committing

---

## Common Tasks

### Adding New Files

1. Check existing structure first
2. Place files in appropriate directory
3. Follow naming conventions
4. Update documentation if needed

### Making Changes

1. Read existing code before modifying
2. Understand context and dependencies
3. Make minimal, focused changes
4. Test changes before committing

### Documentation Updates

1. Keep README.md up to date
2. Update this CLAUDE.md when workflows change
3. Add inline documentation for complex logic
4. Create additional docs in `/docs/` for detailed guides

---

## AI Assistant Guidelines

### Before Making Changes

1. **Read First**
   - NEVER propose changes to code you haven't read
   - Use `Read` tool to examine files before editing
   - Understand existing patterns and conventions

2. **Plan Complex Tasks**
   - Use `TodoWrite` tool for multi-step tasks
   - Break down large changes into manageable steps
   - Track progress and mark tasks complete

3. **Explore Thoughtfully**
   - Use `Task` tool with `subagent_type=Explore` for codebase exploration
   - Don't make assumptions about file locations
   - Search methodically using appropriate tools

### During Development

1. **Keep It Simple**
   - Avoid over-engineering solutions
   - Only make changes that are directly requested
   - Don't add unnecessary features or refactoring
   - No premature abstractions

2. **Security First**
   - Check for security vulnerabilities
   - Validate user input at boundaries
   - Never commit sensitive information
   - Fix security issues immediately

3. **Follow Patterns**
   - Match existing code style and structure
   - Use established conventions
   - Don't introduce new patterns without good reason

### Git and Commits

1. **Commit Workflow**
   - Only commit when explicitly requested
   - Run `git status` and `git diff` before committing
   - Write clear, descriptive commit messages
   - Stage only relevant files

2. **Branch Discipline**
   - ALWAYS work on the designated `claude/` branch
   - NEVER push to main or other branches
   - Create new branches if needed for different features

3. **Push Carefully**
   - Use `git push -u origin <branch-name>` for first push
   - Ensure branch name starts with `claude/`
   - Retry on network failures (up to 4 times)

### Tool Usage

1. **Prefer Specialized Tools**
   - Use `Read` instead of `cat`
   - Use `Edit` instead of `sed`
   - Use `Write` for new files instead of `echo >`
   - Use `Grep` instead of `grep` command

2. **Parallel Operations**
   - Run independent operations in parallel
   - Use single message with multiple tool calls
   - Wait for dependencies before proceeding

3. **Task Management**
   - Use `TodoWrite` for complex tasks
   - Update status in real-time
   - Mark tasks complete immediately
   - Keep one task `in_progress` at a time

### Communication

1. **Be Concise**
   - This is a CLI environment
   - Keep responses short and focused
   - Use markdown for formatting
   - No emojis unless requested

2. **Be Direct**
   - Provide objective, technical information
   - Focus on facts and problem-solving
   - Don't over-validate or praise
   - Correct mistakes honestly

3. **Reference Code Clearly**
   - Use `file_path:line_number` format
   - Example: `src/main.js:42`
   - Makes navigation easier for users

### Error Handling

1. **When Things Fail**
   - Read error messages carefully
   - Check file permissions and paths
   - Verify branch and git state
   - Ask for clarification if needed

2. **Pre-commit Hooks**
   - If commit fails due to hooks, retry once
   - Only amend if you authored the commit
   - Check authorship before amending
   - Create new commit if not your work

### Best Practices

1. **Research Before Acting**
   - Understand the full context
   - Check existing solutions
   - Read relevant files
   - Don't guess or assume

2. **Minimal Changes**
   - Change only what's needed
   - Don't "improve" unrelated code
   - No extra error handling for impossible cases
   - Trust internal code and frameworks

3. **Documentation**
   - Update docs when making significant changes
   - Keep CLAUDE.md current
   - Don't create docs unless requested
   - Focus on helpful, not exhaustive

---

## Repository Metadata

### Git Configuration

- **Current Branch**: `claude/claude-md-mitsxhzmcele80dv-01CmW2a19WEtuhdXBSkEJJLN`
- **Repository State**: Clean (as of last update)
- **Last Commit**: `9d249bb - Initial commit`

### Environment

- **Platform**: Linux
- **OS Version**: Linux 4.4.0
- **Git**: Available and configured

### Important Files

- `README.md` - Main project documentation
- `CLAUDE.md` - This file, AI assistant guide

---

## Notes for Future Development

As this repository grows, update this document to reflect:

1. **Technology Choices**
   - Programming languages added
   - Frameworks and libraries used
   - Build tools and package managers
   - Testing frameworks

2. **Architecture Decisions**
   - Project structure rationale
   - Design patterns used
   - API conventions
   - Database schemas

3. **Development Setup**
   - Installation instructions
   - Environment requirements
   - Configuration steps
   - Development server setup

4. **Deployment**
   - Build process
   - Deployment targets
   - CI/CD pipelines
   - Release procedures

5. **Team Conventions**
   - Code review process
   - PR requirements
   - Style guides
   - Testing requirements

---

## Quick Reference

### Essential Commands

```bash
# Check status
git status

# View changes
git diff

# Stage files
git add <file>

# Commit changes
git commit -m "type: description"

# Push to remote
git push -u origin <branch-name>

# View history
git log --oneline

# Check current branch
git branch --show-current
```

### Common AI Tasks

1. **Explore codebase**: Use `Task` tool with `subagent_type=Explore`
2. **Read files**: Use `Read` tool with absolute paths
3. **Edit files**: Use `Edit` tool after reading
4. **Search code**: Use `Grep` tool with patterns
5. **Find files**: Use `Glob` tool with patterns
6. **Plan work**: Use `TodoWrite` tool for tracking

---

**Remember**: This is a living document. Update it as the repository evolves and new patterns emerge.
