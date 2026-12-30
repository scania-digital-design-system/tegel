/**
 * Dashboard-specific classification of Resource Explorer resource types.
 *
 * The categories are conventions of this dashboard, not official AWS classifications. Identifiers are the
 * `ResourceType` values returned by Resource Explorer Search, checked against
 * https://docs.aws.amazon.com/resource-explorer/latest/userguide/supported-resource-types.html
 */

export interface ResourceCategoryDefinition {
  id: string;
  label: string;
  /** Representative services or resource types, shown below the label. */
  description: string;
  /** Explicit resource-type identifiers; these always win over `services`. */
  resourceTypes: readonly string[];
  /**
   * Services whose resource types all belong to this category. Only list single-purpose services here;
   * services spanning several categories (such as `ec2` or `ecs`) must be mapped type by type.
   */
  services?: readonly string[];
}

export interface KeyResourceTypeDefinition {
  id: string;
  label: string;
  /** Verified Resource Explorer identifiers whose resources are added together. */
  resourceTypes: readonly string[];
}

/** Id of the category that receives every resource type without a mapping. */
export const OTHER_CATEGORY_ID = 'other';

/** Displayed in this order, which never depends on resource counts. */
export const RESOURCE_CATEGORIES: readonly ResourceCategoryDefinition[] = [
  {
    id: 'compute',
    label: 'Compute',
    description: 'EC2 instances, Lambda functions, ECS services',
    resourceTypes: [
      'ec2:instance',
      'ec2:image',
      'ec2:launch-template',
      'ec2:key-pair',
      'ec2:placement-group',
      'ec2:fleet',
      'ec2:spot-fleet-request',
      'ec2:spot-instances-request',
      'ec2:capacity-reservation',
      'ec2:capacity-reservation-fleet',
      'ec2:dedicated-host',
      'ec2:host-reservation',
      'ec2:reserved-instances',
      'ec2:instance-event-window',
      'ec2:fpga-image',
      'ecs:service',
      'ecs:task',
      'ecs:task-definition',
      'ecs:task-set',
    ],
    services: ['lambda', 'autoscaling', 'batch', 'apprunner', 'elasticbeanstalk'],
  },
  {
    id: 'storage',
    label: 'Storage',
    description: 'S3 buckets, EBS volumes, EFS file systems',
    resourceTypes: ['ec2:volume', 'ec2:snapshot'],
    services: [
      's3',
      's3express',
      's3files',
      's3vectors',
      'glacier',
      'elasticfilesystem',
      'fsx',
      'backup',
      'backup-gateway',
      'storagegateway',
    ],
  },
  {
    id: 'application-hosting',
    label: 'Application hosting and delivery',
    description: 'Amplify applications, CloudFront distributions, API Gateway APIs',
    resourceTypes: [],
    services: ['amplify', 'cloudfront', 'apigateway', 'appsync'],
  },
  {
    id: 'containers',
    label: 'Container infrastructure',
    description: 'ECR repositories, ECS clusters, EKS clusters',
    resourceTypes: ['ecs:cluster', 'ecs:capacity-provider', 'ecs:container-instance'],
    services: ['ecr', 'ecr-public', 'eks'],
  },
  {
    id: 'networking',
    label: 'Networking',
    description: 'VPCs, subnets, security groups, hosted zones, load balancers',
    resourceTypes: [
      'ec2:vpc',
      'ec2:subnet',
      'ec2:subnet-cidr-block',
      'ec2:subnet-cidr-reservation',
      'ec2:subnet-route-table-association',
      'ec2:security-group',
      'ec2:security-group-rule',
      'ec2:security-group-vpc-association',
      'ec2:securitygroupegress',
      'ec2:securitygroupingress',
      'ec2:network-acl',
      'ec2:network-interface',
      'ec2:route-table',
      'ec2:route-server',
      'ec2:route-server-endpoint',
      'ec2:route-server-peer',
      'ec2:internet-gateway',
      'ec2:egress-only-internet-gateway',
      'ec2:carrier-gateway',
      'ec2:natgateway',
      'ec2:elastic-ip',
      'ec2:dhcp-options',
      'ec2:prefix-list',
      'ec2:ipv4pool-ec2',
      'ec2:ipam',
      'ec2:ipam-pool',
      'ec2:ipam-resource-discovery',
      'ec2:ipam-resource-discovery-association',
      'ec2:ipam-scope',
      'ec2:vpc-endpoint',
      'ec2:vpc-endpoint-connection-notification',
      'ec2:vpc-endpoint-service',
      'ec2:vpc-flow-log',
      'ec2:vpc-peering-connection',
      'ec2:vpc-block-public-access-exclusion',
      'ec2:vpc-block-public-access-options',
      'ec2:vpn-connection',
      'ec2:vpn-gateway',
      'ec2:customer-gateway',
      'ec2:client-vpn-endpoint',
      'ec2:transit-gateway',
      'ec2:transit-gateway-attachment',
      'ec2:transit-gateway-connect-peer',
      'ec2:transit-gateway-metering-policy',
      'ec2:transit-gateway-multicast-domain',
      'ec2:transit-gateway-policy-table',
      'ec2:transit-gateway-route-table',
      'ec2:transit-gateway-route-table-announcement',
      'ec2:network-insights-access-scope',
      'ec2:network-insights-access-scope-analysis',
      'ec2:network-insights-analysis',
      'ec2:network-insights-path',
      'ec2:network-performance-metric-subscription',
      'ec2:traffic-mirror-filter',
      'ec2:traffic-mirror-filter-rule',
      'ec2:traffic-mirror-session',
      'ec2:traffic-mirror-target',
      'ec2:verified-access-endpoint',
      'ec2:verified-access-group',
      'ec2:verified-access-instance',
      'ec2:verified-access-trust-provider',
    ],
    services: [
      'route53',
      'route53resolver',
      'route53profiles',
      'elasticloadbalancing',
      'elasticloadbalancingv2',
      'directconnect',
      'networkmanager',
      'network-firewall',
      'globalaccelerator',
      'vpc-lattice',
      'servicediscovery',
    ],
  },
  {
    id: 'databases',
    label: 'Databases',
    description: 'RDS, DynamoDB, MemoryDB, ElastiCache',
    resourceTypes: [],
    services: [
      'rds',
      'dynamodb',
      'dax',
      'memorydb',
      'elasticache',
      'redshift',
      'docdb',
      'neptune',
      'neptune-graph',
      'dsql',
      'cassandra',
      'timestream-influxdb',
    ],
  },
  {
    id: 'security',
    label: 'Security and identity',
    description: 'IAM, GuardDuty, KMS, Inspector',
    resourceTypes: [],
    services: [
      'iam',
      'guardduty',
      'kms',
      'inspector',
      'inspector2',
      'acm',
      'acm-pca',
      'secretsmanager',
      'wafv2',
      'shield',
      'macie2',
      'cognito-identity',
      'cognito-idp',
      'access-analyzer',
      'detective',
      'verifiedpermissions',
      'signer',
    ],
  },
  {
    id: 'management',
    label: 'Management and automation',
    description: 'CloudFormation, EventBridge, Systems Manager',
    resourceTypes: [],
    services: [
      'cloudformation',
      'events',
      'scheduler',
      'pipes',
      'schemas',
      'ssm',
      'ssm-incidents',
      'config',
      'organizations',
      'servicecatalog',
      'appconfig',
      'resource-groups',
      'resource-explorer-2',
      'license-manager',
      'ram',
      'fis',
      'states',
    ],
  },
  {
    id: 'monitoring',
    label: 'Monitoring and logging',
    description: 'CloudWatch, CloudTrail',
    resourceTypes: [],
    services: [
      'cloudwatch',
      'cloudtrail',
      'logs',
      'oam',
      'rum',
      'synthetics',
      'application-signals',
      'internetmonitor',
      'xray',
      'aps',
      'grafana',
    ],
  },
  {
    id: OTHER_CATEGORY_ID,
    label: 'Other resources',
    description: 'Remaining unclassified resource types',
    resourceTypes: [],
  },
];

/**
 * Resource types that widgets show individually. The category is derived from the classification above.
 * Listed in the distribution order: by category, then in this order within a category.
 */
interface ResourceTypeConfig extends KeyResourceTypeDefinition {
  /** Position in the Key resource types widget; omitted types only appear in the distribution. */
  overviewPosition?: number;
}

const RESOURCE_TYPE_CONFIGS: readonly ResourceTypeConfig[] = [
  {
    id: 'ec2-instances',
    label: 'EC2 instances',
    resourceTypes: ['ec2:instance'],
    overviewPosition: 5,
  },
  {
    id: 'lambda-functions',
    label: 'Lambda functions',
    resourceTypes: ['lambda:function'],
    overviewPosition: 2,
  },
  { id: 'ecs-services', label: 'ECS services', resourceTypes: ['ecs:service'] },
  { id: 's3-buckets', label: 'S3 buckets', resourceTypes: ['s3:bucket'], overviewPosition: 1 },
  { id: 'ebs-volumes', label: 'EBS volumes', resourceTypes: ['ec2:volume'] },
  {
    id: 'efs-file-systems',
    label: 'EFS file systems',
    resourceTypes: ['elasticfilesystem:file-system'],
  },
  {
    id: 'amplify-applications',
    label: 'Amplify applications',
    resourceTypes: ['amplify:apps'],
    overviewPosition: 4,
  },
  {
    id: 'cloudfront-distributions',
    label: 'CloudFront distributions',
    resourceTypes: ['cloudfront:distribution'],
    overviewPosition: 3,
  },
  {
    id: 'api-gateway-apis',
    label: 'API Gateway APIs',
    resourceTypes: ['apigateway:restapis', 'apigateway:apis'],
  },
  {
    id: 'ecr-repositories',
    label: 'ECR repositories',
    resourceTypes: ['ecr:repository'],
    overviewPosition: 6,
  },
  { id: 'ecs-clusters', label: 'ECS clusters', resourceTypes: ['ecs:cluster'] },
  { id: 'eks-clusters', label: 'EKS clusters', resourceTypes: ['eks:cluster'] },
  { id: 'vpcs', label: 'VPCs', resourceTypes: ['ec2:vpc'], overviewPosition: 7 },
  {
    id: 'route53-hosted-zones',
    label: 'Route 53 hosted zones',
    resourceTypes: ['route53:hostedzone'],
    overviewPosition: 8,
  },
  {
    id: 'load-balancers',
    label: 'Load balancers',
    // Resource Explorer reports Application, Network and Gateway Load Balancers under these identifiers.
    resourceTypes: [
      'elasticloadbalancing:loadbalancer',
      'elasticloadbalancing:loadbalancer/app',
      'elasticloadbalancing:loadbalancer/net',
      'elasticloadbalancing:loadbalancer/gwy',
    ],
    overviewPosition: 9,
  },
  // Resource Explorer reports Amazon DocumentDB and Neptune instances as `rds:db` too.
  { id: 'rds-instances', label: 'RDS instances', resourceTypes: ['rds:db'], overviewPosition: 10 },
  {
    id: 'dynamodb-tables',
    label: 'DynamoDB tables',
    resourceTypes: ['dynamodb:table'],
    overviewPosition: 11,
  },
  {
    id: 'memorydb-clusters',
    label: 'MemoryDB clusters',
    resourceTypes: ['memorydb:cluster'],
    overviewPosition: 12,
  },
  {
    id: 'elasticache-clusters',
    label: 'ElastiCache clusters',
    resourceTypes: ['elasticache:cluster', 'elasticache:serverlesscache'],
  },
  { id: 'kms-keys', label: 'KMS keys', resourceTypes: ['kms:key'] },
  {
    id: 'secrets-manager-secrets',
    label: 'Secrets Manager secrets',
    resourceTypes: ['secretsmanager:secret'],
  },
  { id: 'acm-certificates', label: 'ACM certificates', resourceTypes: ['acm:certificate'] },
  { id: 'waf-web-acls', label: 'WAF web ACLs', resourceTypes: ['wafv2:webacl'] },
  {
    id: 'cloudformation-stacks',
    label: 'CloudFormation stacks',
    resourceTypes: ['cloudformation:stack'],
  },
  {
    id: 'eventbridge-event-buses',
    label: 'EventBridge event buses',
    resourceTypes: ['events:event-bus'],
  },
  {
    id: 'cloudwatch-dashboards',
    label: 'CloudWatch dashboards',
    resourceTypes: ['cloudwatch:dashboard'],
  },
  { id: 'cloudwatch-alarms', label: 'CloudWatch alarms', resourceTypes: ['cloudwatch:alarm'] },
  { id: 'cloudtrail-trails', label: 'CloudTrail trails', resourceTypes: ['cloudtrail:trail'] },
];

/**
 * Resource-type identifiers verified as discoverable by Resource Explorer
 * (https://docs.aws.amazon.com/resource-explorer/latest/userguide/supported-resource-types.html).
 * A configured resource type is only shown as zero when at least one of its identifiers is listed here;
 * otherwise it is "Unavailable". Every identifier of RESOURCE_TYPE_CONFIGS has been verified.
 */
export const VERIFIED_RESOURCE_TYPES: ReadonlySet<string> = new Set(
  RESOURCE_TYPE_CONFIGS.flatMap(({ resourceTypes }) => resourceTypes),
);

const buildLookups = (
  categories: readonly ResourceCategoryDefinition[],
): { byType: Map<string, string>; byService: Map<string, string> } => {
  const byType = new Map<string, string>();
  const byService = new Map<string, string>();

  const register = (map: Map<string, string>, key: string, categoryId: string): void => {
    const existing = map.get(key);
    if (existing !== undefined) {
      throw new Error(`"${key}" is mapped to both "${existing}" and "${categoryId}".`);
    }
    map.set(key, categoryId);
  };

  categories.forEach(({ id, resourceTypes, services = [] }) => {
    resourceTypes.forEach((type) => register(byType, type, id));
    services.forEach((service) => register(byService, service, id));
  });

  return { byType, byService };
};

const lookups = buildLookups(RESOURCE_CATEGORIES);

/** Returns the id of the single category a resource type belongs to. */
export const classifyResourceType = (type: string): string =>
  lookups.byType.get(type) ?? lookups.byService.get(type.split(':')[0]) ?? OTHER_CATEGORY_ID;

export interface ResourceTypeDefinition extends KeyResourceTypeDefinition {
  categoryId: string;
}

/** Individually displayed resource types in distribution order, with their derived category. */
export const RESOURCE_TYPE_DEFINITIONS: readonly ResourceTypeDefinition[] = (() => {
  const owners = new Map<string, string>();

  return RESOURCE_TYPE_CONFIGS.map(({ id, label, resourceTypes }) => {
    const categories = new Set(resourceTypes.map(classifyResourceType));
    if (categories.size !== 1) {
      throw new Error(`"${id}" must have identifiers in exactly one category.`);
    }

    resourceTypes.forEach((type) => {
      const owner = owners.get(type);
      if (owner !== undefined) throw new Error(`"${type}" is used by both "${owner}" and "${id}".`);
      owners.set(type, id);
    });

    return { id, label, resourceTypes, categoryId: [...categories][0] };
  });
})();

/** Displayed in this order, split into two balanced columns. */
export const KEY_RESOURCE_TYPES: readonly KeyResourceTypeDefinition[] =
  RESOURCE_TYPE_CONFIGS.filter(({ overviewPosition }) => overviewPosition !== undefined)
    .sort((a, b) => a.overviewPosition! - b.overviewPosition!)
    .map(({ id, label, resourceTypes }) => ({ id, label, resourceTypes }));

export interface CategoryTotal {
  definition: ResourceCategoryDefinition;
  count: number;
  /** Share of all discovered resources in percent, unrounded and between 0 and 100. */
  percentage: number;
}

/** Counts per category in the configured order, including categories without resources. */
export const summarizeCategories = (typeCounts: ReadonlyMap<string, number>): CategoryTotal[] => {
  const counts = new Map<string, number>();
  let total = 0;

  typeCounts.forEach((count, type) => {
    const id = classifyResourceType(type);
    counts.set(id, (counts.get(id) ?? 0) + count);
    total += count;
  });

  return RESOURCE_CATEGORIES.map((definition) => {
    const count = counts.get(definition.id) ?? 0;
    const percentage = total > 0 ? Math.min(100, Math.max(0, (count / total) * 100)) : 0;

    return { definition, count, percentage };
  });
};

export interface KeyResourceTypeTotal {
  definition: KeyResourceTypeDefinition;
  /** `undefined` when the count cannot be trusted, which must not be shown as zero. */
  count: number | undefined;
  /** The count is a lower bound because some Regions are missing or incomplete. */
  atLeast: boolean;
}

/** Counts the configured key resource types in the configured order. */
export const summarizeKeyResourceTypes = (
  typeCounts: ReadonlyMap<string, number>,
  isComplete: boolean,
): KeyResourceTypeTotal[] =>
  KEY_RESOURCE_TYPES.map((definition) => {
    const count = definition.resourceTypes.reduce(
      (sum, type) => sum + (typeCounts.get(type) ?? 0),
      0,
    );
    const isVerified = definition.resourceTypes.some((type) => VERIFIED_RESOURCE_TYPES.has(type));

    if (count > 0) return { definition, count, atLeast: !isComplete };
    // Zero is only trustworthy for a supported type found in complete results.
    if (!isVerified || !isComplete) return { definition, count: undefined, atLeast: false };

    return { definition, count: 0, atLeast: false };
  });
