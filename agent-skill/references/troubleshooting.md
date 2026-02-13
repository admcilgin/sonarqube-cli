# SonarQube Agent - Troubleshooting

Common issues and solutions.

## Connection Issues

### "SonarQube not configured"
**Problem:** No configuration found
**Solution:** Run setup first:
```bash
node scripts/sonarqube-api.js setup "https://your-sonarqube.com" "squ_your_token"
```

### "API Error 401: Unauthorized"
**Problem:** Invalid or expired token
**Solution:** 
1. Generate new token at SonarQube → My Account → Security
2. Update config:
```bash
node scripts/sonarqube-api.js setup "https://sonarqube.com" "squ_new_token"
```

### "API Error 403: Forbidden"
**Problem:** Token lacks permissions
**Solution:** 
- Ensure token has "Execute Analysis" permission
- Check if project is accessible with this token
- Try with admin token for testing

### "Connection refused" / "Network error"
**Problem:** Can't reach SonarQube
**Solution:**
- Check URL is correct (include https://)
- Verify SonarQube is running
- Check firewall/proxy settings
- Try accessing URL in browser

## Project Issues

### "Project not found"
**Problem:** Project key doesn't exist
**Solution:**
1. List all available projects:
```bash
node scripts/sonarqube-api.js list-projects
```
2. Use exact project key (case-sensitive)
3. Check project visibility settings

### "No issues found"
**Problem:** Project has no issues (or all resolved)
**Solution:**
- Check issue status filter (default: OPEN)
- Verify project has been analyzed recently
- Check if quality profile has rules enabled

### "Alias not resolving"
**Problem:** Project alias not found
**Solution:**
- List configured projects: `node scripts/sonarqube-api.js my-projects`
- Add project with alias: `node scripts/sonarqube-api.js add-project KEY "alias"`
- Use project key directly

## API Response Issues

### Empty results / Missing data
**Problem:** API returns partial data
**Solution:**
- Increase page size: `--pageSize 1000`
- Pagination: results might be split
- Check user permissions on projects

### "Rate limit exceeded"
**Problem:** Too many requests
**Solution:**
- Wait and retry
- Reduce polling frequency
- Cache results locally

### Unexpected JSON parsing errors
**Problem:** Response not valid JSON
**Solution:**
- Check SonarQube version compatibility
- Verify API endpoint URL
- Check server logs for errors

## Configuration Issues

### Config file not saved
**Problem:** Settings not persisting
**Solution:**
1. Check directory permissions:
```bash
ls -la ~/.config/sonarqube-agent/
```
2. Create directory manually:
```bash
mkdir -p ~/.config/sonarqube-agent
```

### Multiple configs / Wrong config used
**Problem:** Using wrong configuration
**Solution:**
- Config location: `~/.config/sonarqube-agent/config.json`
- Remove old configs:
```bash
rm ~/.config/sonarqube-agent/config.json
```
- Re-run setup

## Performance Issues

### Slow issue fetching
**Problem:** Takes too long to get issues
**Solution:**
- Reduce page size
- Filter by severity/type to reduce data
- Use facets for summary instead of full issues
- Cache results locally

### Timeout errors
**Problem:** Request takes too long
**Solution:**
- Check network latency
- Use smaller page sizes
- Filter to reduce data transfer

## Integration Issues

### "Module not found"
**Problem:** Node modules not installed
**Solution:**
```bash
cd /path/to/sonarqube-agent/scripts
npm install
```

### Permission denied
**Problem:** Can't execute script
**Solution:**
```bash
chmod +x scripts/sonarqube-api.js
```

## Getting Help

1. Check SonarQube logs: `/opt/sonarqube/logs/sonar.log`
2. Enable debug mode in script
3. Test API directly with curl:
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "https://sonarqube.com/api/system/status"
```
4. Check SonarQube version compatibility
5. Review API documentation: https://docs.sonarqube.org/latest/extend/web-api/

## Common Commands

```bash
# Test connection
node scripts/sonarqube-api.js test

# View current config
node scripts/sonarqube-api.js config

# List all projects
node scripts/sonarqube-api.js list-projects

# Get issues (JSON output)
node scripts/sonarqube-api.js issues PROJECT_KEY | jq

# Get single issue with rule
node scripts/sonarqube-api.js issue ISSUE_KEY | jq
```
