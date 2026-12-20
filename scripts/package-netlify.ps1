$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$sourceDirectory = Join-Path $repositoryRoot 'dist'
$archivePath = Join-Path $repositoryRoot 'quickeee-netlify.zip'

if (-not (Test-Path -LiteralPath $sourceDirectory -PathType Container)) {
  throw "Build output directory not found: $sourceDirectory"
}

if (Test-Path -LiteralPath $archivePath) {
  Remove-Item -LiteralPath $archivePath -Force
}

$archive = [System.IO.Compression.ZipFile]::Open(
  $archivePath,
  [System.IO.Compression.ZipArchiveMode]::Create
)

try {
  Get-ChildItem -LiteralPath $sourceDirectory -Recurse -File | ForEach-Object {
    $relativePath = $_.FullName.Substring($sourceDirectory.Length)
    $entryName = $relativePath.TrimStart([char[]]@([IO.Path]::DirectorySeparatorChar, [IO.Path]::AltDirectorySeparatorChar)).Replace('\', '/')

    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $archive,
      $_.FullName,
      $entryName,
      [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
  }
}
finally {
  $archive.Dispose()
}

$verificationArchive = [System.IO.Compression.ZipFile]::OpenRead($archivePath)
try {
  $entryNames = @($verificationArchive.Entries | ForEach-Object { $_.FullName })
  if (-not ($entryNames -contains 'index.html')) {
    throw 'The Netlify archive is missing index.html.'
  }
  if (-not ($entryNames -contains '_redirects')) {
    throw 'The Netlify archive is missing the SPA redirects file.'
  }
  if ($entryNames | Where-Object { $_.Contains('\') }) {
    throw 'The Netlify archive contains Windows-style path separators.'
  }
}
finally {
  $verificationArchive.Dispose()
}

Write-Output "Created $archivePath with $($entryNames.Count) files."
