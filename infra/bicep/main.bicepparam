
using './main.bicep'

param location = 'centralindia'
param storageLocation = 'centralindia'
param keyVaultLocation = 'centralindia'
param postgresLocation = 'eastasia'
param documentIntelligenceLocation = 'eastus'
param functionLocation = 'centralindia'
param logicAppLocation = 'centralindia'
param registryLocation = 'centralindia'
param webLocation = 'centralindia'

param functionPlanName = 'ASP-rgclinicworksdev-90b3'
param existingWorkspaceResourceGroup = 'DefaultResourceGroup-CID'
param existingWorkspaceName = 'DefaultWorkspace-${readEnvironmentVariable('CLINICWORKS_SUBSCRIPTION_ID')}-CID'

param functionContentShareName = 'TODO-content-share'
param postgresAdminLogin = 'TODO-admin-login'
param postgresClientIpRuleName = 'ClientIPAddress'
param postgresAzureServicesRuleName = 'AllowAllAzureServicesAndResourcesWithinAzureIps'

param functionKey = readEnvironmentVariable('CLINICWORKS_FUNCTION_KEY')
param postgresAdminPassword = readEnvironmentVariable('CLINICWORKS_PG_PASSWORD', '')
param alertEmail = readEnvironmentVariable('CLINICWORKS_ALERT_EMAIL')
param clientIpAddress = readEnvironmentVariable('CLINICWORKS_CLIENT_IP', '')
param alertEmailReceiverName = readEnvironmentVariable('CLINICWORKS_ALERT_RECEIVER', 'email')
param imageTag = readEnvironmentVariable('CLINICWORKS_IMAGE_TAG', 'latest')
