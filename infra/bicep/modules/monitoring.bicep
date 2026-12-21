@description('Region for the availability test and the log search alerts (the region of Application Insights).')
param location string

@description('Email address that receives the alerts.')
param alertEmail string

@description('Name of the email receiver inside the action group.')
param alertEmailReceiverName string = 'email'

param appInsightsId string
param webPlanId string
param postgresServerId string
param backendAppId string
param frontendAppId string
param functionAppId string
param logicAppId string

@description('Address of the frontend, for example https://app-clinicworks-frontend-dev-2004.azurewebsites.net.')
param frontendUrl string

@description('Regions of the alert targets, keyed by the target: webPlan, postgres, backend, frontend, function, logicApp, appInsights.')
param targetRegions object

resource actionGroup 'Microsoft.Insights/actionGroups@2023-01-01' = {
  name: 'ag-clinicworks-email'
  location: location
  properties: {
    groupShortName: 'clinicworks'
    enabled: true
    emailReceivers: [
      {
        name: alertEmailReceiverName
        emailAddress: alertEmail
        useCommonAlertSchema: true
      }
    ]
  }
}


var healthTestName = 'health-${last(split(appInsightsId, '/'))}'

resource healthTest 'Microsoft.Insights/webtests@2022-06-15' = {
  name: healthTestName
  location: location
  tags: {
    'hidden-link:${appInsightsId}': 'Resource'
  }
  properties: {
    SyntheticMonitorId: healthTestName
    Name: 'health'
    Kind: 'standard'
    Enabled: true
    Frequency: 300
    Timeout: 120
    RetryEnabled: true
    Locations: [
      { Id: 'apac-jp-kaw-edge' }
      { Id: 'apac-sg-sin-azr' }
      { Id: 'apac-hk-hkn-azr' }
      { Id: 'us-va-ash-azr' }
      { Id: 'emea-fr-pra-edge' }
    ]
    Request: {
      RequestUrl: '${frontendUrl}/health'
      HttpVerb: 'GET'
      ParseDependentRequests: false
    }
    ValidationRules: {
      ExpectedHttpStatusCode: 200
      IgnoreHttpStatusCode: false
      SSLCheck: true
      SSLCertRemainingLifetimeCheck: 7
    }
  }
}

resource healthAlert 'Microsoft.Insights/metricAlerts@2018-03-01' = {
  name: healthTestName
  location: 'global'
  tags: {
    'hidden-link:${appInsightsId}': 'Resource'
    'hidden-link:${healthTest.id}': 'Resource'
  }
  properties: {
    description: 'Automatically created alert rule for availability test "${healthTestName}"'
    severity: 1
    enabled: true
    scopes: [
      healthTest.id
      appInsightsId
    ]
    evaluationFrequency: 'PT1M'
    windowSize: 'PT5M'
    criteria: {
      'odata.type': 'Microsoft.Azure.Monitor.WebtestLocationAvailabilityCriteria'
      webTestId: healthTest.id
      componentId: appInsightsId
      failedLocationCount: 2
    }
    actions: [
      { actionGroupId: actionGroup.id }
    ]
  }
}


var metricRules = [
  {
    name: 'alert-plan-cpu'
    scope: webPlanId
    namespace: 'Microsoft.Web/serverFarms'
    metric: 'CpuPercentage'
    aggregation: 'Average'
    operator: 'GreaterThan'
    threshold: 80
    window: 'PT15M'
    frequency: 'PT5M'
    severity: 2
    region: targetRegions.webPlan
  }
  {
    name: 'alert-plan-memory'
    scope: webPlanId
    namespace: 'Microsoft.Web/serverFarms'
    metric: 'MemoryPercentage'
    aggregation: 'Average'
    operator: 'GreaterThan'
    threshold: 80
    window: 'PT15M'
    frequency: 'PT5M'
    severity: 2
    region: targetRegions.webPlan
  }
  {
    name: 'alert-backend-5xx'
    scope: backendAppId
    namespace: 'microsoft.web/sites'
    metric: 'Http5xx'
    aggregation: 'Total'
    operator: 'GreaterThan'
    threshold: 0
    window: 'PT5M'
    frequency: 'PT1M'
    severity: 2
    region: targetRegions.backend
  }
  {
    name: 'alert-frontend-5xx'
    scope: frontendAppId
    namespace: 'Microsoft.Web/sites'
    metric: 'Http5xx'
    aggregation: 'Total'
    operator: 'GreaterThan'
    threshold: 0
    window: 'PT5M'
    frequency: 'PT1M'
    severity: 2
    region: targetRegions.frontend
  }
  {
    name: 'alert-dependencies'
    scope: appInsightsId
    namespace: 'microsoft.insights/components'
    metric: 'dependencies/failed'
    aggregation: 'Count'
    operator: 'GreaterThan'
    threshold: 5
    window: 'PT5M'
    frequency: 'PT1M'
    severity: 2
    region: targetRegions.appInsights
  }
  {
    name: 'alert-logic-app'
    scope: logicAppId
    namespace: 'Microsoft.Logic/workflows'
    metric: 'RunsFailed'
    aggregation: 'Total'
    operator: 'GreaterThan'
    threshold: 0
    window: 'PT5M'
    frequency: 'PT1M'
    severity: 2
    region: targetRegions.logicApp
  }
  {
    name: 'alert-function-5xx'
    scope: functionAppId
    namespace: 'Microsoft.Web/sites'
    metric: 'Http5xx'
    aggregation: 'Total'
    operator: 'GreaterThan'
    threshold: 0
    window: 'PT5M'
    frequency: 'PT1M'
    severity: 2
    region: targetRegions.function
  }
]

resource metricAlerts 'Microsoft.Insights/metricAlerts@2018-03-01' = [
  for rule in metricRules: {
    name: rule.name
    location: 'global'
    properties: {
      severity: rule.severity
      enabled: true
      scopes: [
        rule.scope
      ]
      evaluationFrequency: rule.frequency
      windowSize: rule.window
      autoMitigate: true
      targetResourceType: rule.namespace
      targetResourceRegion: rule.region
      criteria: {
        'odata.type': 'Microsoft.Azure.Monitor.SingleResourceMultipleMetricCriteria'
        allOf: [
          {
            criterionType: 'StaticThresholdCriterion'
            name: 'Metric1'
            skipMetricValidation: false
            metricNamespace: rule.namespace
            metricName: rule.metric
            timeAggregation: rule.aggregation
            operator: rule.operator
            threshold: rule.threshold
          }
        ]
      }
      actions: [
        { actionGroupId: actionGroup.id }
      ]
    }
  }
]


resource dbAliveAlert 'Microsoft.Insights/metricAlerts@2018-03-01' = {
  name: 'alert-db-alive'
  location: 'global'
  properties: {
    severity: 1
    enabled: true
    scopes: [
      postgresServerId
    ]
    evaluationFrequency: 'PT5M'
    windowSize: 'PT15M'
    autoMitigate: true
    targetResourceType: 'Microsoft.DBforPostgreSQL/flexibleServers'
    targetResourceRegion: targetRegions.postgres
    criteria: {
      'odata.type': 'Microsoft.Azure.Monitor.MultipleResourceMultipleMetricCriteria'
      allOf: [
        {
          criterionType: 'StaticThresholdCriterion'
          name: 'Metric1'
          skipMetricValidation: false
          metricNamespace: 'Microsoft.DBforPostgreSQL/flexibleServers'
          metricName: 'is_db_alive'
          timeAggregation: 'Minimum'
          operator: 'LessThan'
          threshold: 1
        }
      ]
    }
    actions: [
      { actionGroupId: actionGroup.id }
    ]
  }
}


var logRules = [
  {
    name: 'alert-function-exceptions'
    query: 'exceptions\r\n| where cloud_RoleName startswith "func-clinicworks"'
  }
  {
    name: 'alert-document-failed'
    query: 'traces\r\n| where message startswith "DOCUMENT_FAILED"\r\n| parse message with "DOCUMENT_FAILED documentId=" documentId:int " attempt=" attempt:int " reason=" reason\r\n| project timestamp, documentId, attempt, reason'
  }
]

resource logAlerts 'Microsoft.Insights/scheduledQueryRules@2023-12-01' = [
  for rule in logRules: {
    name: rule.name
    location: location
    kind: 'LogAlert'
    properties: {
      severity: 2
      enabled: true
      scopes: [
        appInsightsId
      ]
      evaluationFrequency: 'PT5M'
      windowSize: 'PT5M'
      autoMitigate: false
      targetResourceTypes: [
        'microsoft.insights/components'
      ]
      criteria: {
        allOf: [
          {
            query: rule.query
            timeAggregation: 'Count'
            operator: 'GreaterThan'
            threshold: 0
            failingPeriods: {
              numberOfEvaluationPeriods: 1
              minFailingPeriodsToAlert: 1
            }
          }
        ]
      }
      actions: {
        actionGroups: [
          actionGroup.id
        ]
      }
    }
  }
]
