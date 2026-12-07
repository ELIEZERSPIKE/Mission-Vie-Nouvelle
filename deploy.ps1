Write-Host "Build en cours..."
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Le build a echoue, arret du deploiement." -ForegroundColor Red
    exit 1
}

Write-Host "Envoi des fichiers..."
scp -r .\dist\* mvn:public_html/

# Le joker * ignore les fichiers caches : on envoie .htaccess a part s'il existe
if (Test-Path .\dist\.htaccess) {
    scp .\dist\.htaccess mvn:public_html/
}

Write-Host "Deploiement termine."