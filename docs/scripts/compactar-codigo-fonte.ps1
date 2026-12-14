$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$manifest = Join-Path $root 'docs/manifesto-codigo-fonte.txt'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$out = Join-Path (Split-Path $root -Parent) "SystemCImob-codigo-fonte-$stamp.zip"
$archive = [System.IO.Compression.ZipFile]::Open($out, 'Create')
try {
    foreach ($line in Get-Content -LiteralPath $manifest -Encoding UTF8) {
        $rel = $line.Trim()
        if (!$rel) { continue }
        if ($rel -match '(^|/)(\.git|node_modules|dist|build|coverage|uploads|backups|test-results|playwright-report|\.cache)(/|$)' -or $rel -match '(^|/)\.env(\..*)?$' -and $rel -notmatch '(^|/)\.env\.example$') { throw "Caminho proibido: $rel" }
        $full = [IO.Path]::GetFullPath((Join-Path $root $rel))
        if (!$full.StartsWith($root + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw "Caminho externo: $rel" }
        if (!(Test-Path -LiteralPath $full -PathType Leaf)) { throw "Arquivo ausente: $rel" }
        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $full, $rel)
    }
} catch {
    $archive.Dispose()
    Remove-Item -LiteralPath $out -Force
    throw
} finally { $archive.Dispose() }
Write-Host "Arquivo criado: $out"
