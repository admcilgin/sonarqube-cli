import fs from 'fs';
import path from 'path';

/**
 * Generate markdown documentation
 */

/**
 * Ensure directory exists
 */
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Generate rule markdown file
 */
export function generateRuleMarkdown(rule) {
  const frontMatter = `---
id: ${rule.key}
title: ${escapeYaml(rule.name)}
type: ${rule.type || 'unknown'}
severity: ${rule.severity || 'unknown'}
language: ${rule.lang || rule.language || 'unknown'}
status: ${rule.status || 'unknown'}
tags: ${(rule.sysTags || []).join(', ')}
---

`;

  let content = frontMatter;
  content += `# ${escapeMarkdown(rule.name)}\n\n`;
  
  // Metadata
  content += `| Property | Value |\n`;
  content += `|----------|-------|\n`;
  content += `| Key | \`${rule.key}\` |\n`;
  content += `| Type | ${rule.type || 'N/A'} |\n`;
  content += `| Severity | ${formatSeverity(rule.severity)} |\n`;
  content += `| Language | ${rule.lang || rule.language || 'N/A'} |\n`;
  content += `| Status | ${rule.status || 'N/A'} |\n`;
  
  if (rule.sysTags && rule.sysTags.length > 0) {
    content += `| Tags | ${rule.sysTags.map(t => `\`${t}\``).join(', ')} |\n`;
  }
  
  content += `\n`;

  // Description
  if (rule.htmlDesc) {
    content += `## Description\n\n`;
    content += cleanHtml(rule.htmlDesc) + '\n\n';
  } else if (rule.mdDesc) {
    content += `## Description\n\n`;
    content += rule.mdDesc + '\n\n';
  }

  // Non-compliant example
  if (rule.nonCompliantExample) {
    content += `## Non-Compliant Code Example\n\n`;
    content += '```' + (rule.lang || '') + '\n';
    content += rule.nonCompliantExample;
    content += '\n```\n\n';
  }

  // Compliant example
  if (rule.compliantExample) {
    content += `## Compliant Solution\n\n`;
    content += '```' + (rule.lang || '') + '\n';
    content += rule.compliantExample;
    content += '\n```\n\n';
  }

  // Remediation
  if (rule.defaultRemediationFunction || rule.remediationFunction) {
    content += `## Remediation\n\n`;
    const fn = rule.defaultRemediationFunction || rule.remediationFunction;
    content += `- Function: \`${fn}\`\n`;
    if (rule.defaultRemediationGapMultiplier) {
      content += `- Gap Multiplier: \`${rule.defaultRemediationGapMultiplier}\`\n`;
    }
    if (rule.gapDescription) {
      content += `- Gap Description: ${rule.gapDescription}\n`;
    }
    content += '\n';
  }

  // References
  if (rule.references && rule.references.length > 0) {
    content += `## References\n\n`;
    rule.references.forEach(ref => {
      content += `- [${ref.description || ref}](${ref.url || ref})\n`;
    });
    content += '\n';
  }

  return content;
}

/**
 * Generate project analysis markdown
 */
export function generateProjectMarkdown(project, issues, measures = []) {
  let content = `# ${project.name}\n\n`;
  
  content += `## Project Info\n\n`;
  content += `| Property | Value |\n`;
  content += `|----------|-------|\n`;
  content += `| Key | \`${project.key}\` |\n`;
  content += `| Visibility | ${project.visibility || 'N/A'} |\n`;
  content += `| Last Analysis | ${formatDate(project.lastAnalysisDate)} |\n`;
  content += `\n`;

  // Measures
  if (measures.length > 0) {
    content += `## Metrics\n\n`;
    content += `| Metric | Value |\n`;
    content += `|--------|-------|\n`;
    measures.forEach(m => {
      content += `| ${m.metricName || m.metric} | ${m.value || 'N/A'} |\n`;
    });
    content += `\n`;
  }

  // Issues summary
  if (issues && issues.length > 0) {
    content += `## Issues Summary\n\n`;
    content += `Total: **${issues.length}** issues\n\n`;

    // By type
    const byType = groupBy(issues, 'type');
    content += `### By Type\n\n`;
    Object.entries(byType).forEach(([type, items]) => {
      content += `- **${type}**: ${items.length}\n`;
    });
    content += `\n`;

    // By severity
    const bySeverity = groupBy(issues, 'severity');
    content += `### By Severity\n\n`;
    Object.entries(bySeverity).forEach(([sev, items]) => {
      content += `- **${sev}**: ${items.length}\n`;
    });
    content += `\n`;

    // Top issues
    content += `## Top Issues\n\n`;
    const topIssues = issues.slice(0, 20);
    topIssues.forEach(issue => {
      content += `### ${issue.message}\n\n`;
      content += `- **Type**: ${issue.type}\n`;
      content += `- **Severity**: ${issue.severity}\n`;
      content += `- **Status**: ${issue.status}\n`;
      content += `- **Rule**: \`${issue.rule}\`\n`;
      if (issue.component) {
        content += `- **Component**: \`${issue.component}\`\n`;
      }
      if (issue.line) {
        content += `- **Line**: ${issue.line}\n`;
      }
      content += `\n`;
    });
  }

  return content;
}

/**
 * Generate rules index markdown
 */
export function generateRulesIndex(rules, language = null) {
  const title = language 
    ? `${language.toUpperCase()} Rules Index`
    : 'SonarQube Rules Index';

  let content = `# ${title}\n\n`;
  content += `Total Rules: **${rules.length}**\n\n`;
  content += `---\n\n`;

  // Group by type
  const byType = groupBy(rules, 'type');
  
  Object.entries(byType).forEach(([type, typeRules]) => {
    content += `## ${type || 'Unknown'}\n\n`;
    
    // Group by severity within type
    const bySeverity = groupBy(typeRules, 'severity');
    
    Object.entries(bySeverity).forEach(([severity, sevRules]) => {
      content += `### ${severity || 'Unknown'}\n\n`;
      
      sevRules.forEach(rule => {
        const filename = getRuleFilename(rule);
        content += `- [${escapeMarkdown(rule.name)}](${filename}) - \`${rule.key}\`\n`;
      });
      
      content += `\n`;
    });
  });

  return content;
}

/**
 * Save markdown file
 */
export function saveMarkdown(filepath, content) {
  ensureDir(path.dirname(filepath));
  fs.writeFileSync(filepath, content, 'utf8');
  return filepath;
}

/**
 * Get safe filename for rule
 */
export function getRuleFilename(rule) {
  const safeKey = rule.key.replace(/:/g, '-').replace(/[^a-zA-Z0-9\-_.]/g, '_');
  return `${safeKey}.md`;
}

// Helper functions

function groupBy(arr, key) {
  return arr.reduce((acc, item) => {
    const k = item[key] || 'Unknown';
    if (!acc[k]) acc[k] = [];
    acc[k].push(item);
    return acc;
  }, {});
}

function escapeMarkdown(str) {
  if (!str) return '';
  return str.replace(/([#*_`\[\]])/g, '\\$1');
}

function escapeYaml(str) {
  if (!str) return '';
  return str.replace(/["']/g, "'");
}

function cleanHtml(html) {
  if (!html) return '';
  return html
    .replace(/<code>/g, '`')
    .replace(/<\/code>/g, '`')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function formatDate(dateStr) {
  if (!dateStr) return 'Never';
  try {
    return new Date(dateStr).toISOString().split('T')[0];
  } catch {
    return dateStr;
  }
}

function formatSeverity(sev) {
  const map = {
    'BLOCKER': '🔴 BLOCKER',
    'CRITICAL': '🟠 CRITICAL',
    'MAJOR': '🟡 MAJOR',
    'MINOR': '🔵 MINOR',
    'INFO': '⚪ INFO'
  };
  return map[sev] || sev || 'N/A';
}
