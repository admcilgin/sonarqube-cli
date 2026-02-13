/**
 * Export command - Export rules and project data to markdown
 */
import SonarQubeAPI from '../api.js';
import { 
  generateRuleMarkdown, 
  generateProjectMarkdown, 
  generateRulesIndex,
  saveMarkdown,
  getRuleFilename 
} from '../utils/markdown.js';
import path from 'path';

export async function exportRulesCommand(options) {
  const api = new SonarQubeAPI();
  const outputDir = options.output || './sonarqube-rules';

  console.log(`Exporting rules to ${outputDir}...`);

  try {
    // Fetch rules
    const result = await api.getRules({
      language: options.language,
      type: options.type,
      pageSize: options.all ? 10000 : 500
    });

    const rules = result.rules;
    console.log(`Found ${rules.length} rules to export`);

    if (rules.length === 0) {
      console.log('No rules to export.');
      return;
    }

    // Group rules by language
    const byLanguage = {};
    rules.forEach(rule => {
      const lang = rule.lang || rule.language || 'unknown';
      if (!byLanguage[lang]) byLanguage[lang] = [];
      byLanguage[lang].push(rule);
    });

    // Export rules per language
    let totalExported = 0;

    for (const [language, langRules] of Object.entries(byLanguage)) {
      const langDir = path.join(outputDir, language);
      console.log(`\nProcessing ${language}: ${langRules.length} rules`);

      for (const rule of langRules) {
        try {
          const content = generateRuleMarkdown(rule);
          const filename = getRuleFilename(rule);
          const filepath = path.join(langDir, filename);
          saveMarkdown(filepath, content);
          totalExported++;
        } catch (error) {
          console.error(`  Error exporting rule ${rule.key}: ${error.message}`);
        }
      }

      // Generate index for language
      const indexContent = generateRulesIndex(langRules, language);
      saveMarkdown(path.join(langDir, 'README.md'), indexContent);
      console.log(`  Generated ${langRules.length} rule files + index`);
    }

    // Generate main index
    const mainIndex = generateRulesIndex(rules);
    saveMarkdown(path.join(outputDir, 'README.md'), mainIndex);

    console.log(`\n✅ Export complete!`);
    console.log(`   Total rules exported: ${totalExported}`);
    console.log(`   Output directory: ${outputDir}`);
  } catch (error) {
    console.error('Error exporting rules:', error.message);
    process.exit(1);
  }
}

export async function exportProjectCommand(projectKey, options) {
  if (!projectKey) {
    console.error('Error: Project key is required');
    console.error('Usage: sonarqube-cli export-project <project-key>');
    process.exit(1);
  }

  const api = new SonarQubeAPI();
  const outputDir = options.output || './sonarqube-reports';

  console.log(`Exporting project ${projectKey} to ${outputDir}...`);

  try {
    // Fetch project info
    const project = await api.getProject(projectKey);
    if (!project) {
      console.error(`Project not found: ${projectKey}`);
      process.exit(1);
    }

    // Fetch issues
    console.log('Fetching issues...');
    const issuesResult = await api.getIssues(projectKey, { pageSize: 10000 });

    // Fetch measures
    console.log('Fetching metrics...');
    const measures = await api.getProjectMeasures(projectKey, [
      'complexity', 'cognitive_complexity', 'coverage', 'duplicated_lines_density',
      'ncloc', 'violations', 'bugs', 'vulnerabilities', 'code_smells',
      'security_hotspots', 'sqale_index', 'sqale_rating', 'reliability_rating',
      'security_rating'
    ]).catch(() => []);

    // Generate markdown
    const content = generateProjectMarkdown(project, issuesResult.issues, measures);
    const filename = `${projectKey.replace(/[^a-zA-Z0-9_-]/g, '_')}.md`;
    const filepath = path.join(outputDir, filename);
    saveMarkdown(filepath, content);

    console.log(`\n✅ Export complete!`);
    console.log(`   Project: ${project.name}`);
    console.log(`   Issues: ${issuesResult.total}`);
    console.log(`   Output: ${filepath}`);
  } catch (error) {
    console.error('Error exporting project:', error.message);
    process.exit(1);
  }
}

export default exportRulesCommand;
