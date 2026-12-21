@description('Region of the plan and the Web Apps.')
param location string

param planName string
param backendAppName string
param frontendAppName string

@description('Login server of the registry, for example acrclinicworks2004.azurecr.io.')
param registryLoginServer string

param pullIdentityId string
param pullIdentityClientId string

@description('Image tag to run. The pipeline deploys a new tag on every build; a Bicep deployment sets this one.')
param imageTag string

param keyVaultName string
param blobContainerName string
param appInsightsConnectionString string
param appInsightsId string

resource plan 'Microsoft.Web/serverfarms@2024-04-01' = {
  name: planName
  location: location
  kind: 'linux'
  sku: {
    name: 'B1'
    tier: 'Basic'
  }
  properties: {
    reserved: true 
  }
}

func secretReference(vaultName string, secretName string) string =>
  '@Microsoft.KeyVault(SecretUri=https://${vaultName}${environment().suffixes.keyvaultDns}/secrets/${secretName}/)'


resource backend 'Microsoft.Web/sites@2024-04-01' = {
  name: backendAppName
  location: location
  kind: 'app,linux,container'
  tags: {
    'hidden-link: /app-insights-resource-id': appInsightsId
  }
  identity: {
    type: 'SystemAssigned, UserAssigned'
    userAssignedIdentities: {
      '${pullIdentityId}': {}
    }
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    keyVaultReferenceIdentity: 'SystemAssigned'
    siteConfig: {
      linuxFxVersion: 'DOCKER|${registryLoginServer}/clinicworks-backend:${imageTag}'
      acrUseManagedIdentityCreds: true
      acrUserManagedIdentityID: pullIdentityClientId
      healthCheckPath: '/health'
      alwaysOn: false 
      appSettings: [
        { name: 'WEBSITES_PORT', value: '8080' }
        { name: 'DATABASE_URL', value: secretReference(keyVaultName, 'db-url') }
        { name: 'STORAGE_CONNECTION_STRING', value: secretReference(keyVaultName, 'storage-connection-string') }
        { name: 'LOGIC_APP_TRIGGER_URL', value: secretReference(keyVaultName, 'logic-app-trigger-url') }
        { name: 'DATABASE_SSL', value: 'true' }
        { name: 'BLOB_CONTAINER', value: blobContainerName }
        { name: 'LOGIC_APP_TIMEOUT_MS', value: '15000' }
        { name: 'APPLICATIONINSIGHTS_CONNECTION_STRING', value: appInsightsConnectionString }
        { name: 'ApplicationInsightsAgent_EXTENSION_VERSION', value: '~3' }
      ]
    }
  }
}

resource frontend 'Microsoft.Web/sites@2024-04-01' = {
  name: frontendAppName
  location: location
  kind: 'app,linux,container'
  tags: {
    'hidden-link: /app-insights-resource-id': appInsightsId
  }
  identity: {
    type: 'SystemAssigned, UserAssigned'
    userAssignedIdentities: {
      '${pullIdentityId}': {}
    }
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    siteConfig: {
      linuxFxVersion: 'DOCKER|${registryLoginServer}/clinicworks-frontend:${imageTag}'
      acrUseManagedIdentityCreds: true
      acrUserManagedIdentityID: pullIdentityClientId
      healthCheckPath: '/'
      alwaysOn: false 
      appSettings: [
        { name: 'WEBSITES_PORT', value: '8080' }
        { name: 'BACKEND_URL', value: 'https://${backend.properties.defaultHostName}' }
      ]
    }
  }
}

output planId string = plan.id
output backendAppId string = backend.id
output frontendAppId string = frontend.id
output backendPrincipalId string = backend.identity.principalId
output frontendUrl string = 'https://${frontend.properties.defaultHostName}'
