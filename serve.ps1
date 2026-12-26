# Serves this folder's site at http://localhost:8765 (this PC only). Press Ctrl+C to stop.
$types = @{ 'index.html' = 'text/html'; 'style.css' = 'text/css'; 'script.js' = 'text/javascript' }
$server = New-Object System.Net.HttpListener
$server.Prefixes.Add('http://localhost:8765/')
$server.Start()
Write-Host 'Godna Ghar is running at http://localhost:8765'
try {
  while ($server.IsListening) {
    $wait = $server.GetContextAsync()
    while (-not $wait.AsyncWaitHandle.WaitOne(300)) { }
    $ctx = $wait.GetAwaiter().GetResult()
    try {
      $name = $ctx.Request.Url.AbsolutePath.TrimStart('/'); if (-not $name) { $name = 'index.html' }
      if ($types.ContainsKey($name)) {
        $bytes = [IO.File]::ReadAllBytes((Join-Path $PSScriptRoot $name))
        $ctx.Response.ContentType = $types[$name] + '; charset=utf-8'
        $ctx.Response.Headers.Add('Cache-Control', 'no-store')
        $ctx.Response.ContentLength64 = $bytes.Length
        if ($ctx.Request.HttpMethod -ne 'HEAD') { $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length) }
      } else { $ctx.Response.StatusCode = 404 }
    } catch { Write-Host $_ } finally { try { $ctx.Response.Close() } catch { } }
  }
} finally { $server.Close() }
