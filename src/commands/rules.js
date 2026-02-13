/**
 * Rules command - List SonarQube rules
 */
import SonarQubeAPI from '../api.js';
import { formatRulesTable, formatJSON } from '../utils/formatter.js';

export async function rulesCommand(options) {
  const api = new SonarQubeAPI();

  try {
    const result = await api.getRules({
      language: options.language,
      type: options.type,
      severity: options.severity,
      status: options.status,
      q: options.query,
      pageSize: options.all ? 10000 : 500
    });

    if (options.format === 'json') {
      console.log(formatJSON(result.rules));
    } else {
      console.log(formatRulesTable(result.rules));
      console.log(`\nTotal: ${result.total} rules`);
      if (result.rules.length < result.total) {
        console.log(`(Showing ${result.rules.length} of ${result.total})`);
      }
    }
  } catch (error) {
    console.error('Error fetching rules:', error.message);
    process.exit(1);
  }
}

/**
 * Get single rule details
 */
export async function ruleCommand(ruleKey, options) {
  if (!ruleKey) {
    console.error('Error: Rule key is required');
    process.exit(1);
  }

  const api = new SonarQubeAPI();

  try {
    const rule = await api.getRule(ruleKey);

    if (options.format === 'json') {
      console.log(formatJSON(rule));
    } else {
      console.log(`\n=== ${rule.name} ===\n`);
      console.log(`Key: ${rule.key}`);
      console.log(`Type: ${rule.type}`);
      console.log(`Severity: ${rule.severity}`);
      console.log(`Language: ${rule.lang || rule.language}`);
      console.log(`Status: ${rule.status}`);
      
      if (rule.sysTags && rule.sysTags.length > 0) {
        console.log(`Tags: ${rule.sysTags.join(', ')}`);
      }
      
      if (rule.htmlDesc) {
        console.log('\n--- Description ---');
        console.log(rule.htmlDesc.replace(/<[^>]+>/g, ''));
      }
    }
  } catch (error) {
    console.error('Error fetching rule:', error.message);
    process.exit(1);
  }
}

export default rulesCommand;
