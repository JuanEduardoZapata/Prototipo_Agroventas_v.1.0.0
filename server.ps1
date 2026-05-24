$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

Write-Host ""
Write-Host " =========================================" -ForegroundColor DarkGreen
Write-Host "   Agroventas - Servidor local" -ForegroundColor Green
Write-Host " =========================================" -ForegroundColor DarkGreen
Write-Host ""

# --- Generar iconos con System.Drawing (.NET Framework integrado) ---
Write-Host "  Generando iconos..." -NoNewline
try {
    Add-Type -AssemblyName System.Drawing -ErrorAction Stop
    New-Item -ItemType Directory -Force -Path (Join-Path $root 'icons') | Out-Null

    foreach ($sz in @(192, 512)) {
        $bmp = New-Object System.Drawing.Bitmap($sz, $sz)
        $g   = [System.Drawing.Graphics]::FromImage($bmp)
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

        # Fondo oscuro
        $g.Clear([System.Drawing.Color]::FromArgb(26, 30, 36))

        # Circulo verde principal
        $m1    = [int]($sz * 0.10)
        $brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(94, 155, 45))
        $g.FillEllipse($brush, $m1, $m1, $sz - 2*$m1, $sz - 2*$m1)

        # Acento verde claro interior
        $m2     = [int]($sz * 0.34)
        $brush2 = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(158, 202, 108))
        $g.FillEllipse($brush2, $m2, $m2, $sz - 2*$m2, $sz - 2*$m2)

        $g.Dispose(); $brush.Dispose(); $brush2.Dispose()
        $bmp.Save((Join-Path $root "icons\icon-$sz.png"), [System.Drawing.Imaging.ImageFormat]::Png)
        $bmp.Dispose()
    }
    Write-Host " OK" -ForegroundColor Green
} catch {
    Write-Host " (omitido)" -ForegroundColor Yellow
    Write-Host "  Aviso: $($_.Exception.Message)" -ForegroundColor DarkYellow
}

# --- Iniciar servidor HTTP ---
$url = 'http://localhost:5173/'
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($url)

try {
    $listener.Start()
} catch {
    Write-Host ""
    Write-Host "  ERROR: No se pudo iniciar el servidor en el puerto 5173." -ForegroundColor Red
    Write-Host "  Verifica que el puerto no este ocupado por otra app." -ForegroundColor Red
    Write-Host ""
    Read-Host "  Presiona Enter para salir"
    exit 1
}

Write-Host ""
Write-Host "  Servidor activo en: $url" -ForegroundColor Cyan
Write-Host "  Cierra esta ventana para detener." -ForegroundColor DarkGray
Write-Host ""

Start-Process $url

$mime = @{
    '.html'        = 'text/html; charset=utf-8'
    '.htm'         = 'text/html; charset=utf-8'
    '.js'          = 'application/javascript; charset=utf-8'
    '.css'         = 'text/css; charset=utf-8'
    '.png'         = 'image/png'
    '.jpg'         = 'image/jpeg'
    '.jpeg'        = 'image/jpeg'
    '.gif'         = 'image/gif'
    '.svg'         = 'image/svg+xml'
    '.ico'         = 'image/x-icon'
    '.json'        = 'application/json'
    '.webmanifest' = 'application/manifest+json'
    '.txt'         = 'text/plain; charset=utf-8'
    '.webp'        = 'image/webp'
}

try {
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response

        try {
            # LocalPath ya decodifica %20 -> espacio
            $rel = $req.Url.LocalPath.TrimStart('/')
            if ($rel -eq '') { $rel = 'index.html' }

            $file = Join-Path $root $rel

            if (Test-Path $file -PathType Leaf) {
                $ext     = [System.IO.Path]::GetExtension($file).ToLower()
                $ctype   = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
                $bytes   = [System.IO.File]::ReadAllBytes($file)
                $res.StatusCode      = 200
                $res.ContentType     = $ctype
                $res.ContentLength64 = $bytes.Length
                $res.OutputStream.Write($bytes, 0, $bytes.Length)
            } else {
                $body = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $rel")
                $res.StatusCode      = 404
                $res.ContentType     = 'text/plain'
                $res.ContentLength64 = $body.Length
                $res.OutputStream.Write($body, 0, $body.Length)
            }
        } catch { }

        try { $res.Close() } catch { }
    }
} finally {
    $listener.Stop()
}
