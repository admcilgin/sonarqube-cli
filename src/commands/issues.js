/**
 * Issues command - Get issues for a project
 */
import SonarQubeAPI from '../api.js';
import { formatIssuesTable, formatJSON, formatSummary } from '../utils/formatter.js';

export async function issuesCommand(projectKey, options) {
  if (!projectKey) {
    console.error('Error: Project key is required');
    console.error('Usage: sonarqube-cli issues <project-key>');
    process.exit(1);
  }

  const api = new SonarQubeAPI();

  try {
    const result = await api.getIssues(projectKey, {
      status: options.status,
      severity: options.severity,
      type: options.type,
      pageSize: options.all ? 10000 : 500
    });

    if (options.format === 'json') {
      console.log(formatJSON(result.issues));
    } else if (options.summary) {
      console.log(formatSummary(result.issues));
    } else {
      console.log(formatIssuesTable(result.issues));
      console.log(`\nTotal: ${result.total} issues`);
      if (result.issues.length < result.total) {
        console.log(`(Showing ${result.issues.length} of ${result.total})`);
      }
    }
  } catch (error) {
    console.error('Error fetching issues:', error.message);
    process.exit(1);
  }
}

export default issuesCommand;
