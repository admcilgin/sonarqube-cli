# SonarQube API Reference

Quick reference for SonarQube Web API endpoints used by this skill.

## Authentication

All requests use Bearer token authentication:
```
Authorization: Bearer <token>
```

Generate token at: SonarQube → My Account → Security → Generate Tokens

## Endpoints

### System Status
```
GET /api/system/status
```
Returns version and status.

### Projects
```
GET /api/projects/search
  ?ps=500          // page size
  &p=1             // page number
  &search=query    // optional search
```

### Issues Search
```
GET /api/issues/search
  ?componentKeys=project-key
  &ps=500                    // page size
  &p=1                       // page number
  &statuses=OPEN,REOPENED    // filter by status
  &severities=BLOCKER,CRITICAL  // filter by severity
  &types=BUG,VULNERABILITY   // filter by type
  &languages=java,js         // filter by language
  &tags=security             // filter by tags
  &facets=types,severities   // get aggregations
```

**Response Fields:**
- `issues[]` - List of issues
- `rules[]` - Related rules
- `facets[]` - Aggregations
- `total` - Total count
- `paging` - Pagination info

### Issue Detail
```
GET /api/issues/search
  ?issues=ISSUE-KEY
  &additionalFields=rules
```

### Rules Search
```
GET /api/rules/search
  ?ps=500
  &languages=java
  &types=BUG
  &severities=CRITICAL
```

### Rule Detail
```
GET /api/rules/show
  ?key=javascript:S1234
```

**Response Fields:**
- `key` - Rule ID
- `name` - Rule name
- `type` - BUG, VULNERABILITY, CODE_SMELL
- `severity` - BLOCKER, CRITICAL, MAJOR, MINOR, INFO
- `htmlDesc` - HTML description
- `params` - Rule parameters

### Measures/ Metrics
```
GET /api/measures/component
  ?component=project-key
  &metricKeys=bugs,vulnerabilities,code_smells
```

### Quality Profiles
```
GET /api/qualityprofiles/search
  ?language=java
```

### Quality Gates
```
GET /api/qualitygates/list
```

## Common Metric Keys

| Metric | Key |
|--------|-----|
| Bugs | `bugs` |
| Vulnerabilities | `vulnerabilities` |
| Code Smells | `code_smells` |
| Security Hotspots | `security_hotspots` |
| Coverage | `coverage` |
| Duplicated Lines | `duplicated_lines_density` |
| Complexity | `complexity` |
| Cognitive Complexity | `cognitive_complexity` |
| Lines of Code | `ncloc` |
| Technical Debt | `sqale_index` |
| Quality Rating | `sqale_rating` |
| Reliability Rating | `reliability_rating` |
| Security Rating | `security_rating` |

## Issue Fields

| Field | Description |
|-------|-------------|
| `key` | Unique issue ID |
| `rule` | Rule key |
| `severity` | BLOCKER, CRITICAL, MAJOR, MINOR, INFO |
| `type` | BUG, VULNERABILITY, CODE_SMELL |
| `status` | OPEN, CONFIRMED, REOPENED, RESOLVED, CLOSED |
| `message` | Issue message |
| `component` | File/component path |
| `line` | Line number |
| `textRange` | Start/end positions |
| `creationDate` | When created |
| `updateDate` | Last update |
| `debt` | Remediation time |
| `effort` | Effort to fix |

## Rate Limits

SonarQube doesn't enforce strict rate limits, but:
- Use pagination for large datasets
- Cache results when possible
- Don't poll more than once per minute

## Error Codes

| Code | Meaning |
|------|---------|
| 400 | Bad Request - check parameters |
| 401 | Unauthorized - check token |
| 403 | Forbidden - insufficient permissions |
| 404 | Not Found - resource doesn't exist |
| 500 | Server Error - check SonarQube logs |

## API Versions

Current stable API version: `2025-09-03`

Add header for version-specific behavior:
```
Notion-Version: 2025-09-03
```

---

For full API docs, see: https://docs.sonarqube.org/latest/extend/web-api/
