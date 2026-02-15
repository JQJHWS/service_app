$host.UI.RawUI.WindowTitle = "政务服务平台"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "       政务服务平台 启动脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location $PSScriptRoot

if (-not (Test-Path "node_modules")) {
    Write-Host "[信息] 首次运行，正在安装依赖..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

Write-Host "[信息] 正在启动服务器..." -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  用户端: http://localhost:3000" -ForegroundColor White
Write-Host "  管理后台: http://localhost:3000/admin" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "[提示] 按 Ctrl+C 停止服务器" -ForegroundColor Yellow
Write-Host ""

Start-Process "http://localhost:3000"

npm start
