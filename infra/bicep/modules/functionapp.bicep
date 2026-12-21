@description('Region of the Function App, its plan and Application Insights.')
param location string

param functionAppName string
param functionPlanName string
param appInsightsName string
@description('Name of a new Log Analytics workspace. Used only when existingWorkspaceId is empty.')
param logAnalyticsWorkspaceName string

@description('Resource ID of an existing workspace. The portal put the current one in DefaultResourceGroup-CID.')
param existingWorkspaceId string = ''

@description('Storage account the Functions runtime uses (AzureWebJobsStorage and the content share).')
param runtimeStorageAccountName string

@description('Name of the file share that holds the app content (WEBSITE_CONTENTSHARE).')
param contentShareName string

param keyVaultName string
param blobContainerName string
param documentIntelligenceEndpoint string
param geminiModel string

resource runtimeStorage 'Microsoft.Storage/storageAccounts@2023-05-01' existing = {
  name: runtimeStorageAccountName
}

resource workspace 'Microsoft.OperationalInsights/workspaces@2023-09-01' = if (empty(existingWorkspaceId)) {
  name: logAnalyticsWorkspaceName
  location: location
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: 30
  }
}

var workspaceId = empty(existingWorkspaceId) ? workspace.id : existingWorkspaceId

resource appInsights 'Microsoft.Insights/components@2020-02-02' = {
  name: appInsightsName
  location: location
  kind: 'web'
  properties: {
    Application_Type: 'web'
    Flow_Type: 'Redfield'
    Request_Source: 'IbizaWebAppExtensionCreate'
    IngestionMode: 'LogAnalytics'
    RetentionInDays: 90
    WorkspaceResourceId: workspaceId
  }
}

resource plan 'Microsoft.Web/serverfarms@2024-04-01' = {
  name: functionPlanName
  location: location
  kind: 'functionapp'
  sku: {
    name: 'Y1'
    tier: 'Dynamic'
  }
  properties: {
    reserved: false
  }
}

var runtimeStorageConnection = 'DefaultEndpointsProtocol=https;AccountName=${runtimeStorage.name};AccountKey=${runtimeStorage.listKeys().keys[0].value};EndpointSuffix=${environment().suffixes.storage}'

func secretReference(vaultName string, secretName string) string =>
  '@Microsoft.KeyVault(SecretUri=https://${vaultName}${environment().suffixes.keyvaultDns}/secrets/${secretName}/)'

resource functionApp 'Microsoft.Web/sites@2024-04-01' = {
  name: functionAppName
  location: location
  kind: 'functionapp'
  tags: {
    'hidden-link: /app-insights-resource-id': appInsights.id
  }
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: plan.id
    httpsOnly: true
    siteConfig: {
      
      appSettings: [
        { name: 'FUNCTIONS_EXTENSION_VERSION', value: '~4' }
        { name: 'FUNCTIONS_WORKER_RUNTIME', value: 'node' }
        { name: 'WEBSITE_NODE_DEFAULT_VERSION', value: '~22' }
        { name: 'AzureWebJobsStorage', value: runtimeStorageConnection }
        { name: 'WEBSITE_CONTENTAZUREFILECONNECTIONSTRING', value: runtimeStorageConnection }
        { name: 'WEBSITE_CONTENTSHARE', value: contentShareName }
        { name: 'WEBSITE_RUN_FROM_PACKAGE', value: '1' }
        { name: 'APPLICATIONINSIGHTS_CONNECTION_STRING', value: appInsights.properties.ConnectionString }
        { name: 'STORAGE_CONNECTION_STRING', value: secretReference(keyVaultName, 'storage-connection-string') }
        { name: 'DATABASE_URL', value: secretReference(keyVaultName, 'db-url') }
        { name: 'GEMINI_API_KEY', value: secretReference(keyVaultName, 'gemini-api-key') }
        { name: 'DI_KEY', value: secretReference(keyVaultName, 'di-key') }
        { name: 'DATABASE_SSL', value: 'true' }
        { name: 'BLOB_CONTAINER', value: blobContainerName }
        { name: 'AI_PROVIDER', value: 'gemini' }
        { name: 'GEMINI_MODEL', value: geminiModel }
        { name: 'DI_ENDPOINT', value: documentIntelligenceEndpoint }
      ]
    }
  }
}

output functionAppName string = functionApp.name
output functionAppId string = functionApp.id
output functionAppUrl string = 'https://${functionApp.properties.defaultHostName}'
output principalId string = functionApp.identity.principalId
output appInsightsId string = appInsights.id
output appInsightsConnectionString string = appInsights.properties.ConnectionString
output workspaceId string = workspaceId
