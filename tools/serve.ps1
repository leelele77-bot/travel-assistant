# ============ 旅行助手 内置迷你服务器 ============
# 双击「启动服务器.bat」即可运行软件，无需安装任何东西
# 浏览器打开 http://localhost:8000 使用；关闭本窗口即停止

$port = 8000
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()

Write-Host "================================================"
Write-Host "  旅行助手已启动：http://localhost:$port/"
Write-Host "  正在自动打开浏览器…"
Write-Host "  关闭本窗口 = 停止软件"
Write-Host "================================================"

# 自动用默认浏览器打开软件
Start-Process "http://localhost:$port/"

$mime = @{
  '.html' = 'text/html; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.svg'  = 'image/svg+xml'
  '.ico'  = 'image/x-icon'
}

while ($listener.IsListening) {
  try { $ctx = $listener.GetContext() } catch { break }
  try {
    $reqPath = [System.Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath)
    if ($reqPath -eq '/') { $reqPath = '/index.html' }
    $filePath = [System.IO.Path]::GetFullPath((Join-Path $root $reqPath.TrimStart('/').Replace('/', '\')))
    # 安全检查：只允许访问项目文件夹内的文件
    if (-not $filePath.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
      $ctx.Response.StatusCode = 403
      $ctx.Response.Close()
      continue
    }
    if (Test-Path $filePath -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
      $type = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
      $bytes = [System.IO.File]::ReadAllBytes($filePath)
      $ctx.Response.ContentType = $type
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      $ctx.Response.OutputStream.Close()
    } else {
      $ctx.Response.StatusCode = 404
      $ctx.Response.Close()
    }
  } catch {
    try { $ctx.Response.StatusCode = 500; $ctx.Response.Close() } catch { }
  }
}
