#!/bin/sh
# Compile les trois versions (FR, ES, IT) : dist-fr/index.html, dist-es/index.html, dist-it/index.html
set -e
for L in fr es it; do
  T=$(node -e "import('./src/textes.js').catch(()=>0)" 2>/dev/null; python3 -c "
import re,sys
s=open('src/textes.js').read()
b=s.split('  $L: {')[1]
print(re.search(r\"titre: '(.*?)',\",b).group(1))")
  VITE_LANGUE=$L VITE_TITRE="$T" npx vite build --logLevel error
  sed -i "s/<html lang=\"fr\">/<html lang=\"$L\">/" dist-$L/index.html
done
ls -la dist-*/index.html
