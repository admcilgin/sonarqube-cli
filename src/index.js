#!/usr/bin/env node
/**
 * SonarQube CLI - Command line tool for SonarQube API
 * 
 * Manage projects, issues, rules, and export documentation to markdown.
 */

import { program } from 'commander';
import chalk from 'chalk';

// Import commands
import projectsCommand from './commands/projects.js';
import { issuesCommand } from './commands/issues.js';
import { rulesCommand, ruleCommand } from './commands/rules.js';
import { categoriesCommand } from './commands/categories.js';
import { exportRulesCommand, exportProjectCommand } from './commands/export.js';
import { testCommand } from './commands/test.js';

const VERSION = '1.0.0';

program
  .name('sonarqube-cli')
  .description('CLI tool for SonarQube API - manage projects, issues, rules, and export to markdown')
  .version(VERSION)
  .option('--format <type>', 'Output format: table (default) or json', 'table')
  .option('--output <dir>', 'Output directory for exports')
  .option('--all', 'Include all items (no pagination limit)', false);

// Test connection
program
  .command('test')
  .description('Test connection to SonarQube')
  .action(testCommand);

// Projects
program
  .command('projects')
  .description('List all projects')
  .option('--search <query>', 'Search projects by name/key')
  .action(async (options) => {
    await projectsCommand({ 
      ...program.opts(), 
      ...options 
    });
  });

// Issues
program
  .command('issues <project-key>')
  .description('Get issues for a project')
  .option('--status <status>', 'Filter by status: OPEN, CONFIRMED, REOPENED, RESOLVED, CLOSED')
  .option('--severity <level>', 'Filter by severity: BLOCKER, CRITICAL, MAJOR, MINOR, INFO')
  .option('--type <type>', 'Filter by type: BUG, VULNERABILITY, CODE_SMELL')
  .option('--summary', 'Show summary instead of list')
  .action(async (projectKey, options) => {
    await issuesCommand(projectKey, { 
      ...program.opts(), 
      ...options 
    });
  });

// Rules
program
  .command('rules')
  .description('List rules')
  .option('--language <lang>', 'Filter by language: java, js, python, etc.')
  .option('--type <type>', 'Filter by type: BUG, VULNERABILITY, CODE_SMELL')
  .option('--severity <level>', 'Filter by severity')
  .option('--status <status>', 'Filter by status')
  .option('--query <q>', 'Search rules by name/description')
  .action(async (options) => {
    await rulesCommand({ 
      ...program.opts(), 
      ...options 
    });
  });

// Single rule
program
  .command('rule <rule-key>')
  .description('Get details of a specific rule')
  .action(async (ruleKey, options) => {
    await ruleCommand(ruleKey, { 
      ...program.opts(), 
      ...options 
    });
  });

// Categories
program
  .command('categories <project-key>')
  .description('Get issues grouped by category')
  .option('--detailed', 'Show sample issues for each category', false)
  .action(async (projectKey, options) => {
    await categoriesCommand(projectKey, { 
      ...program.opts(), 
      ...options 
    });
  });

// Export rules
program
  .command('export-rules')
  .description('Export rules to markdown files')
  .option('--language <lang>', 'Filter by language')
  .option('--type <type>', 'Filter by type')
  .action(async (options) => {
    await exportRulesCommand({ 
      ...program.opts(), 
      ...options 
    });
  });

// Export project
program
  .command('export-project <project-key>')
  .description('Export project analysis to markdown')
  .action(async (projectKey, options) => {
    await exportProjectCommand(projectKey, { 
      ...program.opts(), 
      ...options 
    });
  });

// Help examples
program.addHelpText('after', `
Examples:
  $ sonarqube-cli test
  $ sonarqube-cli projects
  $ sonarqube-cli issues my-project --status OPEN --type BUG
  $ sonarqube-cli rules --language java --type BUG
  $ sonarqube-cli categories my-project --detailed
  $ sonarqube-cli export-rules --language java --output ./docs/rules
  $ sonarqube-cli export-project my-project --output ./reports

Configuration:
  Create a .env file with:
    SONARQUBE_URL=https://your-sonarqube.com
    SONARQUBE_TOKEN=squ_your_token_here
`);

// Parse and run
program.parse();
