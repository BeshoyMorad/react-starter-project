#!/bin/bash
# Usage: check-rtl.sh <file>. Prints a message when physical Tailwind direction classes are found.
file="$1"
[[ "$file" =~ \.(ts|tsx)$ ]] || exit 0
[[ "$file" =~ \.(spec|test)\.tsx?$ ]] && exit 0

# Centring (left-1/2, left-[50%]) is physical on purpose, so it is not reported.
hits=$(grep -noE '(^|[ "'"'"'`:])-?(ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br)-[a-z0-9\[][^ "'"'"'`]*|text-(left|right)\b' "$file" | grep -vE ':[ "'"'"'`:]?-?(left|right)-(1/2|\[50%\])$' | head -10)
if [[ -n "$hits" ]]; then
  echo "RTL rule: replace physical Tailwind classes with logical ones (ms/me/ps/pe/start/end/text-start/text-end/border-s/border-e/rounded-s/rounded-e) in $file:"
  echo "$hits"
fi
exit 0
