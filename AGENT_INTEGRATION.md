# SonarQube Agent Integration

This CLI tool works great with the **OpenClaw SonarQube Agent** skill for AI-powered code quality assistance.

## What is the SonarQube Agent?

An OpenClaw skill that lets you interact with SonarQube using natural language:
- Add and manage projects
- Fetch issues with smart filtering
- Get AI-powered fix suggestions
- Export reports
- Track code quality over time

## Installation

### Option 1: Clone Skills Repository
```bash
cd ~/.openclaw/workspace/skills
git clone https://github.com/admcilgin/openclaw-skills.git temp
mv temp/skills/sonarqube-agent .
rm -rf temp
```

### Option 2: Manual Install
```bash
mkdir -p ~/.openclaw/workspace/skills/sonarqube-agent
# Copy SKILL.md and scripts/ from this repo's agent-skill/ folder
```

## Setup

In your OpenClaw chat:
```
"Setup SonarQube with URL https://your-sonarqube.com and token squ_your_token"
```

## Usage Examples

### Add Project
```
"Add SonarQube project my-project-key"
```

### Fetch Issues
```
"Get issues for my-project"
"Show critical bugs"
"Fetch all vulnerabilities in my-project"
```

### Get Fix Suggestions
```
"Explain rule javascript:S1234"
"How do I fix this SQL injection issue?"
"Get fix suggestions for my-project bugs"
```

### Export Reports
```
"Export my-project report"
```

## Using CLI + Agent Together

The CLI is great for scripting and automation, while the Agent provides conversational AI assistance:

| Task | CLI | Agent |
|------|-----|-------|
| List projects | `node src/index.js projects` | "List my SonarQube projects" |
| Get issues | `node src/index.js issues PROJECT --status OPEN` | "Show open issues in my-project" |
| Export rules | `node src/index.js export-rules --lang java` | "Export Java rules to markdown" |
| Fix suggestions | ❌ | ✅ "How do I fix this?" |
| Natural queries | ❌ | ✅ "What are my most critical issues?" |

## Agent Skill Files

The skill includes:
- `SKILL.md` - Agent instructions and commands
- `scripts/sonarqube-api.js` - API client for OpenClaw
- `references/fix-patterns.md` - Common code fixes
- `references/api-reference.md` - SonarQube API docs
- `references/troubleshooting.md` - Common issues

## Resources

- **Skills Repository:** https://github.com/admcilgin/openclaw-skills
- **OpenClaw Docs:** https://docs.openclaw.ai
- **SonarQube Rules:** https://rules.sonarsource.com/
