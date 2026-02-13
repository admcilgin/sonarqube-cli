import 'dotenv/config';

const SONARQUBE_URL = process.env.SONARQUBE_URL || '';
const SONARQUBE_TOKEN = process.env.SONARQUBE_TOKEN || '';

if (!SONARQUBE_URL || !SONARQUBE_TOKEN) {
  console.error('Error: SONARQUBE_URL and SONARQUBE_TOKEN must be set in .env file');
  console.error('Run: cp .env.example .env && edit .env');
}

/**
 * SonarQube API Client
 */
class SonarQubeAPI {
  constructor(url = SONARQUBE_URL, token = SONARQUBE_TOKEN) {
    this.baseUrl = url.replace(/\/$/, '');
    this.token = token;
  }

  /**
   * Make authenticated API request
   */
  async request(endpoint, params = {}) {
    const url = new URL(`${this.baseUrl}/api${endpoint}`);
    
    // Add query parameters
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

  /**
   * Test connection
   */
  async testConnection() {
    try {
      const result = await this.request('/system/status');
      return {
        success: true,
        version: result.version,
        status: result.status
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Get all projects
   */
  async getProjects(options = {}) {
    const params = {
      ps: options.pageSize || 500,
      p: options.page || 1
    };

    if (options.search) {
      params.search = options.search;
    }

    const result = await this.request('/projects/search', params);
    
    return {
      projects: result.components || [],
      paging: result.paging || {}
    };
  }

  /**
   * Get project by key
   */
  async getProject(projectKey) {
    const result = await this.request('/projects/search', {
      projects: projectKey
    });
    return result.components?.[0] || null;
  }

  /**
   * Get issues for a project
   */
  async getIssues(projectKey, options = {}) {
    const params = {
      componentKeys: projectKey,
      ps: options.pageSize || 500,
      p: options.page || 1
    };

    // Filters
    if (options.status) params.statuses = options.status;
    if (options.severity) params.severities = options.severity;
    if (options.type) params.types = options.type;
    if (options.tags) params.tags = options.tags;
    if (options.languages) params.languages = options.languages;
    if (options.assignee) params.assignees = options.assignee;
    if (options.createdAfter) params.createdAfter = options.createdAfter;
    if (options.createdBefore) params.createdBefore = options.createdBefore;

    const result = await this.request('/issues/search', params);

    return {
      issues: result.issues || [],
      total: result.total || 0,
      paging: result.paging || {},
      facets: result.facets || []
    };
  }

  /**
   * Get rules
   */
  async getRules(options = {}) {
    const params = {
      ps: options.pageSize || 500,
      p: options.page || 1
    };

    if (options.language) params.languages = options.language;
    if (options.type) params.types = options.type;
    if (options.severity) params.severities = options.severity;
    if (options.status) params.activation_statuses = options.status;
    if (options.tags) params.tags = options.tags;
    if (options.q) params.q = options.q;
    if (options.isTemplate !== undefined) params.is_template = options.isTemplate;

    const result = await this.request('/rules/search', params);

    return {
      rules: result.rules || [],
      total: result.total || 0,
      paging: result.paging || {}
    };
  }

  /**
   * Get single rule details
   */
  async getRule(ruleKey) {
    const result = await this.request('/rules/show', { key: ruleKey });
    return result.rule;
  }

  /**
   * Get issue categories (facets)
   */
  async getIssueCategories(projectKey, options = {}) {
    const params = {
      componentKeys: projectKey,
      ps: 1, // We only need facets
      facets: 'types,severities,tags,languages,authors',
      ps_1: 1
    };

    const result = await this.request('/issues/search', params);

    return {
      categories: result.facets || [],
      total: result.total || 0
    };
  }

  /**
   * Get project measures/metrics
   */
  async getProjectMeasures(projectKey, metrics = []) {
    const params = {
      component: projectKey,
      metricKeys: metrics.join(',')
    };

    const result = await this.request('/measures/component', params);
    return result.component?.measures || [];
  }

  /**
   * Get quality profiles
   */
  async getQualityProfiles(options = {}) {
    const params = {};
    if (options.language) params.language = options.language;
    if (options.project) params.project = options.project;

    const result = await this.request('/qualityprofiles/search', params);
    return result.profiles || [];
  }

  /**
   * Get quality gates
   */
  async getQualityGates() {
    const result = await this.request('/qualitygates/list');
    return result.qualitygates || [];
  }
}

export default SonarQubeAPI;
export { SONARQUBE_URL, SONARQUBE_TOKEN };
