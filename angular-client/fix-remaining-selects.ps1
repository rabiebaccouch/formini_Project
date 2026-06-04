# final-fixes.ps1
Write-Host "Applying final fixes..." -ForegroundColor Green

# Fix creer-cours.component.ts - change $idx to $index
$file = "src/app/features/formateur/creer-cours/creer-cours.component.ts"
if (Test-Path $file) {
    $content = Get-Content $file -Raw
    $content = $content -replace '\$idx', '$index'
    Set-Content $file $content -NoNewline
    Write-Host "Fixed creer-cours.component.ts" -ForegroundColor Yellow
}

# Fix etudiants.component.ts - add null check
$file = "src/app/features/formateur/etudiants/etudiants.component.ts"
if (Test-Path $file) {
    $content = Get-Content $file -Raw
    $content = $content -replace 's\.score>=70', 's.score && s.score>=70'
    Set-Content $file $content -NoNewline
    Write-Host "Fixed etudiants.component.ts" -ForegroundColor Yellow
}

Write-Host "All fixes applied!" -ForegroundColor Green
Write-Host "Now manually add toggle methods to settings.component.ts" -ForegroundColor Cyan