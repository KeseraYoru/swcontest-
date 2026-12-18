$ErrorActionPreference = 'Stop'
$sourceRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$outputRoot = Join-Path $sourceRoot 'releases'
[IO.Directory]::CreateDirectory($outputRoot) | Out-Null
$archivePath = Join-Path $outputRoot ('study-app-frontend-source-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.zip')
$sourceDirectories = @('app', 'components', 'docs', 'public', 'styles', 'utils', 'tests', 'scripts', '.cursor')
$sourceFiles = @('.gitignore', 'AGENTS.md', 'README.md', 'eslint.config.mjs', 'next.config.ts', 'package.json', 'package-lock.json', 'tsconfig.json')
$files = @()
foreach ($directory in $sourceDirectories) {
  $directoryPath = Join-Path $sourceRoot $directory
  if (Test-Path -LiteralPath $directoryPath) { $files += Get-ChildItem -LiteralPath $directoryPath -Recurse -File -Force }
}
foreach ($file in $sourceFiles) {
  $filePath = Join-Path $sourceRoot $file
  if (Test-Path -LiteralPath $filePath) { $files += Get-Item -LiteralPath $filePath -Force }
}
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$stream = [IO.File]::Open($archivePath, [IO.FileMode]::CreateNew)
$archive = [IO.Compression.ZipArchive]::new($stream, [IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($file in $files) {
    $relative = $file.FullName.Substring($sourceRoot.Length).TrimStart([char[]]'\/').Replace('\', '/')
    $relative = $relative.Replace([char]92, [char]47)
    if ($relative -match '(^|/)(node_modules|\.next|\.git|releases|coverage)(/|$)' -or $file.Name -like '.env*' -or $file.Extension -in @('.pem', '.key', '.tsbuildinfo')) { continue }
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $file.FullName, ('frontend/' + $relative), [IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally { $archive.Dispose(); $stream.Dispose() }
Write-Output $archivePath
