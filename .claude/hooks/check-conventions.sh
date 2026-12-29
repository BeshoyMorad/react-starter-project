#!/bin/bash
# Usage: check-conventions.sh <file>. Cheap grep checks for the team's architecture rules.

file="$1"
[[ "$file" =~ \.(ts|tsx)$ ]] || exit 0

# Specs get one check of their own: waiting on the clock.
if [[ "$file" =~ \.spec\.tsx?$ ]]; then
  hits=$(grep -nE 'waitForTimeout|setTimeout' "$file" | head -5)
  [[ -n "$hits" ]] && printf 'Fixed sleep in a spec (%s): wait with vi.waitFor / flushPromises, or expect(locator) in e2e:\n%s\n' "$file" "$hits"
  exit 0
fi
[[ "$file" =~ (\.spec\.tsx?|\.test\.tsx?|\.d\.ts|/tests/|\.generated\.ts)$ ]] && exit 0

out=""
add() { out+="$1"$'\n'; }
scan() { # scan <message> <grep -E pattern> [exclude-line-pattern]
  local hits
  hits=$(grep -nE "$2" "$file" | { [[ -n "$3" ]] && grep -vE "$3" || cat; } | head -5)
  [[ -n "$hits" ]] && add "$1 ($file):"$'\n'"$hits"
}

base=$(basename "$file")

# The showcase holds code samples as strings; they are not app code.
[[ "$file" =~ /modules/doc/ ]] && exit 0

# Data fetching
[[ "$base" != "queryKeys.ts" && "$base" != *.keys.ts && "$base" != "queryClient.ts" ]] &&
  scan "Inline queryKey: add the key to the module's <module>.keys.ts and use queryKeys" 'queryKey:[[:space:]]*\[' 'queryKeys'
[[ "$base" != "endpoints.ts" && ! "$file" =~ /(server|api)/ ]] &&
  scan "Hardcoded API URL: add a route to endpoints.ts and use apiRoute('name')" "['\"\`]/api/"

# Test ids and design tokens
scan "Wrong test attribute: pass testId (rendered as data-test-id) with a value from TEST_IDS" 'data-test[=[:space:]]'
scan "Raw hex color: use a token from the css token file" '(bg|text|border|fill|stroke|ring|from|to|via)-\[#[0-9a-fA-F]{3,8}\]'

# Security, accessibility and type safety
scan "dangerouslySetInnerHTML / innerHTML: only with sanitized content (see the security rule)" 'dangerouslySetInnerHTML|\.innerHTML[[:space:]]*='
scan "target=_blank without rel=\"noopener noreferrer\"" 'target=["'"'"']_blank["'"'"']' 'rel='
scan "Click handler on a non-interactive element: use <button> or <a href>" '<(div|span|li|td|p)[[:space:]][^>]*onClick'
scan "Type suppression: fix the type, or use @ts-expect-error with a reason" '@ts-(ignore|nocheck)'
[[ ! "$file" =~ /components/form/ ]] &&
  scan "Own file input/upload: use Field.ImageUpload / Field.FileUpload with useFormMedia (uploads rule)" 'type=["'"'"']file["'"'"']|new FormData\('
[[ ! "$file" =~ /types/api\.ts$ ]] &&
  scan "Local copy of the API envelope: use the global ApiResponse / Meta contract (api-contract rule)" '(interface|type)[[:space:]]+[A-Za-z]*(PaginationMeta|PageInfo|ApiResponse)\b' '/types/api\.ts'

# Parent-relative imports (eslint warns too)
scan "Parent-relative import: use the @/ alias" "from ['\"]\.\./"

# Components do not touch storage: client state persists through a Zustand store (persist middleware)
[[ "$file" =~ \.tsx$ && ! "$file" =~ /layouts/ ]] &&
  scan "Direct storage access in a component: persist through a Zustand store" '(^|[^a-zA-Z.])(localStorage|sessionStorage)\.' '^[[:space:]]*(//|\*)'


[[ -n "$out" ]] && { echo "Convention check:"; printf '%s' "$out"; }
exit 0
