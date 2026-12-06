# ⚡ Quick Migration Reference

## 📤 SOURCE APPS (All 4 existing apps)

### 1. Add to each app:
```
src/lib/UNIVERSAL-EXPORT.ts
```

### 2. Edit APP_CONFIG:
```typescript
appName: "Your App Name"
spaceId: "0yh21sy6n5gp3ttt"
projects: [{ id: "...", name: "...", purpose: "..." }]
agents: [{ id: "...", name: "...", publicUrl: "..." }]
flows: [{ id: "...", name: "...", url: "..." }]
```

### 3. Run in console:
```javascript
exportMyWorkspace()
```

### 4. Save downloaded JSON files ✅

---

## 📥 TARGET APP (New unified system)

### 1. Add to new app:
```
src/lib/UNIVERSAL-EXPORT.ts  (copy interface)
src/lib/UNIVERSAL-IMPORT.ts
```

### 2. Configure branding:
```typescript
UNIFIED_BRANDING = {
  companyName: "...",
  logo: "/assets/logo.svg",
  primaryColor: "#...",
  secondaryColor: "#..."
}
```

### 3. Paste all 4 JSON exports into:
```typescript
IMPORTED_WORKSPACES = [
  { /* JSON from app 1 */ },
  { /* JSON from app 2 */ },
  { /* JSON from app 3 */ },
  { /* JSON from app 4 */ }
]
```

### 4. Map modules:
```typescript
MODULE_MAPPINGS = [
  { sourceAppName: "Medical Records", moduleConfig: {...} },
  { sourceAppName: "Workflows", moduleConfig: {...} },
  { sourceAppName: "Team Admin", moduleConfig: {...} },
  { sourceAppName: "Analytics", moduleConfig: {...} }
]
```

### 5. Run in console:
```javascript
importAllWorkspaces()
```

### 6. Build UI with:
```typescript
const config = getUnifiedConfig();
const resources = getResourcesByModule('module-id', config);
```

---

## 🎨 Add Your Branding

**Logo:**
```
public/assets/your-logo.svg
```

**Colors in src/index.css:**
```css
:root {
  --primary: 210 100% 40%;  /* Your brand color (HSL) */
  --secondary: 270 70% 55%;
}
```

---

## ✅ Final Result

**Before:** 4 separate apps  
**After:** 1 unified platform with:
- Your logo
- Your colors
- Integrated navigation
- All resources accessible
- Shared memory across modules

---

## 🔍 Where to Find IDs

**Project ID:**  
URL: `taskade.com/d/{PROJECT_ID}`

**Agent ID:**  
Settings or public URL: `/a/{PUBLIC_AGENT_ID}`

**Flow ID:**  
URL: `taskade.com/flows/{FLOW_ID}`

**Space ID:**  
URL: `taskade.com/spaces/{SPACE_ID}`
