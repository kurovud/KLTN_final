param([string]$Url="http://localhost:5173/builder", [string]$Out="shot.png", [int]$W=1500, [int]$H=1000, [int]$Budget=45000)
$c = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$p = Join-Path $PSScriptRoot $Out
& $c --headless=new --disable-gpu-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist --hide-scrollbars --window-size=$W,$H --virtual-time-budget=$Budget --screenshot="$p" $Url 2>&1 | Out-Null
Test-Path $p
