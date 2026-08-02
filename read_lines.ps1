$lines = Get-Content 'index.html'
$start = 4560; $end = 4590
for ($i = $start; $i -le $end; $i++) {
    Write-Host "Line $($i+1): $($lines[$i])"
}
