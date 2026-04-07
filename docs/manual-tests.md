# Manual Test Guide — i-love-data-tools

Run the dev server with `pnpm dev`, then open http://localhost:3000.

---

## 1. Homepage

**Steps:**
1. Open http://localhost:3000
2. Verify the hero section shows "Client-Side Only" badge and tagline
3. Verify 4 tool cards are visible: JSON Editor, CSV ↔ JSON, JSON Flattener, PII Scrubber
4. Click each card — should navigate to the corresponding tool without a full page reload
5. Click the browser back button — should return to homepage instantly (no server round-trip)
6. Toggle theme (top-right button) → dark → light → system. Verify all 3 states render correctly with no flash.

**Expected:** Clean grid layout, smooth navigation, theme toggle cycles correctly.

---

## 2. JSON Editor & Validator (`/json-editor`)

### 2a. Pretty-print

**Input (paste into editor):**
```json
{"name":"Alice","age":30,"address":{"city":"New York","zip":"10001"},"tags":["admin","user"]}
```

**Steps:**
1. Paste the above into the editor
2. Click **Pretty-print** (align-left icon)

**Expected output:**
```json
{
  "name": "Alice",
  "age": 30,
  "address": {
    "city": "New York",
    "zip": "10001"
  },
  "tags": [
    "admin",
    "user"
  ]
}
```

---

### 2b. Minify

**Input:** Use the pretty-printed output from 2a.

**Steps:** Click **Minify** (minimize icon)

**Expected:** Single-line compact JSON with no spaces or newlines.

---

### 2c. Syntax Error Detection

**Input:**
```
{name: "Alice", age: 30}
```

**Steps:** Paste the above (note: keys are not quoted — invalid JSON)

**Expected:**
- Red error panel appears below the editor
- Error message mentions unexpected token or similar
- "Valid JSON" indicator is NOT shown

---

### 2d. Tree View

**Input:**
```json
{
  "user": {
    "id": 42,
    "profile": {
      "name": "Carol",
      "roles": ["admin", "editor"]
    }
  },
  "active": true
}
```

**Steps:**
1. Paste the above
2. Click **Tree View** button (top-right of tool)
3. Expand/collapse nodes by clicking them

**Expected:** Collapsible tree with color-coded values (strings in green, numbers in blue, booleans in purple).

---

### 2e. Scrub PII in JSON Editor

**Input:**
```json
{
  "userId": 1001,
  "email": "john.doe@company.com",
  "ip": "10.0.0.1",
  "phone": "555-867-5309",
  "notes": "Customer since 2020"
}
```

**Steps:**
1. Paste the above
2. Click **Scrub PII**

**Expected:**
- Toast appears: "Scrubbed 3 PII items: 1 email, 1 phone, 1 ip" (approximate)
- JSON now contains `[REDACTED_EMAIL]`, `[REDACTED_IP]`, `[REDACTED_PHONE]`
- JSON structure is otherwise intact and still valid

---

### 2f. Copy Button

**Steps:** Click **Copy** (clipboard icon). Open a text editor and paste.

**Expected:** Full current editor content is pasted.

---

## 3. CSV ↔ JSON Converter (`/csv-json`)

### 3a. CSV to JSON — Comma Delimiter

**Input (paste into left textarea):**
```
name,age,city,active
Alice,30,New York,true
Bob,25,Los Angeles,false
Charlie,35,Chicago,true
```

**Expected:**
- Output textarea shows a JSON array of 3 objects
- Preview table shows 3 rows with columns: name, age, city, active
- Auto-detected delimiter shown as "Comma (,)"

---

### 3b. CSV to JSON — Semicolon Delimiter

**Input:**
```
name;age;city
Alice;30;New York
Bob;25;Los Angeles
```

**Steps:**
1. Paste above
2. Leave delimiter as "Auto-detect"

**Expected:**
- Detected delimiter shown as "Semicolon (;)"
- JSON output is correct with 2 rows

---

### 3c. CSV to JSON — Tab Delimiter

**Input** (copy exactly, including tabs between fields):
```
name	age	city
Alice	30	New York
Bob	25	Los Angeles
```

**Steps:** Paste, leave delimiter as Auto-detect

**Expected:** Detected as Tab, 2 rows in output.

---

### 3d. JSON to CSV

**Steps:**
1. Click the **CSV → JSON / JSON → CSV** direction toggle button
2. Input switches to JSON mode

**Input (paste into left textarea):**
```json
[
  {"name": "Alice", "age": 30, "city": "New York"},
  {"name": "Bob", "age": 25, "city": "Los Angeles"},
  {"name": "Charlie", "age": 35, "city": "Chicago"}
]
```

**Expected:**
- Output shows CSV with header row: `name,age,city`
- 3 data rows follow

---

### 3e. Scrub PII in CSV

**Input:**
```
name,email,phone
Alice,alice@test.com,555-111-2222
Bob,bob@corp.org,555-333-4444
```

**Steps:** Click **Scrub PII**

**Expected:**
- Input now shows `[REDACTED_EMAIL]` and `[REDACTED_PHONE]` in place of sensitive values
- Toast confirms how many items were scrubbed
- CSV structure (commas, headers) is intact

---

### 3f. Download

**Steps:** With output visible, click **Download**

**Expected:** Browser downloads `converted.json` (or `converted.csv` in JSON→CSV mode) with the correct content.

---

## 4. JSON Flattener (`/flattener`)

### 4a. Flatten nested JSON

**Input:**
```json
{
  "user": {
    "id": 42,
    "name": "Alice",
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "zip": "10001"
    },
    "scores": [95, 87, 92]
  },
  "meta": {
    "created": "2024-01-15",
    "active": true
  }
}
```

**Expected output:**
```json
{
  "user.id": 42,
  "user.name": "Alice",
  "user.address.street": "123 Main St",
  "user.address.city": "New York",
  "user.address.zip": "10001",
  "user.scores.0": 95,
  "user.scores.1": 87,
  "user.scores.2": 92,
  "meta.created": "2024-01-15",
  "meta.active": true
}
```

Key count shown: "10 flat keys"

---

### 4b. Unflatten

**Steps:**
1. Click **Flatten** toggle to switch to **Unflatten** mode
2. Paste the flat output from 4a

**Expected:** Original nested structure restored.

---

### 4c. Underscore Delimiter

**Steps:**
1. Change "Key separator" dropdown to **Underscore (_)**
2. Paste: `{"user":{"id":1,"name":"Alice"}}`

**Expected output:**
```json
{
  "user_id": 1,
  "user_name": "Alice"
}
```

---

### 4d. Round-trip

**Steps:**
1. Flatten any nested JSON
2. Copy the output
3. Switch to Unflatten mode, paste
4. Compare with original

**Expected:** Identical structure (modulo array index notation).

---

## 5. PII Scrubber (`/pii-scrubber`)

### 5a. Scrub Multiple PII Types

**Input:**
```
INCIDENT REPORT #2024-0042
Reporter: john.doe@company.com
Callback: (800) 555-1234
Internal IP: 172.16.0.5
External IP: 203.0.113.42
Payment ref: 4532015112830366
Notes: Customer requested callback before 5pm.
```

**Steps:** Click **Scrub PII**

**Expected:**
- Email → `[REDACTED_EMAIL]`
- Phone → `[REDACTED_PHONE]`
- Both IPs → `[REDACTED_IP]`
- Credit card → `[REDACTED_CC]`
- Summary badges show counts: e.g. "1 Emails", "1 Credit Cards", "1 Phone Numbers", "2 IP Addresses"
- "Notes: Customer requested callback before 5pm." is unchanged

---

### 5b. Highlight Mode

**Input:**
```
Server logs: 192.168.0.1 - user admin@corp.com logged in at 10:32
```

**Steps:**
1. Toggle **Highlight mode** ON
2. Paste the above

**Expected:**
- Text is displayed with colored highlights (no textarea)
- Email highlighted in yellow, IP in purple
- Counts shown below highlights
- Text is NOT modified (no `[REDACTED_*]` yet)

---

### 5c. Clean Text (No PII)

**Input:**
```
The quick brown fox jumps over the lazy dog.
This is a completely clean sentence with no sensitive information.
```

**Steps:** Click **Scrub PII**

**Expected:** "No PII found." message appears. Text unchanged.

---

### 5d. False Positive Awareness (Known Limitation)

**Input:**
```
Reference number: 5551234567 (10-digit order ID)
```

**Note:** The phone regex may match this 10-digit number as a phone. This is documented as a known limitation — the regex is intentionally loose. Document any such false positive when testing.

---

### 5e. Luhn-Invalid Card (Not Redacted as CC)

**Input:**
```
Invalid card: 1234567890123456
```

**Expected:** `1234567890123456` fails the Luhn check and is **not** redacted as a credit card. However, the phone regex may still match a 10-digit substring (e.g. the last 10 digits `7890123456`), producing `123456[REDACTED_PHONE]`. This is expected — it's the known phone false-positive on plain numeric strings (see 5d).

---

## 6. Theme Switching

**Steps:**
1. On any page, click the theme toggle (top-right of navbar) multiple times
2. Cycle: Dark → Light → System

**Expected:**
- Each toggle changes the theme instantly with no page reload
- No flash of wrong theme on page load
- "Client-Side Only" badge always visible in navbar

---

## 7. Navigation

**Steps:**
1. Visit each tool via the navbar links
2. Verify the active link is highlighted
3. Verify the URL changes (e.g., `/json-editor`, `/csv-json`, `/flattener`, `/pii-scrubber`)
4. Verify browser back/forward works correctly
5. Directly navigate to a tool URL (e.g., paste `http://localhost:3000/pii-scrubber`)

**Expected:** All routes work, active state updates, no full-page reloads between tools.

---

## 8. Responsive Layout

**Steps:** Open DevTools, resize browser to mobile (375px wide)

**Expected:**
- Navbar shows abbreviated "ILDT" logo, icon-only nav links
- Tool grids stack to single column
- Textareas are full-width and usable
- "Client-Side Only" badge hidden on mobile (space-saving)

---

## Dummy Data Quick Reference

| Type | Value | Should be redacted? |
|---|---|---|
| Email | `alice@example.com` | ✅ Yes |
| Email | `admin@corp.org` | ✅ Yes |
| Credit Card (valid Luhn) | `4532015112830366` | ✅ Yes |
| Credit Card (invalid Luhn) | `1234567890123456` | ❌ No |
| Phone (US) | `555-867-5309` | ✅ Yes |
| Phone (with area code) | `(800) 555-1234` | ✅ Yes |
| IPv4 | `192.168.1.100` | ✅ Yes |
| IPv4 | `10.0.0.1` | ✅ Yes |
| IPv4 invalid | `999.999.999.999` | ❌ No |
| Clean text | `Hello world` | ❌ No |
