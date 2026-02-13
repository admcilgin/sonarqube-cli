/**
 * Projects command - List all SonarQube projects
 */
import SonarQubeAPI from '../api.js';
import { formatProjectsTable, formatJSON, formatSummary } from '../utils/formatter.js';

export async function projectsCommand(options) {
  const api = new SonarQubeAPI();

  try {
    const result = await api.getProjects({
      pageSize: options.all ? 10000 : 500,
      search: options.search
    });

    if (options.format === 'json') {
      console.log(formatJSON(result.projects));
    } else {
      console.log(formatProjectsTable(result.projects));
      console.log(`\nTotal: ${result.projects.length} projects`);
      if (result.paging.total > result.projects.length) {
        console.log(`(Showing ${result.projects.length} of ${result.paging.total})`);
      }
    }
  } catch (error) {
    console.error('Error fetching projects:', error.message);
    process.exit(1);
  }
}

export default projectsCommand;
