@description('Region of the registry and the identity.')
param location string

@description('Registry name. Globally unique, letters and digits only.')
param registryName string

param pullIdentityName string

resource registry 'Microsoft.ContainerRegistry/registries@2025-04-01' = {
  name: registryName
  location: location
  sku: {
    name: 'Basic'
  }
  properties: {
    adminUserEnabled: false
    anonymousPullEnabled: false
    dataEndpointEnabled: false
    encryption: {
      status: 'disabled'
    }
    policies: {
      
      azureADAuthenticationAsArmPolicy: {
        status: 'enabled'
      }
    }
  }
}


resource pullIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: pullIdentityName
  location: location
}

output registryName string = registry.name
output loginServer string = registry.properties.loginServer
output pullIdentityId string = pullIdentity.id
output pullIdentityClientId string = pullIdentity.properties.clientId
output pullIdentityPrincipalId string = pullIdentity.properties.principalId
