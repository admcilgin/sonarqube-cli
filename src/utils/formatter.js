/**
 * Format data for CLI output
 */

/**
 * Format projects table
 */
export function formatProjectsTable(projects) {
  if (!projects || projects.length === 0) {
    return 'No projects found.';
  }

  const header = 'Key'.padEnd(40) + 'Name'.padEnd(40) + 'Last Analysis'.padEnd(22) + 'Visibility';
  const separator = '-'.repeat(120);

  const rows = projects.map(p => {
    const key = (p.key || '').substring(0, 38).padEnd(40);
    const name = (p.name || '').substring(0, 38).padEnd(40);
    const analysis = formatDate(p.lastAnalysisDate).padEnd(22);
    const visibility = p.visibility || 'unknown';
    return `${key}${name}${analysis}${visibility}`;
  });

  return [header, separator, ...rows].join('\n');
}

/**
 * Format issues table
 */
export function formatIssuesTable(issues) {
  if (!issues || issues.length === 0) {
    return 'No issues found.';
  }

  const header = 'Type'.padEnd(16) + 'Severity'.padEnd(12) + 'Status'.padEnd(12) + 'Key'.padEnd(20) + 'Message';
  const separator = '-'.repeat(140);

  const rows = issues.map(i => {
    const type = (i.type || '').padEnd(16);
    const severity = formatSeverity(i.severity).padEnd(12);
    const status = (i.status || '').padEnd(12);
    const key = (i.key || '').substring(0, 18).padEnd(20);
    const message = truncate(i.message || '', 70);
    return `${type}${severity}${status}${key}${message}`;
  });

  return [header, separator, ...rows].join('\n');
}

/**
 * Format rules table
 */
export function formatRulesTable(rules) {
  if (!rules || rules.length === 0) {
    return 'No rules found.';
  }

  const header = 'Key'.padEnd(50) + 'Name'.padEnd(50) + 'Lang'.padEnd(8) + 'Type';
  const separator = '-'.repeat(130);

  const rows = rules.map(r => {
    const key = (r.key || '').substring(0, 48).padEnd(50);
    const name = truncate(r.name || '', 48).padEnd(50);
    const lang = (r.lang || r.language || '').substring(0, 6).padEnd(8);
    const type = r.type || '';
    return `${key}${name}${lang}${type}`;
  });

  return [header, separator, ...rows].join('\n');
}

/**
 * Format categories output
 */
export function formatCategories(facets) {
  if (!facets || facets.length === 0) {
    return 'No categories found.';
  }

  return facets.map(facet => {
    const header = `\n=== ${facet.property || facet.name} ===`;
    const items = (facet.values || []).map(v => {
      const count = v.count.toString().padStart(8);
      return `  ${count}  ${v.val}`;
    }).join('\n');
    return header + '\n' + items;
  }).join('\n');
}

/**
 * Format severity with color indicator
 */
function formatSeverity(severity) {
  const indicators = {
    'BLOCKER': '🔴 BLOCKER',
    'CRITICAL': '🟠 CRITICAL',
    'MAJOR': '🟡 MAJOR',
    'MINOR': '🔵 MINOR',
    'INFO': '⚪ INFO'
  };
  return indicators[severity] || severity || '';
}

/**
 * Format date
 */
function formatDate(dateStr) {
  if (!dateStr) return 'Never';
  try {
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0];
  } catch {
    return dateStr.substring(0, 10);
  }
}

/**
 * Truncate string
 */
function truncate(str, maxLength) {
  if (!str) return '';
  return str.length > maxLength ? str.substring(0, maxLength - 3) + '...' : str;
}

/**
 * JSON pretty print
 */
export function formatJSON(data) {
  return JSON.stringify(data, null, 2);
}

/**
 * Summary statistics
 */
export function formatSummary(issues) {
  if (!issues || issues.length === 0) {
    return 'No issues to summarize.';
  }

  const byType = {};
  const bySeverity = {};
  const byStatus = {};

  issues.forEach(i => {
    byType[i.type] = (byType[i.type] || 0) + 1;
    bySeverity[i.severity] = (bySeverity[i.severity] || 0) + 1;
    byStatus[i.status] = (byStatus[i.status] || 0) + 1;
  });

  return `
Total Issues: ${issues.length}

By Type:
${Object.entries(byType).map(([k, v]) => `  ${k}: ${v}`).join('\n')}

By Severity:
${Object.entries(bySeverity).map(([k, v]) => `  ${k}: ${v}`).join('\n')}

By Status:
${Object.entries(byStatus).map(([k, v]) => `  ${k}: ${v}`).join('\n')}
`;
}
