@description('Region of Document Intelligence.')
param location string

@description('Document Intelligence account name. It is also the endpoint subdomain, so it must be globally unique.')
param documentIntelligenceName string

resource documentIntelligence 'Microsoft.CognitiveServices/accounts@2024-10-01' = {
  name: documentIntelligenceName
  location: location
  kind: 'FormRecognizer'
  sku: {
    name: 'F0'
  }
  properties: {
    customSubDomainName: documentIntelligenceName
    publicNetworkAccess: 'Enabled'
    networkAcls: {
      defaultAction: 'Allow'
    }
  }
}


output endpoint string = documentIntelligence.properties.endpoint
