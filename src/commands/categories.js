/**
 * Categories command - Get issues by category
 */
import SonarQubeAPI from '../api.js';
import { formatCategories, formatJSON } from '../utils/formatter.js';

export async function categoriesCommand(projectKey, options) {
  if (!projectKey) {
    console.error('Error: Project key is required');
    console.error('Usage: sonarqube-cli categories <project-key>');
    process.exit(1);
  }

  const api = new SonarQubeAPI();

  try {
    // Get categories/facets
    const catResult = await api.getIssueCategories(projectKey);

    if (options.format === 'json') {
      console.log(formatJSON(catResult.categories));
    } else {
      console.log(`\n=== Issue Categories for ${projectKey} ===`);
      console.log(`Total Issues: ${catResult.total}\n`);
      console.log(formatCategories(catResult.categories));
    }

    // If detailed, get issues per category
    if (options.detailed) {
      console.log('\n\n=== Detailed Breakdown ===\n');
      
      const typeFacet = catResult.categories.find(f => f.property === 'types' || f.name === 'types');
      
      if (typeFacet && typeFacet.values) {
        for (const typeValue of typeFacet.values.slice(0, 5)) {
          const issuesResult = await api.getIssues(projectKey, {
            type: typeValue.val,
            pageSize: 10
          });
          
          console.log(`\n--- ${typeValue.val} (${typeValue.count} total, showing first 10) ---`);
          issuesResult.issues.forEach(issue => {
            console.log(`  [${issue.severity}] ${issue.message.substring(0, 80)}`);
          });
        }
      }
    }
  } catch (error) {
    console.error('Error fetching categories:', error.message);
    process.exit(1);
  }
}

export default categoriesCommand;
