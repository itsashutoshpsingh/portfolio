# GitHub profile checklist

Things to change on github.com that the code in this repository cannot change. Each takes a minute.

## 1. Pinned repositories (six)

Settings are on your profile page: **Customize your pins**.

1. `defi-fraud-detection-differential-privacy` (the dissertation)
2. `rulefire`
3. `fixproof`
4. `timetruth`
5. `active-directory-network-pentest`
6. `splunk-ransomware-incident-response`

Why these: the dissertation first, then the three research projects with the clearest results, then the two projects closest to SOC and penetration testing work.

## 2. Descriptions and topics

No repository has a description or topics yet, so search and the pinned cards show nothing under the name. On each repository page, click the cog next to **About** and paste the text below.

| Repository | Description | Topics |
|---|---|---|
| defi-fraud-detection-differential-privacy | Dissertation: fraud detection on public Ethereum and Bitcoin data under differential privacy, 1,296 configurations, with a LINDDUN threat model mapped to GDPR and MiCA. | differential-privacy, fraud-detection, ethereum, bitcoin, linddun, privacy |
| rulefire | Do Sigma rules fire on the attack they were written for? Every SigmaHQ rule run against public attack recordings and benign Windows logs. | sigma, detection-engineering, soc, mitre-attack, windows-event-logs |
| fixproof | Do vulnerability scanners say fixed while the old code is still running? Trivy and OSV-Scanner tested on hosts updated but not restarted. | vulnerability-management, trivy, osv-scanner, linux, cve |
| logcanary | How many logs Filebeat, Fluent Bit and Vector lose on the way to Elasticsearch under faults, counted with numbered canary events. | siem, logging, elasticsearch, filebeat, fluent-bit, vector, soc |
| timetruth | Scripted file actions at known times, then a check of whether forensic tools report those times correctly. | digital-forensics, dfir, plaso, sleuthkit, timeline-analysis |
| nhi-evidence | Read only evidence of risky apps, service principals and agents in Microsoft Entra ID, mapped to the OWASP Non-Human Identities Top 10. | entra-id, identity-security, microsoft-graph, owasp |
| chain-evidence | Ask several providers for the same Ethereum data, flag any disagreement, and prove completeness against the block header. | ethereum, blockchain-forensics, evidence-integrity, json-rpc |
| evm-cluster-check | How often published Ethereum clustering rules link addresses from two different exchanges, and why. | ethereum, blockchain-analytics, address-clustering, fincrime |
| active-directory-network-pentest | Penetration test of a simulated five host network with two Active Directory domain controllers: 11 findings, each with its fix. | penetration-testing, active-directory, kali-linux, red-team |
| splunk-ransomware-incident-response | Incident response on the public Splunk BOTS v1 dataset: a website break-in and ransomware, with five Sigma rules and their SPL and KQL forms. | splunk, incident-response, sigma, kql, soc, dfir |
| windows-disk-forensics-autopsy | Windows disk forensics with Autopsy for a fictional training case, rebuilt as an explorable case file. | digital-forensics, autopsy, windows-forensics, dfir |
| cisco-zone-firewall-segmentation | Network segmentation with a Cisco zone-based firewall in Packet Tracer, for a fictional client. | network-security, cisco, firewall, packet-tracer, segmentation |
| automotive-ot-risk-iec62443-cvss | Risk assessment of ten technologies at a simulated UK vehicle manufacturer, using IEC 62443, ISO 27005 and CVSS. | risk-assessment, iec-62443, iso-27005, cvss |
| secure-clinical-data-crypto-python | Applied cryptography project: encrypted, signed clinical records in Python, with 21 functional and attack tests. | cryptography, python, aes-gcm, rsa, secure-storage |
| ml-intrusion-detection-cicids2017 | Random Forest intrusion detection on the public CIC-IDS2017 dataset: F1 0.996 on a random split, 0.145 on a time-ordered one. | intrusion-detection, machine-learning, cicids2017, network-security |
| adaptive-phishing-detection-research | Research proposal for phishing detectors that keep up with changing, AI-written phishing. No experiments run. | phishing, research-proposal, machine-learning, email-security |
| portfolio | Portfolio of Ashutosh Pal Singh, cyber security analyst for SOC and vulnerability management. | portfolio, cyber-security, soc, vulnerability-management |

Or, from a terminal signed in with `gh`, one repository at a time:

```bash
gh repo edit itsashutoshpsingh/rulefire --description "Do Sigma rules fire on the attack they were written for? Every SigmaHQ rule run against public attack recordings and benign Windows logs." --add-topic sigma,detection-engineering,soc,mitre-attack,windows-event-logs
```

## 3. Make the CIC-IDS2017 coursework copy private

One repository's name ends in your university student number. Open it, go to **Settings**, then **Danger Zone**, then **Change visibility**, and make it private. `ml-intrusion-detection-cicids2017` is the public version.

## 4. ocpp-statewatch

It has no description, topics or published results. Either delete it (**Settings**, then **Danger Zone**), or make it private until it has a README with a result, a method and its limits, like the research projects.

## 5. Profile README

`github/README.md` in this repository is the profile README. Copy it to the `itsashutoshpsingh/itsashutoshpsingh` repository. Its first three lines now give the role, the roles you are looking for, and the CV link.

## 6. Four private repositories

`mcpguard`, `qready`, `shipgate` and `authzcheck` cannot be reached from this session. Pull requests 2 to 5 on the portfolio add their pages. Once they are public, or once access is granted at claude.ai/connect-github, they can be checked and added to the weekly sync.
