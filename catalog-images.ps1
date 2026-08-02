# catalog-images.ps1
# Scans images/ subdirectories for image files and rewrites the portfolio-catalog
# <script type="application/json" id="portfolio-catalog">...</script> block in index.html

$baseDir = "C:\Projects\tgs-web\images"
$htmlFile = "C:\Projects\tgs-web\index.html"

$cats = @(
    @{ key = "vehicles";              label = "Vehicle Graphics" }
    @{ key = "decals_labels";         label = "Decals & Labels" }
    @{ key = "graphic_design";        label = "Graphic Design" }
    @{ key = "large_format";          label = "Large Format" }
    @{ key = "promo";                 label = "Promo" }
    @{ key = "signage";               label = "Signage" }
    @{ key = "small_format";          label = "Small Format" }
    @{ key = "wall_decals";           label = "Wall Decals" }
)

$exts = @(".jpg",".jpeg",".png",".gif",".webp",".svg")

$catalogEntries = @()

foreach ($cat in $cats) {
    $dir = Join-Path $baseDir $cat.key
    
    $files = Get-ChildItem -LiteralPath $dir -File | Where-Object {
        $_.Extension -in $exts
    } | Sort-Object Name

    if ($files.Count -eq 0) {
        Write-Host "  [skip] $($cat.key) - no images" -ForegroundColor DarkGray
        continue
    }

    $relativePaths = @()
    foreach ($f in $files) {
        $relativePaths += "images/$($cat.key)/$($f.Name)"
    }

    $entry = @{
        key   = $cat.key
        name  = $cat.label
        count = $files.Count
        files = $relativePaths
    }
    $catalogEntries += $entry

    Write-Host "  [$($cat.key)] $($files.Count) image(s)" -ForegroundColor Green
}

# Build JSON string
$lines = @()
$lines += "{"

for ($i = 0; $i -lt $catalogEntries.Count; $i++) {
    $e = $catalogEntries[$i]
    $comma = if ($i -lt ($catalogEntries.Count - 1)) { "," } else { "" }
    
    $escapedName = $e.name.Replace("&", "\u0026")

    $lines += "    `"$($e.key)`":  {"
    $lines += "        `"name`":  `"$escapedName`","
    $lines += "        `"count`":  $($e.count),"
    $lines += "        `"files`":  ["

    for ($j = 0; $j -lt $e.files.Count; $j++) {
        $fileComma = if ($j -lt ($e.files.Count - 1)) { "," } else { "" }
        $lines += "            `"$($e.files[$j])`"$fileComma"
    }

    $lines += "        ]"
    $lines += "    }$comma"
}

$lines += "}"
$jsonContent = $lines -join "`n"

# Read the HTML file as raw text
$html = Get-Content $htmlFile -Raw

# Find and replace using string operations instead of regex backreferences
$startTag = '<script type="application/json" id="portfolio-catalog">'
$endTag = '</script>'

$startIdx = $html.IndexOf($startTag)
if ($startIdx -eq -1) {
    Write-Error "Could not find start tag in index.html"
    exit 1
}

# Find the closing </script> that follows this block (first occurrence after start)
$afterStart = $html.Substring($startIdx + $startTag.Length)
$endIdxInRest = $afterStart.IndexOf($endTag)
if ($endIdxInRest -eq -1) {
    Write-Error "Could not find closing </script> tag"
    exit 1
}

# Build new HTML: everything before start tag + new content + everything after closing tag
$before = $html.Substring(0, $startIdx + $startTag.Length)
$after = $html.Substring($startIdx + $startTag.Length + $endIdxInRest)

$htmlNew = $before + "`n" + $jsonContent + "`n" + $after
$htmlNew | Set-Content $htmlFile -NoNewline

Write-Host ""
Write-Host "Done. Portfolio catalog updated with $($catalogEntries.Count) categories." -ForegroundColor Cyan
