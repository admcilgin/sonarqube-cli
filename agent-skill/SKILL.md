# SonarQube Agent

Intelligent SonarQube integration that helps you manage code quality across your projects.

## Capabilities

- **Add Projects** - Register SonarQube projects for monitoring
- **Fetch Issues** - Get open issues with severity, type, and location
- **Get Rules** - Understand why issues were raised
- **Fix Suggestions** - Get AI-powered fix recommendations
- **Track Progress** - Monitor issue resolution over time
- **Export Reports** - Generate markdown reports

## Setup

First-time setup requires SonarQube connection:

```
"Setup SonarQube with URL https://your-sonarqube.com and token squ_xxxx"
```

Or manually create config file at `~/.config/sonarqube-agent/config.json`:
```json
{
  "url": "https://your-sonarqube.com",
  "token": "squ_your_token_here",
  "projects": {}
}
```

## Commands

### Add Project
```
"Add SonarQube project my-project-key"
"Add project my-project with name 'My App'"
```

### List Projects
```
"List my SonarQube projects"
"Show configured projects"
```

### Fetch Issues
```
"Get issues for my-project"
"Show open bugs in my-project"
"Get critical vulnerabilities"
"Fetch all code smells in my-project"
```

### Get Rules & Fix Help
```
"Explain rule javascript:S1234"
"How do I fix this issue?"
"Get fix suggestions for my-project bugs"
```

### Categories & Summary
```
"Show issue categories for my-project"
"Get issue summary"
"What types of issues in my-project?"
```

### Export
```
"Export my-project report"
"Generate markdown report for my-project"
```

### Remove Project
```
"Remove project my-project"
"Forget project my-project"
```

## Workflow

When user asks about code issues or SonarQube:

1. **Check Configuration** - Verify SonarQube is configured
2. **List Projects** - Show available/configured projects if needed
3. **Fetch Issues** - Get issues based on user filter
4. **Explain Issues** - Show issue details with code context
5. **Suggest Fixes** - Provide fix recommendations
6. **Generate Report** - Optionally export findings

## Issue Format

When showing issues, include:

```
🔴 BUG (CRITICAL) - my-project
────────────────────────────────
Rule: javascript:S1234
File: src/utils/helper.js:45
Message: Refactor this function to reduce complexity

Issue: Function has complexity of 25 (max allowed: 15)

Suggested Fix:
- Extract nested conditions into separate functions
- Use early returns to reduce nesting
- Consider guard clauses pattern

Code Location:
  45 | function processData(data) {
  46 |   if (data) {
  47 |     if (data.items) {
  48 |       for (const item of data.items) {
  ... |         // deeply nested logic
```

## Severity Levels

| Level | Emoji | Description |
|-------|-------|-------------|
| BLOCKER | 🔴 | Must fix immediately - security/critical bug |
| CRITICAL | 🟠 | High priority - major functionality issue |
| MAJOR | 🟡 | Important - should fix soon |
| MINOR | 🔵 | Low priority - minor improvement |
| INFO | ⚪ | Informational - code style/optimization |

## Issue Types

| Type | Emoji | Description |
|------|-------|-------------|
| BUG | 🐛 | Something wrong in code |
| VULNERABILITY | 🔓 | Security issue |
| CODE_SMELL | 💩 | Maintainability issue |
| SECURITY_HOTSPOT | ⚠️ | Security-sensitive code |

## API Client

The skill uses `scripts/sonarqube-api.js` for API calls.

## Configuration Storage

- Config file: `~/.config/sonarqube-agent/config.json`
- Contains: URL, token, registered projects
- Projects can have aliases for easy reference

## Example Session

```
User: "Get issues for my-api project"

Agent: Fetching issues for my-api...

📊 Issue Summary for my-api
────────────────────────────
Total: 47 issues

By Type:
  🐛 BUG: 12
  💩 CODE_SMELL: 31
  🔓 VULNERABILITY: 4

By Severity:
  🔴 BLOCKER: 2
  🟠 CRITICAL: 8
  🟡 MAJOR: 25
  🔵 MINOR: 12

Top Critical Issues:

1. 🔴 BLOCKER - SQL Injection
   Rule: javasecurity:S2077
   File: src/db/queries.java:89
   "Use parameterized queries instead of string concatenation"
   
   Fix: Replace:
   String query = "SELECT * FROM users WHERE id = " + userId;
   
   With:
   PreparedStatement stmt = conn.prepareStatement(
     "SELECT * FROM users WHERE id = ?"
   );
   stmt.setString(1, userId);

Want me to show more details for any issue?
```

## Tips

- Use project aliases for easier reference: `"Add project com.myapp:backend as 'backend'"`
- Filter by severity to focus on critical issues first
- Ask for specific issue types: `"Show only bugs"`
- Request fix suggestions: `"How do I fix issue ABC123?"`
- Export reports for documentation: `"Export report to ./reports"`

## Related

- Works with `sonarqube-cli` project in workspace
- Can reference exported markdown reports
- Integrates with code review workflows
