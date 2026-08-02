$lines = [System.IO.File]::ReadAllLines('C:\Projects\tgs-web\index.html')
for ($i = 4695; $i -le 4702 -and $i -lt $lines.Count) {
    Write-Host ('{0}: [{1}]' -f ($i+1), $lines[$i])
}
