

targetScope = 'resourceGroup'

@description('Default region.')
param location string = resourceGroup().location

param storageLocation string = location
param keyVaultLocation string = location
param postgresLocation string = location
param documentIntelligenceLocation string = location

@description('Region of the Function App, its plan, Application Insights and the workspace.')
param functionLocation string = location

param logicAppLocation string = location

@description('Region of the registry and the pull identity.')
param registryLocation string = location

@description('Region of the Linux plan and the Web Apps.')
param webLocation string = location



param storageAccountName string = 'stclinicworks2004'
param blobContainerName string = 'documents'
param keyVaultName string = 'kv-clinicworks-2004'
param postgresServerName string = 'psql-clinicworks-dev-2004'
param documentIntelligenceName string = 'di-clinicworks-2004'
param functionAppName string = 'func-clinicworks-dev-2004'
param functionPlanName string
param appInsightsName string = 'func-clinicworks-dev-2004'
@description('Name of a new workspace, used only when no existing one is given below.')
param logAnalyticsWorkspaceName string = 'log-clinicworks-dev'

@description('Resource group of an existing Log Analytics workspace. Empty: create logAnalyticsWorkspaceName here.')
param existingWorkspaceResourceGroup string = ''
param existingWorkspaceName string = ''
param logicAppName string = 'logic-clinicworks-dev'
param registryName string = 'acrclinicworks2004'
param pullIdentityName string = 'id-clinicworks-acrpull'
param webPlanName string = 'asp-clinicworks-dev'
param backendAppName string = 'app-clinicworks-backend-dev-2004'
param frontendAppName string = 'app-clinicworks-frontend-dev-2004'



param postgresAdminLogin string

@secure()
@description('PostgreSQL administrator password. Leave empty for the existing server; required for a new one.')
param postgresAdminPassword string = ''

@description('Your public IP address for the PostgreSQL firewall. Empty: no rule.')
param clientIpAddress string = ''

param postgresClientIpRuleName string
param postgresAzureServicesRuleName string

@description('Storage account the Functions runtime uses. Can be the same as storageAccountName.')
param functionRuntimeStorageAccountName string = storageAccountName

@description('WEBSITE_CONTENTSHARE of the Function App.')
param functionContentShareName string

param geminiModel string = 'gemini-3.5-flash-lite'

@secure()
@minLength(1)
@description('Function host key that the Logic App sends to the functions.')
param functionKey string

@description('Image tag for both Web Apps. The pipeline sets a new tag after each build.')
param imageTag string = 'latest'

@description('Email address for the alerts.')
param alertEmail string

param alertEmailReceiverName string = 'email'



module storage 'modules/storage.bicep' = {
  name: 'storage'
  params: {
    location: storageLocation
    storageAccountName: storageAccountName
    containerName: blobContainerName
  }
}

module keyVault 'modules/keyvault.bicep' = {
  name: 'keyvault'
  params: {
    location: keyVaultLocation
    keyVaultName: keyVaultName
  }
}

module postgres 'modules/postgres.bicep' = {
  name: 'postgres'
  params: {
    location: postgresLocation
    serverName: postgresServerName
    administratorLogin: postgresAdminLogin
    administratorLoginPassword: postgresAdminPassword
    clientIpAddress: clientIpAddress
    clientIpRuleName: postgresClientIpRuleName
    azureServicesRuleName: postgresAzureServicesRuleName
  }
}

module ai 'modules/ai.bicep' = {
  name: 'ai'
  params: {
    location: documentIntelligenceLocation
    documentIntelligenceName: documentIntelligenceName
  }
}

module functionApp 'modules/functionapp.bicep' = {
  name: 'functionapp'
  params: {
    location: functionLocation
    functionAppName: functionAppName
    functionPlanName: functionPlanName
    appInsightsName: appInsightsName
    logAnalyticsWorkspaceName: logAnalyticsWorkspaceName
    existingWorkspaceId: empty(existingWorkspaceName)
      ? ''
      : resourceId(existingWorkspaceResourceGroup, 'Microsoft.OperationalInsights/workspaces', existingWorkspaceName)
    runtimeStorageAccountName: functionRuntimeStorageAccountName
    contentShareName: functionContentShareName
    keyVaultName: keyVault.outputs.keyVaultName
    blobContainerName: blobContainerName
    documentIntelligenceEndpoint: ai.outputs.endpoint
    geminiModel: geminiModel
  }
  dependsOn: [
    storage
  ]
}

module logicApp 'modules/logicapp.bicep' = {
  name: 'logicapp'
  params: {
    location: logicAppLocation
    logicAppName: logicAppName
    functionAppUrl: functionApp.outputs.functionAppUrl
    functionKey: functionKey
  }
}

module acr 'modules/acr.bicep' = {
  name: 'acr'
  params: {
    location: registryLocation
    registryName: registryName
    pullIdentityName: pullIdentityName
  }
}

module webApps 'modules/webapps.bicep' = {
  name: 'webapps'
  params: {
    location: webLocation
    planName: webPlanName
    backendAppName: backendAppName
    frontendAppName: frontendAppName
    registryLoginServer: acr.outputs.loginServer
    pullIdentityId: acr.outputs.pullIdentityId
    pullIdentityClientId: acr.outputs.pullIdentityClientId
    imageTag: imageTag
    keyVaultName: keyVault.outputs.keyVaultName
    blobContainerName: blobContainerName
    appInsightsConnectionString: functionApp.outputs.appInsightsConnectionString
    appInsightsId: functionApp.outputs.appInsightsId
  }
}

module roles 'modules/roles.bicep' = {
  name: 'roles'
  params: {
    keyVaultName: keyVault.outputs.keyVaultName
    registryName: acr.outputs.registryName
    secretReaderPrincipalIds: [
      functionApp.outputs.principalId
      webApps.outputs.backendPrincipalId
    ]
    pullIdentityPrincipalId: acr.outputs.pullIdentityPrincipalId
  }
}

module monitoring 'modules/monitoring.bicep' = {
  name: 'monitoring'
  params: {
    location: functionLocation
    alertEmail: alertEmail
    alertEmailReceiverName: alertEmailReceiverName
    targetRegions: {
      webPlan: webLocation
      postgres: postgresLocation
      backend: webLocation
      frontend: webLocation
      function: functionLocation
      logicApp: logicAppLocation
      appInsights: functionLocation
    }
    appInsightsId: functionApp.outputs.appInsightsId
    webPlanId: webApps.outputs.planId
    postgresServerId: postgres.outputs.serverId
    backendAppId: webApps.outputs.backendAppId
    frontendAppId: webApps.outputs.frontendAppId
    functionAppId: functionApp.outputs.functionAppId
    logicAppId: logicApp.outputs.logicAppId
    frontendUrl: webApps.outputs.frontendUrl
  }
}

output functionAppUrl string = functionApp.outputs.functionAppUrl
output frontendUrl string = webApps.outputs.frontendUrl
output registryLoginServer string = acr.outputs.loginServer
