# Cloud Deployment Exercises — AWS, Azure & Google Cloud

All three exercises reuse the **exact same [Dockerfile](file:///c:/Users/ADMIN/Desktop/Geo%20Agro/FieldSignal360/Dockerfile)** so you can learn each cloud provider independently without running them simultaneously.

---

## Exercise 1: Google Cloud Run (Fastest Container Exercise)

```bash
export PROJECT_ID="your-gcp-project-id"
export REGION="europe-west1"

gcloud services enable run.googleapis.com artifactregistry.googleapis.com cloudbuild.googleapis.com
gcloud builds submit FieldSignal360 --tag "$REGION-docker.pkg.dev/$PROJECT_ID/fieldsignal/web:v1"

gcloud run deploy fieldsignal360 \
  --image "$REGION-docker.pkg.dev/$PROJECT_ID/fieldsignal/web:v1" \
  --region "$REGION" \
  --port 3000 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,JWT_SECRET=change-me"
```

---

## Exercise 2: AWS App Runner / ECR

```bash
export AWS_REGION="eu-west-1"
export ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"
export ECR_URI="$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/fieldsignal360"

aws ecr create-repository --repository-name fieldsignal360 --region "$AWS_REGION"
aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"

docker build -t fieldsignal360:v1 FieldSignal360
docker tag fieldsignal360:v1 "$ECR_URI:v1"
docker push "$ECR_URI:v1"
# In AWS Console -> App Runner -> Create service -> Container registry (ECR) -> port 3000
```

---

## Exercise 3: Azure Container Apps / ACR

```bash
export RG="fieldsignal360-rg"
export LOC="westeurope"
export ACR="fieldsignal360acr"

az group create --name "$RG" --location "$LOC"
az acr create --resource-group "$RG" --name "$ACR" --sku Basic --admin-enabled true
az acr build --registry "$ACR" --image fieldsignal360:v1 FieldSignal360

az containerapp env create --name fieldsignal-env --resource-group "$RG" --location "$LOC"
az containerapp create \
  --name fieldsignal360 \
  --resource-group "$RG" \
  --environment fieldsignal-env \
  --image "$ACR.azurecr.io/fieldsignal360:v1" \
  --target-port 3000 \
  --ingress external \
  --registry-server "$ACR.azurecr.io"
```

> **Cost tip:** Tear down each cloud exercise (or scale to zero) when you finish learning it before starting the next provider.
