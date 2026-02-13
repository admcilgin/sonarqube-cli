/**
 * Test command - Test SonarQube connection
 */
import SonarQubeAPI, { SONARQUBE_URL, SONARQUBE_TOKEN } from '../api.js';

export async function testCommand(options) {
  console.log('Testing SonarQube connection...\n');
  
  console.log('Configuration:');
  console.log(`  URL: ${SONARQUBE_URL || 'Not set'}`);
  console.log(`  Token: ${SONARQUBE_TOKEN ? '****' + SONARQUBE_TOKEN.slice(-4) : 'Not set'}`);
  console.log('');

  if (!SONARQUBE_URL || !SONARQUBE_TOKEN) {
    console.error('❌ Configuration incomplete. Please set SONARQUBE_URL and SONARQUBE_TOKEN in .env file');
    process.exit(1);
  }

  const api = new SonarQubeAPI();
  const result = await api.testConnection();

  if (result.success) {
    console.log('✅ Connection successful!');
    console.log(`   Version: ${result.version}`);
    console.log(`   Status: ${result.status}`);
  } else {
    console.error('❌ Connection failed!');
    console.error(`   Error: ${result.error}`);
    process.exit(1);
  }
}

export default testCommand;
