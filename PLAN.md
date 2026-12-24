# PLAN: Create S60logo.png from the Season 60 banner

## Files
- make-s60-logo.ps1 (create, temporary)
- main/public/images/S60logo.png (created by the script)
- Brain.md (one line added)

## Acceptance check
`powershell -NoProfile -ExecutionPolicy Bypass -File make-s60-logo.ps1 && cd main && npm run build`
