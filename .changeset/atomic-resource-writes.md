---
"@rtpl/cli": patch
---

Write resources, the lock file and the secrets file atomically (temporary file + rename), keeping the existing mode and owner when they are not declared.
