# ============ 生成 PWA 图标（无需设计软件） ============
# 用系统 GDI+ 绘制：淡蓝圆角方块 + 白色"旅"字，生成 4 个 PNG
# 以后想改颜色：改下面 $mainColor 的 RGB 值（目前是 #5B9BD5），重跑本脚本即可

Add-Type -AssemblyName System.Drawing

$outDir = Join-Path $PSScriptRoot '..\icons'
New-Item -ItemType Directory -Force $outDir | Out-Null

$mainColor = [System.Drawing.Color]::FromArgb(91, 155, 213)

function New-RoundedPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function New-Icon([int]$size, [bool]$rounded, [int]$glyphSize, [string]$fileName) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)

  $brush = New-Object System.Drawing.SolidBrush($mainColor)
  if ($rounded) {
    $path = New-RoundedPath 0 0 $size $size ($size * 0.22)
    $g.FillPath($brush, $path)
    $path.Dispose()
  } else {
    $g.FillRectangle($brush, 0, 0, $size, $size)
  }

  $font = New-Object System.Drawing.Font('Microsoft YaHei', $glyphSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $fmt = New-Object System.Drawing.StringFormat
  $fmt.Alignment = [System.Drawing.StringAlignment]::Center
  $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
  $x = [float]($size / 2)
  $y = [float]($size / 2 + $size * 0.02)
  $g.DrawString('楽', $font, [System.Drawing.Brushes]::White, $x, $y, $fmt)

  $outPath = Join-Path $outDir $fileName
  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Host "已生成 $outPath"

  $font.Dispose(); $fmt.Dispose(); $brush.Dispose(); $g.Dispose(); $bmp.Dispose()
}

New-Icon 192 $true  118 'icon-192.png'
New-Icon 512 $true  300 'icon-512.png'
New-Icon 512 $false 220 'icon-maskable-512.png'
New-Icon 180 $false 108 'apple-touch-icon.png'

Write-Host '图标生成完毕！'
