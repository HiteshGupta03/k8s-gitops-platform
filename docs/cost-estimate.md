# AWS Cost Estimate and Cost-Control Plan

## Purpose, date and limitations

This is an indicative monthly model for the development environment in AWS Region **ap-south-1 (Mumbai)**, prepared on **8 December 2026**. It is not an AWS invoice or a replacement for the AWS Pricing Calculator and Cost Explorer. Actual charges depend on metered hours, traffic, data transfer, retained resources, taxes and account-specific discounts or credits.

The baseline uses **730 hours per month**, Linux On-Demand compute, one internet-facing Application Load Balancer (ALB), and a low-traffic allowance of one average ALB LCU. Prices are shown in USD, before taxes.

## Verified configuration used by the model

The following inputs were confirmed from the Terraform configuration and live project state:

| Item | Model input | Basis |
|---|---:|---|
| Region | **ap-south-1** | Dev Terraform environment |
| EKS cluster | **k8s-capstone-dev**, Kubernetes **1.37** | Terraform output and live cluster |
| EKS support tier | **Standard support** | EKS 1.37 standard support ends 1 December 2027 |
| Worker nodes | **2 desired, minimum 2, maximum 3** | AWS CLI describe-nodegroup on 8 December 2026 confirmed the live node group configuration |
| Worker instance type | **m7i-flex.large** | Dev terraform.tfvars and live node group |
| Worker root volume | **20 GiB per node** | EKS module variable default |
| Public ingress | **1 internet-facing ALB across 2 public subnets / AZs** | Frontend EKS Helm overlay |
| Application database PVCs | **3 × 2 GiB = 6 GiB** | Auth, Catalog and Order Helm chart defaults; EKS overlay uses gp3 |
| Monitoring PVCs | **Prometheus 3 GiB + Grafana 1 GiB + Alertmanager 1 GiB = 5 GiB** | EKS monitoring values |
| Estimated gp3 storage | 40 GiB worker root + 11 GiB additional attached volumes = 51 GiB | EC2 describe-volumes inventory on 8 December 2026 confirmed all 8 volumes are gp3 |
| NAT Gateway | **None in the documented dev VPC design** | EKS module notes workers use public subnets because the VPC has no NAT Gateway |

The EC2 inventory on 8 December 2026 confirmed 8 in-use gp3 EBS volumes totalling 51 GiB. This is a point-in-time volume inventory, not a Cost Explorer billing export. Snapshots and subsequent resource changes may add charges.

## Indicative monthly baseline — 2 workers running continuously

| Cost component | Rate and calculation | Estimated monthly cost |
|---|---|---:|
| EKS control plane | $0.10 / cluster-hour × 730 hours; Kubernetes 1.37 is in standard support | **$73.00** |
| EC2 workers | 2 × $0.1008 / instance-hour × 730 hours | **$147.17** |
| EC2 worker public IPv4 | 2 in-use public IPv4 addresses × $0.005 / address-hour × 730 hours | **$7.30** |
| ALB capacity charge | 1 ALB × $0.0239 / hour × 730 hours | **$17.45** |
| ALB usage | Assumption: 1 average LCU × $0.008 / LCU-hour × 730 hours | **$5.84** |
| Public IPv4 for ALB | Assumption: 2 in-use public IPv4 addresses × $0.005 / address-hour × 730 hours | **$7.30** |
| EBS gp3 storage | 51 GiB × $0.0912 / GiB-month; all 8 observed volumes confirmed as gp3 | **$4.65** |
| **Indicative baseline total** | Before the variable/excluded items below | **$262.71 / month** |

This is a planning estimate, not a guaranteed ceiling. ALB LCU consumption changes with connections, processed bytes and rule evaluations. More traffic can increase this line. The actual number of billable public IPv4 addresses may differ from the two-address ALB assumption.

## Optional cost-pause scenario — workers scaled to zero

The current configuration is **not** paused: it has a minimum and desired capacity of two workers. The following is an illustrative scenario only, assuming both workers are scaled to zero and their EC2 instances and root EBS volumes have actually terminated/deleted. The EKS cluster, internet-facing ALB, two assumed ALB public IPv4 addresses and 11 GiB of persistent application/monitoring PVC storage are retained.

| Retained component | Assumption | Estimated monthly cost |
|---|---|---:|
| EKS control plane | Standard support, 730 hours | $73.00 |
| ALB base charge | One ALB, 730 hours | $17.45 |
| ALB usage | Assumed negligible while idle | $0.00 |
| Public IPv4 for ALB | Two addresses, 730 hours | $7.30 |
| Persistent gp3 PVCs | 6 GiB application + 5 GiB monitoring | $1.00 |
| **Illustrative worker-paused total** | Excludes EC2 worker compute/root disks after termination | **$98.75 / month** |

The paused scenario is not a zero-cost state. EKS control-plane, ALB, public IPv4, persistent EBS, log ingestion, ECR storage, snapshots, data transfer and other retained resources can continue to incur charges. Confirm terminated EC2 instances and the actual remaining volumes in AWS before relying on this estimate.

## Items not included in the totals

- CloudWatch log ingestion, storage beyond free allowances, metrics and alarms. The EKS cluster log group is configured for seven-day retention, but log volume is not modelled.
- ECR image storage and data transfer.
- Internet egress, cross-AZ data transfer, and traffic between the EKS control plane and worker nodes.
- EBS snapshots and any additional volumes, provisioned IOPS or throughput above gp3 baseline.
- S3 Terraform state storage and requests.
- Route 53, domain registrar, support plans, taxes, currency conversion, and any credits/discounts.
- NAT Gateway charges are excluded because the documented dev design has no NAT Gateway. Recheck the live VPC if its networking changes.

## Actual account-level Cost Explorer snapshot — 8 December 2026

The following account-wide data was retrieved from AWS Cost Explorer using `UnblendedCost`, grouped by AWS service and record type. It includes all account services, not just resources belonging to this capstone.

| Billing period | Usage charges before credits | Credits | Net account-level UnblendedCost | Estimate status |
|---|---:|---:|---:|---|
| 1–30 November 2026 | $3.6750645336 | -$3.6750645603 | -$0.0000000267 | Final (`Estimated=false`) |
| 1–8 December 2026 | $22.1299505889 | -$22.1299506304 | -$0.0000000415 | Provisional (`Estimated=true`) |

The December period uses an exclusive end date of 9 December 2026 and therefore represents month-to-date data through 8 December. Cost Explorer marked this period as estimated, so it can change as billing data is updated.

The near-zero net values reflect account credits offsetting the recorded usage charges. They do **not** mean that the infrastructure had no economic cost, and the service totals cannot be attributed solely to this capstone because the query was account-wide. For December, the largest gross usage categories included EC2 Compute ($9.51895), Amazon EKS ($8.97680), Elastic Load Balancing ($1.96018), VPC ($1.29804) and EC2 Other ($0.37165).

Keep the indicative **$262.71/month** running baseline above separate from these actual account-level billing records. The baseline is a model for the specified capstone configuration; the Cost Explorer snapshot is a credit-adjusted account-wide observation for a partial month and is not an apples-to-apples project-only monthly invoice.

## Pricing references

Rates were checked for this estimate on 8 December 2026. Regional compute, ALB and gp3 figures below are indicative regional price-list lookups; verify the current quote in AWS Pricing Calculator before making a spend decision.

- [Amazon EKS pricing](https://aws.amazon.com/eks/pricing/) — standard support is $0.10 per cluster-hour; extended support is $0.60 per cluster-hour.
- [Amazon EKS Kubernetes version lifecycle](https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html) — Kubernetes 1.37 standard support ends 1 December 2027.
- [m7i-flex.large regional price reference](https://instances.usage.ai/aws/ec2/m7i-flex.large) — Mumbai On-Demand Linux reference used: $0.1008/hour.
- [ALB Mumbai regional price reference](https://cloud-credits.org/prices/alb/ap-south-1) — reference used: $0.0239 per ALB-hour and $0.008 per LCU-hour. ALB billing also depends on LCU usage; see [AWS Elastic Load Balancing pricing](https://aws.amazon.com/elasticloadbalancing/pricing/).
- [AWS VPC pricing](https://aws.amazon.com/vpc/pricing/) — in-use and idle public IPv4 addresses are $0.005 per address-hour.
- [gp3 Mumbai regional price reference](https://clowdey.ai/aws-bill/ec2/ebs-volumeusage-gp3/) — reference used: $0.0912 per GiB-month. See [Amazon EBS pricing](https://aws.amazon.com/ebs/pricing/) for provisioned-volume billing details.

## Cost-control procedure

1. Check actual spend in **AWS Cost Explorer**, grouped first by Service and then by Usage type. Review EKS, EC2-Instances, EC2-Other/EBS, ELB, VPC/Public IPv4, CloudWatch, ECR and data transfer.
2. Before pausing, capture the evidence needed for the demo and submission. Confirm that MySQL PVC data and monitoring PVCs are retained.
3. The tracked Terraform intent for the current live environment is `node_min_size = 2` and `node_desired_size = 2`. To make a durable cost-pause configuration, change both values to `0` in the local, ignored `terraform.tfvars`, generate and review a fresh Terraform plan, and apply only that reviewed plan. Keep `node_max_size = 3`.
4. If the worker group is changed directly with the AWS CLI instead, Terraform will see configuration drift because the local Terraform input remains at two. Reconcile the local input and remote state intentionally before the next Terraform apply.
5. After pausing, wait for the managed node group update and verify the Auto Scaling Group and EC2 instances are terminated. Worker root disks should no longer be counted only after their instances and associated volumes are gone.
6. To resume for a live demo, restore `node_min_size = 2` and `node_desired_size = 2` in the local `terraform.tfvars`, review the Terraform plan, and apply the saved reviewed plan. Wait for the node group to become ACTIVE and Kubernetes Nodes to become Ready.
7. Preserve the Terraform S3 state bucket and required EBS data. Do not run `terraform destroy` or delete PVCs/volumes without a reviewed backup, restore mapping and teardown plan.

## Read-only cost and capacity checks

~~~bash
aws eks describe-nodegroup --cluster-name k8s-capstone-dev --nodegroup-name k8s-capstone-dev-workers --region ap-south-1 --query 'nodegroup.scalingConfig' --output table

aws autoscaling describe-auto-scaling-groups --region ap-south-1 --query "AutoScalingGroups[?contains(AutoScalingGroupName, 'k8s-capstone-dev')].{Name:AutoScalingGroupName,Desired:DesiredCapacity,Instances:Instances[*].InstanceId}" --output json

aws ec2 describe-volumes --region ap-south-1 --filters Name=status,Values=available,in-use --query 'Volumes[].{VolumeId:VolumeId,Type:VolumeType,SizeGiB:Size,State:State,Attachments:Attachments}' --output json
~~~

Note: The additional 11 GiB is confirmed by EC2 inventory. Exact attribution to application database versus monitoring PVCs requires matching Kubernetes PV/PVC metadata.
