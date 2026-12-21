@description('Region of the PostgreSQL server.')
param location string

@description('PostgreSQL Flexible Server name. Globally unique.')
param serverName string

@description('Administrator user name. It cannot be changed after the server is created.')
param administratorLogin string

@secure()
@description('Administrator password. Leave empty for the existing server: the password is then not sent and stays as it is. Required for a new server.')
param administratorLoginPassword string = ''

@description('Your public IP address, allowed through the firewall. Leave empty to skip the rule.')
param clientIpAddress string = ''

@description('Name of the firewall rule for your IP address.')
param clientIpRuleName string

@description('Name of the rule that allows Azure services.')
param azureServicesRuleName string

resource server 'Microsoft.DBforPostgreSQL/flexibleServers@2024-08-01' = {
  name: serverName
  location: location
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    version: '16'
    administratorLogin: administratorLogin
    administratorLoginPassword: empty(administratorLoginPassword) ? null : administratorLoginPassword
    storage: {
      storageSizeGB: 32
      autoGrow: 'Disabled'
      tier: 'P4'
      iops: 120
      type: 'Premium_LRS'
    }
    authConfig: {
      activeDirectoryAuth: 'Disabled'
      passwordAuth: 'Enabled'
    }
    dataEncryption: {
      type: 'SystemManaged'
    }
    highAvailability: {
      mode: 'Disabled'
    }
    network: {
      publicNetworkAccess: 'Enabled'
    }
  }
}


resource allowAzureServices 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2024-08-01' = {
  parent: server
  name: azureServicesRuleName
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
}

resource allowClientIp 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2024-08-01' = if (!empty(clientIpAddress)) {
  parent: server
  name: clientIpRuleName
  properties: {
    startIpAddress: clientIpAddress
    endIpAddress: clientIpAddress
  }
}

output serverId string = server.id
output serverFqdn string = server.properties.fullyQualifiedDomainName
