---
name: dev-loop
description: Use for every code change in a repository - bug fix, feature, refactor or rename.
---

# Dev loop

1. Read the code the request names, then grep every caller of the function you will change.
2. Bug: reproduce it with one failing test first. Fix the shared cause, not the reported caller.
3. Feature: list the edge inputs (empty, quotes, newline, negative, rounding) and cover them in tests.
4. Rename: change callers, tests and fixtures; keep public output formats unless told otherwise.
5. Make the smallest change that does it. Do not ask questions when a sensible default exists; state the default in the reply.
6. Run the full test suite and report the real result.
