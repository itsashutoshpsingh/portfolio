**Ashutosh Pal Singh, Cyber Security Analyst for SOC and vulnerability management.**<br>
Looking for SOC analyst, vulnerability management and detection engineering roles in the UK.<br>
[Download my CV](https://itsashutoshpsingh.github.io/portfolio/cv/Ashutosh_Pal_Singh_CV.pdf) · [Portfolio](https://itsashutoshpsingh.github.io/portfolio/) · [Email](mailto:itsashutoshpsingh@gmail.com)

<a href="https://itsashutoshpsingh.github.io/portfolio/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/hero.svg" width="100%" alt="Ashutosh Pal Singh, security analyst for SOC and vulnerability management. MSc Cyber Security Engineering, Warwick. Open to UK roles in SOC, vulnerability management, detection engineering and security research."></a>

<a href="https://itsashutoshpsingh.github.io/portfolio/research/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/terminal.svg" width="100%" alt="Research results: rulefire: 15.9% SigmaHQ rule and attack capture pairs that fired on their own technique; fixproof: 100% package-scanner verdicts that said fixed on hosts updated but not restarted (138 of 138); logcanary: 84.8% logs lost by default Fluent Bit while Elasticsearch was down for 10 minutes."></a>

### What I work on

Security teams rely on tools they rarely measure. I build reproducible benchmarks that check how often detection rules, vulnerability scanners, log pipelines, forensic timeline tools and blockchain data providers get it wrong, and publish the error rate with its limits.

<a href="https://github.com/itsashutoshpsingh/rulefire"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-1.svg" width="32.5%" alt="rulefire: 15.9% SigmaHQ rule and attack capture pairs that fired on their own technique"></a>
<a href="https://github.com/itsashutoshpsingh/fixproof"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-2.svg" width="32.5%" alt="fixproof: 100% package-scanner verdicts that said fixed on hosts updated but not restarted (138 of 138)"></a>
<a href="https://github.com/itsashutoshpsingh/logcanary"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-3.svg" width="32.5%" alt="logcanary: 84.8% logs lost by default Fluent Bit while Elasticsearch was down for 10 minutes"></a>
<a href="https://github.com/itsashutoshpsingh/nhi-evidence"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-4.svg" width="32.5%" alt="nhi-evidence: 15 of 15 planted findings found on a synthetic Entra ID tenant, with 0 false findings"></a>
<a href="https://github.com/itsashutoshpsingh/timetruth"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-5.svg" width="32.5%" alt="timetruth: 27% forensic tool times that were not the true instant"></a>
<a href="https://github.com/itsashutoshpsingh/chain-evidence"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-6.svg" width="32.5%" alt="chain-evidence: 2 silent empty answers where receipt proofs show logs"></a>
<a href="https://github.com/itsashutoshpsingh/evm-cluster-check"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-7.svg" width="32.5%" alt="evm-cluster-check: 198 cross-exchange false merges by deposit-address reuse"></a>

- **[evm-cluster-check](https://github.com/itsashutoshpsingh/evm-cluster-check):** how often published Ethereum clustering rules link addresses that belong to two different exchanges, measured against proof-of-reserves ground truth.
- **[timetruth](https://github.com/itsashutoshpsingh/timetruth):** scripted file actions at known times, then a check of what Plaso and The Sleuth Kit report. Found a month offset in libfsfat that Plaso inherits (report drafted).
- **[chain-evidence](https://github.com/itsashutoshpsingh/chain-evidence):** asks several RPC providers for the same logs and proves completeness against the block header, so a missing log cannot drop a hop from a money trail.
- **[rulefire](https://github.com/itsashutoshpsingh/rulefire):** do Sigma rules fire on the attack they were written for? Every rule run against public attack recordings and benign Windows logs.
- **[nhi-evidence](https://github.com/itsashutoshpsingh/nhi-evidence):** read only evidence of risky apps, service principals and agents in Microsoft Entra ID, mapped to the OWASP Non-Human Identities Top 10.
- **[fixproof](https://github.com/itsashutoshpsingh/fixproof):** do vulnerability scanners say fixed while the old vulnerable code is still running? 22 public CVEs on 8 Linux images, each host state built 3 times.
- **[logcanary](https://github.com/itsashutoshpsingh/logcanary):** how many logs Filebeat, Fluent Bit and Vector lose between rsyslog or journald and Elasticsearch under crashes, partitions, outages and bursts, counted with numbered canary events, and whether anything says so.

### Projects

| Project | Stack | |
|---|---|---|
| **Dissertation: DeFi fraud detection with differential privacy** | Ethereum · Bitcoin · DP · LINDDUN | [Live](https://itsashutoshpsingh.github.io/portfolio/live/defi-fraud-detection-differential-privacy/) · [Code](https://github.com/itsashutoshpsingh/defi-fraud-detection-differential-privacy) |
| **Network segmentation with a Cisco zone-based firewall** | Packet Tracer · ZBF · ACLs | [Live](https://itsashutoshpsingh.github.io/portfolio/live/cisco-zone-firewall-segmentation/) · [Code](https://github.com/itsashutoshpsingh/cisco-zone-firewall-segmentation) |
| **Splunk incident response: web compromise and ransomware** | SPL · Sigma · Sentinel KQL · ATT&CK | [Live](https://itsashutoshpsingh.github.io/portfolio/live/splunk-ransomware-incident-response/) · [Code](https://github.com/itsashutoshpsingh/splunk-ransomware-incident-response) |
| **Windows disk forensics with Autopsy** | Autopsy · E01 · Windows artefacts | [Live](https://itsashutoshpsingh.github.io/portfolio/live/windows-disk-forensics-autopsy/) · [Code](https://github.com/itsashutoshpsingh/windows-disk-forensics-autopsy) |
| **Internal network and Active Directory penetration test** | Kali · Active Directory · Windows Server | [Live](https://itsashutoshpsingh.github.io/portfolio/live/active-directory-network-pentest/) · [Code](https://github.com/itsashutoshpsingh/active-directory-network-pentest) |
| **Automotive risk assessment (simulated manufacturer)** | IEC 62443 · ISO 27005 · CVSS 3.1/4.0 | [Live](https://itsashutoshpsingh.github.io/portfolio/live/automotive-ot-risk-iec62443-cvss/) · [Code](https://github.com/itsashutoshpsingh/automotive-ot-risk-iec62443-cvss) |
| **Secure clinical research platform** | Python · AES-256-GCM · RSA-PSS · HMAC chain | [Live](https://itsashutoshpsingh.github.io/portfolio/live/secure-clinical-data-crypto-python/) · [Code](https://github.com/itsashutoshpsingh/secure-clinical-data-crypto-python) |
| **ML intrusion detection on CIC-IDS2017** | Python · Random Forest · evaluation | [Live](https://itsashutoshpsingh.github.io/portfolio/live/ml-intrusion-detection-cicids2017/) · [Code](https://github.com/itsashutoshpsingh/ml-intrusion-detection-cicids2017) |
| **Adaptive phishing detection (research proposal)** | Continual learning · adversarial ML | [Live](https://itsashutoshpsingh.github.io/portfolio/live/adaptive-phishing-detection-research/) · [Code](https://github.com/itsashutoshpsingh/adaptive-phishing-detection-research) |

### Before the research

A pre-launch security assessment and penetration test of a UK retailer’s online shop (20 issues found, five mediums fixed within a day), vulnerability management with Nessus and Qualys across 1,000+ connected IoT devices at Kyoka Embedded Systems (45% fewer open vulnerabilities), and private labs: Microsoft Sentinel and Defender XDR, Sigma and Splunk detections on Elastic and Sysmon data, and twelve Linux hosts across Fedora, the Debian family and Arch.

<a href="https://itsashutoshpsingh.github.io/portfolio/#experience"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/experience.svg" width="49%" alt="Experience: five roles at Perfume Reverie, Kyoka, NASSCOM, Cisco Networking Academy and Verzeo, plus open research and home labs"></a>
<a href="https://itsashutoshpsingh.github.io/portfolio/#experience"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/work.svg" width="49%" alt="Production work: 1,000+ IoT devices under vulnerability management at Kyoka, with open vulnerabilities cut by 45%"></a>

### Toolkit and credentials

<a href="https://itsashutoshpsingh.github.io/portfolio/research/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/toolkit.svg" width="100%" alt="Toolkit. Detection: Microsoft Sentinel, KQL, Defender XDR, Splunk, Elastic, Sigma, MITRE ATT&amp;CK. Vulnerability and AppSec: Nessus, Qualys, Trivy, OSV-Scanner, Burp Suite, CVSS, OWASP Top 10. Cloud and identity: Azure, Microsoft 365, Entra ID, Conditional Access, Intune, mTLS. DFIR: The Sleuth Kit, Plaso, Autopsy, timelines. Code and data: Python, Bash, SQL, Node.js, pandas, pytest, GitHub Actions, Docker. Blockchain data: Ethereum JSON-RPC, clustering, taint analysis."></a>

<a href="https://doi.org/10.36948/ijfmr.2024.v06i03.21580"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/published.svg" width="100%" alt="Published and certified. Paper: Safeguarding Authenticity in the Digital Realm, IJFMR 6(3), 2024. Certifications: Microsoft SC-200 (2026), Google Cybersecurity Certificate (2024), EC-Council Digital Forensics Essentials. Education: MSc Cyber Security Engineering, University of Warwick; BTech Computer Science Engineering, Symbiosis Institute of Technology."></a>

### Get in touch

<a href="https://itsashutoshpsingh.github.io/portfolio/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/social-portfolio.svg" height="56" alt="Portfolio"></a>
<a href="https://itsashutoshpsingh.github.io/portfolio/research/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/social-research.svg" height="56" alt="Research"></a>
<a href="https://www.linkedin.com/in/ashutosh-pal-singh/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/social-linkedin.svg" height="56" alt="LinkedIn"></a>
<a href="mailto:itsashutoshpsingh@gmail.com"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/social-email.svg" height="56" alt="Email"></a>
<a href="https://itsashutoshpsingh.github.io/portfolio/cv/Ashutosh_Pal_Singh_CV.pdf"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/social-cv.svg" height="56" alt="Download CV"></a>
