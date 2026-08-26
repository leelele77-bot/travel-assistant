# ============ Generate LOVE TRAVEL app icons ============
# Design D: Morandi blue rounded square + cute American-style boy & girl + TRAVEL wordmark
# Drawn with GDI+ primitives (no design tools needed). Change colors below to recolor.
Add-Type -AssemblyName System.Drawing

$outDir = Join-Path $PSScriptRoot '..\icons'
New-Item -ItemType Directory -Force $outDir | Out-Null

# ---- Morandi palette ----
$bgBlue   = [System.Drawing.Color]::FromArgb(166, 184, 198)  # #A6B8C6
$hairBoy  = [System.Drawing.Color]::FromArgb(122, 106, 90)   # #7A6A5A
$hairGirl = [System.Drawing.Color]::FromArgb(160, 113, 79)   # #A0714F
$skin     = [System.Drawing.Color]::FromArgb(243, 217, 198)  # #F3D9C6
$cheek    = [System.Drawing.Color]::FromArgb(128, 217, 168, 165) # 50% #D9A8A5
$ink      = [System.Drawing.Color]::FromArgb(74, 71, 66)     # #4A4742
$bow      = [System.Drawing.Color]::FromArgb(217, 168, 165)  # #D9A8A5
$white    = [System.Drawing.Brushes]::White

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

function Draw-Icon([int]$size, [bool]$rounded, [float]$contentScale, [string]$fileName) {
  $k = $size / 128 * $contentScale          # scale factor (design space = 128x128)
  $off = ($size - 128 * $k) / 2             # centering offset

  $bmp = New-Object System.Drawing.Bitmap($size, $size)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)

  # ---- background ----
  $bgBrush = New-Object System.Drawing.SolidBrush($bgBlue)
  if ($rounded) {
    $bgPath = New-RoundedPath 0 0 $size $size ($size * 0.22)
    $g.FillPath($bgBrush, $bgPath)
    $bgPath.Dispose()
  } else {
    $g.FillRectangle($bgBrush, 0, 0, $size, $size)
  }

  # ---- soft light circles ----
  $soft1 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(38, 255, 255, 255))
  $soft2 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(25, 255, 255, 255))
  $g.FillEllipse($soft1, $off + (96 - 24) * $k, $off + (30 - 24) * $k, 48 * $k, 48 * $k)
  $g.FillEllipse($soft2, $off + (30 - 20) * $k, $off + (104 - 20) * $k, 40 * $k, 40 * $k)

  # ---- little heart (top center) ----
  $heartBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(217, 255, 255, 255))
  $hp = New-Object System.Drawing.Drawing2D.GraphicsPath
  $p0  = New-Object System.Drawing.PointF(($off + 64 * $k), ($off + 25.5 * $k))
  $c1  = New-Object System.Drawing.PointF(($off + 59.8 * $k), ($off + 20.6 * $k))
  $c2  = New-Object System.Drawing.PointF(($off + 53.5 * $k), ($off + 20.6 * $k))
  $e1  = New-Object System.Drawing.PointF(($off + 53.5 * $k), ($off + 26.2 * $k))
  $c3  = New-Object System.Drawing.PointF(($off + 53.5 * $k), ($off + 31.1 * $k))
  $c4  = New-Object System.Drawing.PointF(($off + 59.1 * $k), ($off + 33.9 * $k))
  $e2  = New-Object System.Drawing.PointF(($off + 64 * $k), ($off + 37.4 * $k))
  $c5  = New-Object System.Drawing.PointF(($off + 68.9 * $k), ($off + 33.9 * $k))
  $c6  = New-Object System.Drawing.PointF(($off + 74.5 * $k), ($off + 31.1 * $k))
  $e3  = New-Object System.Drawing.PointF(($off + 74.5 * $k), ($off + 26.2 * $k))
  $c7  = New-Object System.Drawing.PointF(($off + 74.5 * $k), ($off + 20.6 * $k))
  $c8  = New-Object System.Drawing.PointF(($off + 68.2 * $k), ($off + 20.6 * $k))
  $hp.AddBezier($p0, $c1, $c2, $e1)
  $hp.AddBezier($e1, $c3, $c4, $e2)
  $hp.AddBezier($e2, $c5, $c6, $e3)
  $hp.AddBezier($e3, $c7, $c8, $p0)
  $hp.CloseFigure()
  $g.FillPath($heartBrush, $hp)
  $hp.Dispose()

  # ---- boy (left) ----
  $boyHair = New-Object System.Drawing.SolidBrush($hairBoy)
  $skinBrush = New-Object System.Drawing.SolidBrush($skin)
  $inkBrush = New-Object System.Drawing.SolidBrush($ink)
  $cheekBrush = New-Object System.Drawing.SolidBrush($cheek)
  $g.FillEllipse($boyHair, $off + (40 - 25) * $k, $off + (43 - 25) * $k, 50 * $k, 50 * $k)
  $g.FillEllipse($skinBrush, $off + (40 - 21) * $k, $off + (51 - 21) * $k, 42 * $k, 42 * $k)
  $g.FillEllipse($inkBrush, $off + (33 - 2.6) * $k, $off + (51 - 2.6) * $k, 5.2 * $k, 5.2 * $k)
  $g.FillEllipse($inkBrush, $off + (47 - 2.6) * $k, $off + (51 - 2.6) * $k, 5.2 * $k, 5.2 * $k)
  $smilePen = New-Object System.Drawing.Pen($ink, [float](2.2 * $k))
  $smilePen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $smilePen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $g.DrawArc($smilePen, $off + 33 * $k, $off + 58 * $k, 14 * $k, 8 * $k, 180, 180)
  $g.FillEllipse($cheekBrush, $off + (27 - 5) * $k, $off + (56 - 5) * $k, 10 * $k, 10 * $k)
  $g.FillEllipse($cheekBrush, $off + (53 - 5) * $k, $off + (56 - 5) * $k, 10 * $k, 10 * $k)

  # ---- girl (right) ----
  $girlHair = New-Object System.Drawing.SolidBrush($hairGirl)
  $bowBrush = New-Object System.Drawing.SolidBrush($bow)
  $g.FillEllipse($girlHair, $off + (61 - 8.5) * $k, $off + (57 - 8.5) * $k, 17 * $k, 17 * $k)
  $g.FillEllipse($girlHair, $off + (103 - 8.5) * $k, $off + (57 - 8.5) * $k, 17 * $k, 17 * $k)
  $g.FillEllipse($girlHair, $off + (82 - 25) * $k, $off + (43 - 25) * $k, 50 * $k, 50 * $k)
  $bow1 = @(
    (New-Object System.Drawing.PointF(($off + 82 * $k), ($off + 15 * $k))),
    (New-Object System.Drawing.PointF(($off + 74 * $k), ($off + 7 * $k))),
    (New-Object System.Drawing.PointF(($off + 73 * $k), ($off + 19 * $k)))
  )
  $bow2 = @(
    (New-Object System.Drawing.PointF(($off + 82 * $k), ($off + 15 * $k))),
    (New-Object System.Drawing.PointF(($off + 90 * $k), ($off + 7 * $k))),
    (New-Object System.Drawing.PointF(($off + 91 * $k), ($off + 19 * $k)))
  )
  $g.FillPolygon($bowBrush, $bow1)
  $g.FillPolygon($bowBrush, $bow2)
  $g.FillEllipse($skinBrush, $off + (82 - 21) * $k, $off + (51 - 21) * $k, 42 * $k, 42 * $k)
  $g.FillEllipse($inkBrush, $off + (75 - 2.6) * $k, $off + (51 - 2.6) * $k, 5.2 * $k, 5.2 * $k)
  $g.FillEllipse($inkBrush, $off + (89 - 2.6) * $k, $off + (51 - 2.6) * $k, 5.2 * $k, 5.2 * $k)
  $g.DrawArc($smilePen, $off + 75 * $k, $off + 58 * $k, 14 * $k, 8 * $k, 180, 180)
  $g.FillEllipse($cheekBrush, $off + (69 - 5) * $k, $off + (56 - 5) * $k, 10 * $k, 10 * $k)
  $g.FillEllipse($cheekBrush, $off + (95 - 5) * $k, $off + (56 - 5) * $k, 10 * $k, 10 * $k)

  # ---- TRAVEL wordmark ----
  $font = New-Object System.Drawing.Font('Microsoft YaHei', [float](21 * $k), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $fmt = New-Object System.Drawing.StringFormat
  $fmt.Alignment = [System.Drawing.StringAlignment]::Center
  $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
  $textX = [float]($size / 2)
  $textY = [float]($off + 107 * $k)
  $g.DrawString('TRAVEL', $font, $white, $textX, $textY, $fmt)

  # ---- save ----
  $outPath = Join-Path $outDir $fileName
  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Host "Generated: $outPath"

  $font.Dispose(); $fmt.Dispose(); $smilePen.Dispose()
  $bgBrush.Dispose(); $soft1.Dispose(); $soft2.Dispose(); $heartBrush.Dispose()
  $boyHair.Dispose(); $girlHair.Dispose(); $skinBrush.Dispose(); $inkBrush.Dispose()
  $cheekBrush.Dispose(); $bowBrush.Dispose()
  $g.Dispose(); $bmp.Dispose()
}

Draw-Icon 512 $true  1.0   'icon-512.png'
Draw-Icon 192 $true  1.0   'icon-192.png'
Draw-Icon 512 $false 0.85  'icon-maskable-512.png'
Draw-Icon 180 $false 0.85  'apple-touch-icon.png'

Write-Host 'Icons done!'
