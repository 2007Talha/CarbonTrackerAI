# PowerShell script to download and install Google Cloud CLI on Windows
$ErrorActionPreference = 'Stop'

$installerUrl = "https://dl.google.com/dl/cloudsdk/channels/rapid/GoogleCloudSDKInstaller.exe"
$installerPath = "$env:TEMP\GoogleCloudSDKInstaller.exe"

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "      Downloading Google Cloud CLI Installer...           " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "Source: $installerUrl"
Write-Host "Destination: $installerPath"

# Download the installer
Invoke-WebRequest -Uri $installerUrl -OutFile $installerPath

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "      Launching Google Cloud CLI Setup Wizard...          " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "Please complete the setup windows. After installation completes,"
Write-Host "make sure to RESTART your command prompt / terminal to refresh the environment variables."

# Run the installer
Start-Process -FilePath $installerPath -Wait

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "                     Next Steps                           " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "1. Restart your IDE / Terminal shell."
Write-Host "2. Run: gcloud auth login"
Write-Host "3. Run: gcloud config set project carbontracker-499611"
Write-Host "4. Deploy the app: gcloud builds submit --config=cloudbuild.yaml"
Write-Host "==========================================================" -ForegroundColor Green
