Add-Type -AssemblyName System.Drawing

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

function New-Icon([int]$size, [string]$outFile, [bool]$rounded, [float]$scale, [bool]$transparentCorners) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.Clear([System.Drawing.Color]::Transparent)

  $rect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
  $gradient = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    $rect,
    [System.Drawing.ColorTranslator]::FromHtml("#c2406c"),
    [System.Drawing.ColorTranslator]::FromHtml("#7c2242"),
    45.0
  )

  if ($rounded) {
    $bg = New-RoundedPath 0 0 $size $size ($size * 0.23)
    $g.FillPath($gradient, $bg)
    $bg.Dispose()
  } else {
    $g.FillRectangle($gradient, $rect)
  }

  $glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
  $glowPath.AddEllipse(($size * -0.15), ($size * -0.25), ($size * 0.95), ($size * 0.95))
  $glow = New-Object System.Drawing.Drawing2D.PathGradientBrush($glowPath)
  $glow.CenterColor = [System.Drawing.Color]::FromArgb(70, 255, 255, 255)
  $glow.SurroundColors = [System.Drawing.Color[]]@([System.Drawing.Color]::FromArgb(0, 255, 255, 255))
  $g.FillPath($glow, $glowPath)
  $glow.Dispose()
  $glowPath.Dispose()

  $g.TranslateTransform($size / 2, $size / 2)
  $g.ScaleTransform($scale, $scale)
  $g.TranslateTransform(-$size / 2, -$size / 2)

  $cx = $size / 2
  $points = [System.Drawing.PointF[]]@(
    (New-Object System.Drawing.PointF(($cx - 44), ($size * 0.30))),
    (New-Object System.Drawing.PointF(($cx + 44), ($size * 0.30))),
    (New-Object System.Drawing.PointF(($cx + 30), ($size * 0.49))),
    (New-Object System.Drawing.PointF(($cx + 176), ($size * 0.80))),
    (New-Object System.Drawing.PointF(($cx - 176), ($size * 0.80))),
    (New-Object System.Drawing.PointF(($cx - 30), ($size * 0.49)))
  )

  $dressBrush = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml("#fff8f4"))
  $g.FillPolygon($dressBrush, $points)
  $dressBrush.Dispose()

  # neckline
  $bgColor = [System.Drawing.ColorTranslator]::FromHtml("#a52e59")
  $neck = New-Object System.Drawing.SolidBrush($bgColor)
  $neckW = $size * 0.11
  $neckH = $size * 0.055
  $g.FillEllipse($neck, ($cx - $neckW / 2), ($size * 0.275), $neckW, $neckH)
  $neck.Dispose()

  # waist ribbon
  $ribbon = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(70, 179, 48, 94))
  $ribbonH = $size * 0.018
  $g.FillRectangle($ribbon, ($cx - 34), ($size * 0.485), 68, $ribbonH)
  $ribbon.Dispose()

  $g.Flush()
  $g.Dispose()

  $stream = New-Object System.IO.MemoryStream
  $bmp.Save($stream, [System.Drawing.Imaging.ImageFormat]::Png)
  [System.IO.File]::WriteAllBytes($outFile, $stream.ToArray())
  $stream.Dispose()
  $bmp.Dispose()
}

$root = Join-Path (Split-Path $PSScriptRoot -Parent) "public"
New-Icon 512 (Join-Path $root "icon-512.png") $true 1.0 $true
New-Icon 192 (Join-Path $root "icon-192.png") $true 1.0 $true
New-Icon 180 (Join-Path $root "apple-icon.png") $false 0.92 $false
New-Icon 512 (Join-Path $root "icon-maskable-512.png") $false 0.78 $false
Write-Output "icons created"
