# update-portfolio.ps1
# Scans all category image directories and injects the complete file listing
# into index.html as embedded JSON, so every file is automatically included
# in its category view and the "All Projects" overview.
# Run this after adding or removing images to keep the portfolio in sync.

$ErrorActionPreference = 'Stop'
$scriptDir = Split-Path $MyInvocation.MyCommand.Path -Parent
$root      = $scriptDir  # Script lives inside tgs-web; root IS the project directory

$categoryDirs = @(
    @{ key='vehicles';       dir='vehicles' }
    @{ key='decals_labels';  dir='decals_labels' }
    @{ key='wall_decals';    dir='wall_decals' }
    @{ key='graphic_design'; dir='graphic_design' }
    @{ key='large_format';   dir='large_format' }
    @{ key='promo';          dir='promo' }
    @{ key='signage';        dir='signage' }
    @{ key='small_format';   dir='small_format' }
)

$validExts = @('.jpg','.jpeg','.png','.gif','.webp','.svg','.bmp')

function Get-CategoryName {
    param([string]$key)
    $names = @{
        'vehicles'       = 'Vehicle Graphics'
        'decals_labels'  = 'Decals & Labels'
        'wall_decals'    = 'Wall Decals'
        'graphic_design' = 'Graphic Design'
        'large_format'   = 'Large Format'
        'promo'          = 'Promo'
        'signage'        = 'Signage'
        'small_format'   = 'Small Format'
    }
    return $names[$key]
}

# ── Scan directories and build JSON catalog ────────────────────────────────
Write-Host "`nScanning image directories..." -ForegroundColor Cyan

$catalogObj = New-Object 'System.Collections.Generic.Dictionary[string,object]'

foreach ($cat in $categoryDirs) {
    $imgDir   = Join-Path (Join-Path $root 'images') $cat.dir
    $name     = Get-CategoryName $cat.key
    $files    = @()

    if (Test-Path $imgDir) {
        Get-ChildItem -LiteralPath $imgDir -File |
            Where-Object { $validExts -contains $_.Extension.ToLower() } |
            Sort-Object Name | ForEach-Object {
                $files += "images/$($cat.dir)/$($_.Name)"
            }
    }

    Write-Host "  $($name): $($files.Count) files" -ForegroundColor Gray

    # Use ordered hashtable so JSON keys come out in insertion order
    $entry = New-Object 'System.Collections.Specialized.OrderedDictionary'
    $entry.Add('name', $name) | Out-Null
    $entry.Add('count', $files.Count) | Out-Null
    $entry.Add('files', $files) | Out-Null

    $catalogObj[$cat.key] = $entry
}

$totalImages = ($categoryDirs | ForEach-Object {
    $imgDir = Join-Path (Join-Path $root 'images') $_.dir
    if (Test-Path $imgDir) {
        Get-ChildItem -LiteralPath $imgDir -File | Where-Object {
            $validExts -contains $_.Extension.ToLower()
        } | Measure-Object | Select-Object -ExpandProperty Count
    } else { 0 }
} | Measure-Object -Sum).Sum

Write-Host "`nTotal images found: $totalImages" -ForegroundColor Green

# ── Build pretty-printed JSON for readability ──────────────────────────────
$jsonText = $catalogObj | ConvertTo-Json -Depth 4 -Compress:$false

# Escape closing script tags to prevent XSS / premature tag closure
$escapedJson = $jsonText -replace '</', '<`/ '

# ── Inject into index.html ─────────────────────────────────────────────────
$htmlPath   = Join-Path $root 'index.html'
$htmlContent = Get-Content $htmlPath -Raw

$injectTag = @"
<script type="application/json" id="portfolio-catalog">
$escapedJson
</script>
"@

if ($htmlContent -match '(?s)<script[^>]*id\s*=\s*["\x27]portfolio-catalog["\x27][^>]*>.*?</script>') {
    # Replace existing catalog block
    $htmlContent = $htmlContent -replace '(?s)(<script[^>]*id\s*=\s*["\x27]portfolio-catalog["\x27][^>]*>).*?(</script>)', "`${1}$injectTag`$2"
} else {
    # Inject before </body>
    $htmlContent = $htmlContent -replace '(\s*)</body>', "$injectTag`n`$1</body>"
}

[System.IO.File]::WriteAllText($htmlPath, $htmlContent, [System.Text.UTF8Encoding]$false)

Write-Host "`nindex.html updated with dynamic file catalog." -ForegroundColor Green
Write-Host "Run this script after adding/removing images in any category directory.`n" -ForegroundColor Yellow
