# SonarQube Fix Patterns

Common code patterns and fixes for SonarQube issues.

## Security Vulnerabilities

### SQL Injection (javasecurity:S2077)

**Problem:** String concatenation in SQL queries
```java
// BAD
String query = "SELECT * FROM users WHERE id = " + userId;
Statement stmt = conn.createStatement();
ResultSet rs = stmt.executeQuery(query);
```

**Fix:** Use parameterized queries
```java
// GOOD
PreparedStatement stmt = conn.prepareStatement(
  "SELECT * FROM users WHERE id = ?"
);
stmt.setString(1, userId);
ResultSet rs = stmt.executeQuery();
```

### XSS - Cross-Site Scripting (javascriptsecurity:S5131)

**Problem:** Unsanitized user input rendered to HTML
```javascript
// BAD
res.send(`<div>${userInput}</div>`);
element.innerHTML = userInput;
```

**Fix:** Sanitize/escape output
```javascript
// GOOD
import { escape } from 'html-escaper';
res.send(`<div>${escape(userInput)}</div>`);

// Or use textContent instead of innerHTML
element.textContent = userInput;
```

### Hardcoded Credentials (javasecurity:S2068)

**Problem:** Credentials in source code
```java
// BAD
String password = "mySecretPassword123";
Connection conn = DriverManager.getConnection(url, user, password);
```

**Fix:** Use environment variables or secret management
```java
// GOOD
String password = System.getenv("DB_PASSWORD");
// or use Spring's @Value, Vault, etc.
```

---

## Code Smells

### Cognitive Complexity (javascript:S3776)

**Problem:** Function too complex (nested conditions, many branches)
```javascript
// BAD - Complexity 25
function processData(data) {
  if (data) {
    if (data.items) {
      if (data.items.length > 0) {
        for (const item of data.items) {
          if (item.active) {
            if (item.type === 'A') {
              // deep nesting...
            } else if (item.type === 'B') {
              // more nesting...
            }
          }
        }
      }
    }
  }
}
```

**Fix:** Extract functions, use early returns, guard clauses
```javascript
// GOOD - Complexity 5
function processData(data) {
  if (!data?.items?.length) return;
  
  const activeItems = data.items.filter(isActive);
  return activeItems.map(processItem);
}

function isActive(item) {
  return item?.active === true;
}

function processItem(item) {
  const handlers = {
    'A': handleTypeA,
    'B': handleTypeB
  };
  return handlers[item.type]?.(item);
}
```

### Duplicated Code (javascript:S1192)

**Problem:** Same string literal repeated
```javascript
// BAD
fetch('/api/users');
fetch('/api/users');
fetch('/api/users');
```

**Fix:** Extract to constant
```javascript
// GOOD
const API_USERS = '/api/users';
fetch(API_USERS);
fetch(API_USERS);
fetch(API_USERS);
```

### Long Function (javascript:S138)

**Problem:** Function has too many lines
```javascript
// BAD - 150 lines
function handleRequest(req, res) {
  // validate input (20 lines)
  // check permissions (15 lines)
  // query database (30 lines)
  // transform data (40 lines)
  // format response (25 lines)
  // log results (20 lines)
}
```

**Fix:** Extract smaller functions
```javascript
// GOOD - 10 lines
async function handleRequest(req, res) {
  const input = validateInput(req.body);
  await checkPermissions(req.user, input);
  const data = await queryDatabase(input);
  const transformed = transformData(data);
  const response = formatResponse(transformed);
  logResults(response);
  res.json(response);
}
```

### Magic Numbers (javascript:S109)

**Problem:** Unexplained numeric literals
```javascript
// BAD
if (status === 200) { }
setTimeout(callback, 30000);
const discount = price * 0.15;
```

**Fix:** Use named constants
```javascript
// GOOD
const HTTP_OK = 200;
const TIMEOUT_MS = 30000;
const DISCOUNT_RATE = 0.15;

if (status === HTTP_OK) { }
setTimeout(callback, TIMEOUT_MS);
const discount = price * DISCOUNT_RATE;
```

---

## Bugs

### Null Pointer Dereference (java:S2259)

**Problem:** Using potentially null reference
```java
// BAD
String name = user.getName().toUpperCase();
```

**Fix:** Add null check or use Optional
```java
// GOOD - Null check
if (user != null && user.getName() != null) {
    String name = user.getName().toUpperCase();
}

// GOOD - Optional
String name = Optional.ofNullable(user)
    .map(User::getName)
    .map(String::toUpperCase)
    .orElse("");
```

### Array Index Out of Bounds (java:SgetIndex:S2699)

**Problem:** Accessing array without bounds check
```java
// BAD
String first = items[0];
String last = items[items.length - 1];
```

**Fix:** Check bounds first
```java
// GOOD
if (items.length > 0) {
    String first = items[0];
    String last = items[items.length - 1];
}

// Or use streams
Optional<String> first = Arrays.stream(items).findFirst();
```

### Printf Format String (java:S3457)

**Problem:** Mismatched format arguments
```java
// BAD
String.format("Name: %s, Age: %d", name); // Missing age
String.format("Count: %d", "five"); // Wrong type
```

**Fix:** Match format specifiers with arguments
```java
// GOOD
String.format("Name: %s, Age: %d", name, age);
String.format("Count: %d", 5);
```

---

## Best Practices

### Use Assert for Tests (java:S2699)

**Problem:** Test without assertions
```java
// BAD
@Test
void testSomething() {
    service.doWork();
    // No assertion!
}
```

**Fix:** Add meaningful assertions
```java
// GOOD
@Test
void testSomething() {
    Result result = service.doWork();
    assertNotNull(result);
    assertTrue(result.isSuccess());
}
```

### Logger Should Be Static Final (java:S1312)

**Problem:** Logger created per instance
```java
// BAD
private Logger logger = LoggerFactory.getLogger(MyClass.class);
```

**Fix:** Use static final
```java
// GOOD
private static final Logger LOGGER = LoggerFactory.getLogger(MyClass.class);
```

### Avoid Print Stack Trace (java:S1148)

**Problem:** Using printStackTrace()
```java
// BAD
try {
    // ...
} catch (Exception e) {
    e.printStackTrace();
}
```

**Fix:** Use proper logging
```java
// GOOD
try {
    // ...
} catch (Exception e) {
    LOGGER.error("Operation failed", e);
}
```

---

## Clean Code Principles

1. **Single Responsibility** - One reason to change
2. **Extract Methods** - Keep functions small
3. **Name Well** - Reveal intent
4. **Avoid Deep Nesting** - Max 2-3 levels
5. **Guard Clauses** - Return early
6. **DRY** - Don't Repeat Yourself
7. **KISS** - Keep It Simple, Stupid
8. **No Magic** - Use named constants
9. **Fail Fast** - Validate early
10. **Log Meaningfully** - Use proper logging

---

## Resources

- [SonarQube Rules](https://rules.sonarsource.com/)
- [Clean Code by Robert Martin](https://www.oreilly.com/library/view/clean-code-a/9780136083238/)
- [Refactoring Guru](https://refactoring.guru/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
