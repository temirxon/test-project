# Tiny static server for local preview. Reachable only from this computer.
param([int]$Port = 8080)

$root = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\') + '\'
$types = @{
    '.html' = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'text/javascript; charset=utf-8'
    '.svg'  = 'image/svg+xml'
    '.png'  = 'image/png'
    '.jpg'  = 'image/jpeg'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Site is running: http://localhost:$Port  (Ctrl+C to stop)"

try {
    while ($listener.IsListening) {
        # Wait in short steps so that Ctrl+C works
        $pending = $listener.GetContextAsync()
        while (-not $pending.Wait(200)) { }
        $context = $pending.Result
        $response = $context.Response
        try {
            $name = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath).TrimStart('/')
            if ($name -eq '') { $name = 'index.html' }
            $path = [IO.Path]::GetFullPath((Join-Path $root $name))
            $type = $types[[IO.Path]::GetExtension($path).ToLower()]

            # Serve only known file types from inside the project folder
            if ($type -and $path.StartsWith($root) -and (Test-Path -LiteralPath $path -PathType Leaf)) {
                $bytes = [IO.File]::ReadAllBytes($path)
                $response.ContentType = $type
            } else {
                $bytes = [Text.Encoding]::UTF8.GetBytes('404 Not Found')
                $response.StatusCode = 404
            }
            $response.Headers.Add('Cache-Control', 'no-store')
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
            Write-Host "$($response.StatusCode) /$name"
        } catch {
            Write-Host "Request failed: $($_.Exception.Message)"
        } finally {
            try { $response.Close() } catch { }
        }
    }
} finally {
    $listener.Close()
}
