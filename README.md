# SonarQube CLI

A powerful command-line tool to interact with SonarQube API. Manage projects, view issues, explore rules, and export documentation to markdown.

## Features

- 🔍 **List Projects** - View all projects with statistics
- 📋 **Project Issues** - Get issues by project with filtering
- 📐 **Rules Management** - List and explore quality rules
- 📁 **Categories** - Browse issues by category/type
- 📄 **Markdown Export** - Export rules and docs to local .md files
- 🔐 **Secure** - Token-based authentication

## Installation

```bash
cd sonarqube-cli
npm install
npm link  # Optional: makes 'sonarqube-cli' available globally
```

## Configuration

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` with your SonarQube details:
```env
SONARQUBE_URL=https://your-sonarqube.com
SONARQUBE_TOKEN=squ_xxxxxxxx
```

3. Get your token from: SonarQube → My Account → Security → Generate Tokens

## Usage

### List all projects
```bash
node src/index.js projects
node src/index.js projects --format json
```

### Get project issues
```bash
node src/index.js issues <project-key>
node src/index.js issues my-project --status OPEN
node src/index.js issues my-project --severity CRITICAL
node src/index.js issues my-project --type BUG
```

### List rules
```bash
node src/index.js rules
node src/index.js rules --language java
node src/index.js rules --type BUG
```

### Get issues by category
```bash
node src/index.js categories <project-key>
node src/index.js categories my-project --detailed
```

### Export rules to markdown
```bash
node src/index.js export-rules
node src/index.js export-rules --language java --output ./docs/rules
node src/index.js export-rules --all  # Export all rules
```

### Export project analysis to markdown
```bash
node src/index.js export-project <project-key>
node src/index.js export-project my-project --output ./reports
```

### Connection test
```bash
node src/index.js test
```

## Options

| Flag | Description |
|------|-------------|
| `--format <type>` | Output format: `table` (default) or `json` |
| `--output <dir>` | Output directory for markdown exports |
| `--status <status>` | Filter by issue status: `OPEN`, `CONFIRMED`, `REOPENED`, `RESOLVED`, `CLOSED` |
| `--severity <level>` | Filter by severity: `BLOCKER`, `CRITICAL`, `MAJOR`, `MINOR`, `INFO` |
| `--type <type>` | Filter by type: `BUG`, `VULNERABILITY`, `CODE_SMELL` |
| `--language <lang>` | Filter by language: `java`, `js`, `python`, etc. |
| `--all` | Include all items (no pagination limit) |
| `--detailed` | Show detailed information |

## API Endpoints Used

- `/api/projects/search` - List projects
- `/api/issues/search` - Search issues
- `/api/rules/search` - List rules
- `/api/rules/show` - Get rule details
- `/api/rules/categories` - List categories

## Directory Structure

```
sonarqube-cli/
├── src/
│   ├── index.js        # CLI entry point
│   ├── api.js          # SonarQube API client
│   ├── commands/       # Command handlers
│   │   ├── projects.js
│   │   ├── issues.js
│   │   ├── rules.js
│   │   ├── categories.js
│   │   └── export.js
│   └── utils/          # Utility functions
│       ├── formatter.js
│       └── markdown.js
├── .env                # Configuration (not in git)
├── .env.example        # Example configuration
├── package.json
└── README.md
```

## Examples

### Quick project overview
```bash
node src/index.js projects --format json | jq '.[] | {key, name, analysisDate}'
```

### Count open bugs
```bash
node src/index.js issues my-project --status OPEN --type BUG --format json | jq 'length'
```

### Export all Java rules to markdown
```bash
node src/index.js export-rules --language java --output ./docs/java-rules
```

## Troubleshooting

**Connection refused?**
- Check `SONARQUBE_URL` in `.env`
- Verify SonarQube is running

**401 Unauthorized?**
- Check `SONARQUBE_TOKEN` in `.env`
- Ensure token has proper permissions

**No projects found?**
- Verify your token has access to projects
- Check project visibility settings

## SonarQube Agent Integration

This CLI works with the **OpenClaw SonarQube Agent** skill for AI-powered assistance:

```bash
# Install the agent skill
cd ~/.openclaw/workspace/skills
git clone https://github.com/admcilgin/openclaw-skills.git temp
mv temp/skills/sonarqube-agent .
rm -rf temp
```

Then use natural language in OpenClaw:
```
"Setup SonarQube with URL https://your-sonarqube.com and token squ_xxx"
"Add project my-project"
"Get issues for my-project"
"How do I fix this SQL injection?"
```

See [AGENT_INTEGRATION.md](./AGENT_INTEGRATION.md) for full details.

## License

MIT License - Adem Cilgin
