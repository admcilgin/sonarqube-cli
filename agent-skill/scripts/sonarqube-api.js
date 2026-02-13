/**
 * SonarQube API Client for OpenClaw Skill
 * 
 * Usage: node sonarqube-api.js <command> [args] [options]
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CONFIG_PATH = path.join(process.env.HOME, '.config', 'sonarqube-agent', 'config.json');

// Load or create config
function loadConfig() {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    }
  } catch (error) {
    console.error('Error loading config:', error.message);
  }
  return { url: '', token: '', projects: {} };
}

function saveConfig(config) {
  const dir = path.dirname(CONFIG_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
  return CONFIG_PATH;
}

// API Client
class SonarQubeAPI {
  constructor(url, token) {
    this.baseUrl = url?.replace(/\/$/, '') || '';
    this.token = token || '';
  }

  async request(endpoint, params = {}) {
    if (!this.baseUrl || !this.token) {
      throw new Error('SonarQube not configured. Run setup first.');
    }

    const url = new URL(`${this.baseUrl}/api${endpoint}`);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, value);
      }
    });

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error ${response.status}: ${error}`);
    }

    return response.json();
  }

  async testConnection() {
    try {
      const result = await this.request('/system/status');
      return { success: true, ...result };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async getProjects() {
    const result = await this.request('/projects/search', { ps: 500 });
    return result.components || [];
  }

  async getIssues(projectKey, options = {}) {
    const params = {
      componentKeys: projectKey,
      ps: options.pageSize || 500,
      p: options.page || 1
    };

    if (options.status) params.statuses = options.status;
    if (options.severity) params.severities = options.severity;
    if (options.type) params.types = options.type;
    if (options.languages) params.languages = options.languages;

    const result = await this.request('/issues/search', params);
    
    return {
      issues: result.issues || [],
      total: result.total || 0,
      facets: result.facets || [],
      rules: result.rules || []
    };
  }

  async getRule(ruleKey) {
    const result = await this.request('/rules/show', { key: ruleKey });
    return result.rule;
  }

  async getIssueWithRule(issueKey) {
    const result = await this.request('/issues/search', { 
      issues: issueKey,
      additionalFields: 'rules'
    });
    const issue = result.issues?.[0];
    const rule = result.rules?.find(r => r.key === issue?.rule);
    return { issue, rule };
  }

  async getCategories(projectKey) {
    const result = await this.request('/issues/search', {
      componentKeys: projectKey,
      ps: 1,
      facets: 'types,severities,tags,languages'
    });
    
    return {
      total: result.total || 0,
      categories: result.facets || []
    };
  }

  async getProjectMeasures(projectKey, metrics) {
    const result = await this.request('/measures/component', {
      component: projectKey,
      metricKeys: metrics.join(',')
    });
    return result.component?.measures || [];
  }
}

// Commands
const commands = {
  async setup(url, token) {
    const config = loadConfig();
    config.url = url;
    config.token = token;
    saveConfig(config);
    
    // Test connection
    const api = new SonarQubeAPI(url, token);
    const result = await api.testConnection();
    
    if (result.success) {
      console.log(JSON.stringify({
        success: true,
        message: 'SonarQube configured successfully',
        version: result.version,
        status: result.status,
        configPath: CONFIG_PATH
      }));
    } else {
      console.log(JSON.stringify({
        success: false,
        error: result.error
      }));
    }
  },

  async test() {
    const config = loadConfig();
    const api = new SonarQubeAPI(config.url, config.token);
    const result = await api.testConnection();
    console.log(JSON.stringify(result));
  },

  async config() {
    const config = loadConfig();
    console.log(JSON.stringify({
      url: config.url,
      hasToken: !!config.token,
      projects: config.projects,
      configPath: CONFIG_PATH
    }));
  },

  async addProject(projectKey, alias = null) {
    const config = loadConfig();
    const api = new SonarQubeAPI(config.url, config.token);
    
    // Verify project exists
    const projects = await api.getProjects();
    const project = projects.find(p => p.key === projectKey);
    
    if (!project) {
      console.log(JSON.stringify({ 
        success: false, 
        error: `Project not found: ${projectKey}` 
      }));
      return;
    }

    const projectAlias = alias || project.name || projectKey;
    config.projects[projectKey] = {
      key: projectKey,
      name: project.name,
      alias: projectAlias,
      addedAt: new Date().toISOString()
    };
    
    saveConfig(config);
    
    console.log(JSON.stringify({
      success: true,
      message: 'Project added',
      project: config.projects[projectKey]
    }));
  },

  async removeProject(projectKey) {
    const config = loadConfig();
    
    if (!config.projects[projectKey]) {
      // Try to find by alias
      const found = Object.values(config.projects).find(p => 
        p.alias?.toLowerCase() === projectKey.toLowerCase()
      );
      if (found) projectKey = found.key;
    }

    if (config.projects[projectKey]) {
      delete config.projects[projectKey];
      saveConfig(config);
      console.log(JSON.stringify({ success: true, message: 'Project removed' }));
    } else {
      console.log(JSON.stringify({ success: false, error: 'Project not found' }));
    }
  },

  async listProjects() {
    const config = loadConfig();
    const api = new SonarQubeAPI(config.url, config.token);
    
    const allProjects = await api.getProjects();
    const configuredKeys = Object.keys(config.projects);
    
    const result = allProjects.map(p => ({
      key: p.key,
      name: p.name,
      configured: configuredKeys.includes(p.key),
      alias: config.projects[p.key]?.alias,
      lastAnalysis: p.lastAnalysisDate
    }));

    console.log(JSON.stringify(result));
  },

  async myProjects() {
    const config = loadConfig();
    console.log(JSON.stringify(Object.values(config.projects)));
  },

  async issues(projectKey, options = {}) {
    const config = loadConfig();
    
    // Resolve alias
    if (!config.projects[projectKey]) {
      const found = Object.values(config.projects).find(p => 
        p.alias?.toLowerCase() === projectKey.toLowerCase()
      );
      if (found) projectKey = found.key;
    }

    const api = new SonarQubeAPI(config.url, config.token);
    const result = await api.getIssues(projectKey, options);
    
    console.log(JSON.stringify(result));
  },

  async issue(issueKey) {
    const config = loadConfig();
    const api = new SonarQubeAPI(config.url, config.token);
    const result = await api.getIssueWithRule(issueKey);
    console.log(JSON.stringify(result));
  },

  async rule(ruleKey) {
    const config = loadConfig();
    const api = new SonarQubeAPI(config.url, config.token);
    const result = await api.getRule(ruleKey);
    console.log(JSON.stringify(result));
  },

  async categories(projectKey) {
    const config = loadConfig();
    
    // Resolve alias
    if (!config.projects[projectKey]) {
      const found = Object.values(config.projects).find(p => 
        p.alias?.toLowerCase() === projectKey.toLowerCase()
      );
      if (found) projectKey = found.key;
    }

    const api = new SonarQubeAPI(config.url, config.token);
    const result = await api.getCategories(projectKey);
    console.log(JSON.stringify(result));
  },

  async measures(projectKey) {
    const config = loadConfig();
    
    // Resolve alias
    if (!config.projects[projectKey]) {
      const found = Object.values(config.projects).find(p => 
        p.alias?.toLowerCase() === projectKey.toLowerCase()
      );
      if (found) projectKey = found.key;
    }

    const api = new SonarQubeAPI(config.url, config.token);
    const result = await api.getProjectMeasures(projectKey, [
      'complexity', 'coverage', 'ncloc', 'violations',
      'bugs', 'vulnerabilities', 'code_smells',
      'sqale_index', 'sqale_rating', 'reliability_rating', 'security_rating'
    ]);
    
    console.log(JSON.stringify(result));
  }
};

// CLI
const [,, command, ...args] = process.argv;

const options = {};
const cleanArgs = [];

args.forEach(arg => {
  if (arg.startsWith('--')) {
    const [key, value] = arg.slice(2).split('=');
    options[key] = value || true;
  } else {
    cleanArgs.push(arg);
  }
});

if (commands[command]) {
  commands[command](...cleanArgs, options).catch(error => {
    console.log(JSON.stringify({ success: false, error: error.message }));
    process.exit(1);
  });
} else {
  console.log(JSON.stringify({
    error: 'Unknown command',
    commands: Object.keys(commands)
  }));
  process.exit(1);
}
