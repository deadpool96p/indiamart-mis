# Settings Navigation Bug Fix - TODO

## Steps:
- [x] Step 1: Add console.log statements to static/js/mis.js (DOMContentLoaded & navigateTo) for debugging verification.
- [x] Step 2: Create templates/base_settings.html (non-SPA base layout without __IS_SPA__ flag or mainContent id).
- [x] Step 3: Update templates/settings.html to extend base_settings.html instead of base_new.html.
- [ ] Step 4: Test - Click Settings gear → page stays + controls (dark mode, theme, graph scale) work. Check console logs.
- [ ] Step 5: Verify dashboard/SPA navigation unchanged. Complete task.

**Current Progress:** Ready to start Step 1.
**Root Cause:** settings.html extends base_new.html → inherits __IS_SPA__=true → auto navigateTo('home') on load.

