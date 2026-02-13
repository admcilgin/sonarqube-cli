#!/bin/bash

echo "=== SonarQube CLI Examples ==="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${GREEN}1. Test Connection${NC}"
echo "   node src/index.js test"
echo ""

echo -e "${GREEN}2. List Projects${NC}"
echo "   node src/index.js projects"
echo "   node src/index.js projects --format json"
echo ""

echo -e "${GREEN}3. Get Project Issues${NC}"
echo "   node src/index.js issues my-project-key"
echo "   node src/index.js issues my-project --status OPEN"
echo "   node src/index.js issues my-project --type BUG --severity CRITICAL"
echo ""

echo -e "${GREEN}4. List Rules${NC}"
echo "   node src/index.js rules"
echo "   node src/index.js rules --language java"
echo "   node src/index.js rules --type BUG"
echo ""

echo -e "${GREEN}5. Get Categories${NC}"
echo "   node src/index.js categories my-project"
echo "   node src/index.js categories my-project --detailed"
echo ""

echo -e "${GREEN}6. Export Rules to Markdown${NC}"
echo "   node src/index.js export-rules"
echo "   node src/index.js export-rules --language java --output ./docs/rules"
echo ""

echo -e "${GREEN}7. Export Project Report${NC}"
echo "   node src/index.js export-project my-project"
echo "   node src/index.js export-project my-project --output ./reports"
echo ""

echo -e "${BLUE}Setup:${NC}"
echo "   1. cp .env.example .env"
echo "   2. Edit .env with your SonarQube URL and token"
echo "   3. npm install"
echo "   4. node src/index.js test"
