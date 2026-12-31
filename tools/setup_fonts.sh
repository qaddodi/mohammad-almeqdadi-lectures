#!/usr/bin/env bash
# Georgia isn't installed in the cloud. Gelasio is free and every letter has Georgia's width,
# so lines break in the PDF where they break in PowerPoint. The decks still say Georgia.
set -euo pipefail
fc-match Georgia | grep -qiE 'georgia|gelasio' && { echo "Georgia is covered: $(fc-match Georgia)"; exit 0; }
mkdir -p ~/.fonts/gelasio ~/.config/fontconfig/conf.d
base='https://raw.githubusercontent.com/google/fonts/main/ofl/gelasio'
for f in 'Gelasio%5Bwght%5D.ttf' 'Gelasio-Italic%5Bwght%5D.ttf'; do
  curl -fsSL "$base/$f" -o ~/.fonts/gelasio/"${f/\%5Bwght\%5D/}"
done
cat > ~/.config/fontconfig/conf.d/30-georgia.conf <<'X'
<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig><match target="pattern"><test name="family" qual="any"><string>Georgia</string></test>
<edit name="family" mode="assign" binding="strong"><string>Gelasio</string></edit></match></fontconfig>
X
fc-cache -f >/dev/null
fc-match Georgia
fc-match Georgia | grep -qi gelasio || { echo "Gelasio did not install" >&2; exit 1; }
