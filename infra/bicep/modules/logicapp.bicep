@description('Region of the Logic App.')
param location string

param logicAppName string

@description('Address of the Function App, for example https://func-clinicworks-dev-2004.azurewebsites.net (no slash at the end).')
param functionAppUrl string

@secure()
@description('Function host key (logic-app) that the HTTP actions send as x-functions-key.')
param functionKey string


var workflow = loadJsonContent('../../logic-app/workflow.json')

resource logicApp 'Microsoft.Logic/workflows@2019-05-01' = {
  name: logicAppName
  location: location
  properties: {
    state: 'Enabled'
    definition: workflow.definition
    parameters: {
      functionAppUrl: {
        value: functionAppUrl
      }
      functionKey: {
        value: functionKey
      }
      '$connections': {
        value: {}
      }
    }
  }
}

output logicAppId string = logicApp.id
