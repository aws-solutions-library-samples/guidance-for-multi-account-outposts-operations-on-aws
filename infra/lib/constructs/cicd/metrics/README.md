# Publishing Pipeline Metrics

Some projects may wish to introduce a CI/CD pipeline. It can be useful to collect and publish metrics about the performance of that CI/CD pipeline. The `PipelineMetrics` construct sets up resources to monitor pipeline events, and publish CloudWatch metrics on execution successes and failures.

By default, pipeline metrics will be published as CloudWatch metrics in the AWS account where the pipeline is deployed. However, one can specify a different AWS account for metrics to be published to by setting the property: 

```
metricsAwsAccount: <metrics publishing account ID>
```

## Resources Created

The `PipelineMetrics` construct consists of a few resources.
* `PipelineNotifications` sets up an SNS topic that the pipeline publishes events to. `PipelineNotifications` constructs created with the `metrics: true` will give resources a `Metrics` prefix, to avoid name clashes with `PipelineNotifications` constructs used for e.g. Slack notifications.
* The `PipelineMetricsLambda` is a Lambda to consume messages off the SNS topic described above. This Lambda is configured with the correct permissions to consume messages from SNS, to publish metrics, and - if necessary - to assume a role that allows for metrics to be published to the `metricsAwsAccount` account.

## A Note on Publishing Across AWS Accounts

As stated above, the `PipelineMetricsLambda` creates a CloudWatch client that publishes metrics. If the metrics account is different from the pipeline deployment account, the client needs to assume a role in the metrics account (the _trusting account_) that grants access to publish CloudWatch metrics from the pipeline deployment account (the _trusted account_). This is done via STS (see more information about creating a role to delegate permissions [here](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-user.html)). 

For this to work, ensure the following steps have been taken (again, these steps are not necessary if the user does not specify a separate metrics account):
1. The _trusting account_ must have an IAM role configured named `CrossAccountMetricsPublishing`. This role should allow for CloudWatch metrics publishing, e.g.

```
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "CloudWatchPublishMetricsAccess",
            "Effect": "Allow",
            "Action": [
                "cloudwatch:PutMetricData",
            ],
            "Resource": "*"
        }
    ]
}
```
2. The IAM role above must define a trust relationship with the _trusted account_, e.g.

```
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "AWS": "arn:aws:iam::<trusted_account>:root"
            },
            "Action": "sts:AssumeRole",
            "Condition": {}
        }
    ]
}
```
