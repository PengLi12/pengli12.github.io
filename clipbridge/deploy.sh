#!/bin/bash
# 把当前目录的站点发布到 GitHub Pages：https://pengli12.github.io/clipbridge/
set -e
cd "$(dirname "$0")"

REPO="git@github.com:PengLi12/PengLi12.github.io.git"
TMP=$(mktemp -d)
echo "→ 克隆站点仓库"
git clone --depth 1 "$REPO" "$TMP" >/dev/null 2>&1

rm -rf "$TMP/clipbridge"
mkdir -p "$TMP/clipbridge"
cp -R ./* "$TMP/clipbridge/"

cd "$TMP"
git add clipbridge
if git diff --cached --quiet; then
  echo "✅ 没有变化，无需发布"
  exit 0
fi
git -c user.name="彭立" -c user.email="pl@qq.com" commit -m "Update ClipBridge site $(date '+%Y-%m-%d %H:%M')" >/dev/null
git push origin master >/dev/null 2>&1
echo "✅ 已发布：https://pengli12.github.io/clipbridge/"
echo "   Pages 构建约需 10-30 秒生效"
