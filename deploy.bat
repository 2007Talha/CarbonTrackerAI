@echo off
SET GCLOUD="C:\Users\Talha\AppData\Local\Google\Cloud SDK\google-cloud-sdk\bin\gcloud.cmd"
SET PROJECT=carbontracker-499611
SET REGION=us-central1
SET REPO=carbon-tracker-repo
SET SERVICE=carbontracker-app

echo ==========================================
echo  Step 1: Creating Artifact Registry repo
echo ==========================================
%GCLOUD% artifacts repositories create %REPO% ^
  --repository-format=docker ^
  --location=%REGION% ^
  --description="Carbon Tracker Docker Repository" ^
  --project=%PROJECT%

echo ==========================================
echo  Step 2: Configure Docker auth
echo ==========================================
%GCLOUD% auth configure-docker %REGION%-docker.pkg.dev --quiet --project=%PROJECT%

echo ==========================================
echo  Step 3: Submit Cloud Build & Deploy
echo ==========================================
%GCLOUD% builds submit . ^
  --config=cloudbuild.yaml ^
  --project=%PROJECT% ^
  --substitutions=_REGION=%REGION%,_REPOSITORY=%REPO%,_SERVICE_NAME=%SERVICE%

echo ==========================================
echo  DONE! Fetching service URL...
echo ==========================================
%GCLOUD% run services describe %SERVICE% ^
  --region=%REGION% ^
  --project=%PROJECT% ^
  --format="value(status.url)"
