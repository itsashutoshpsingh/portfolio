<a href="https://itsashutoshpsingh.github.io/portfolio/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/hero.svg" width="100%" alt="Ashutosh Pal Singh, security analyst. I find the errors in the evidence. Open to roles in blockchain analytics, DFIR, fincrime, SOC, vulnerability management and research."></a>

<a href="https://itsashutoshpsingh.github.io/portfolio/research/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/terminal.svg" width="100%" alt="Research results: 198 cross-exchange false merges by deposit-address reuse; 27% of forensic tool times were not the true instant; 2 silent empty answers where receipt proofs show logs."></a>

### What I work on

Investigators trust tools they rarely measure. I build open benchmarks that check whether tracing rules, blockchain data providers and forensic timeline tools tell the truth, then publish the error rate and every miss.

<a href="https://github.com/itsashutoshpsingh/evm-cluster-check"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-1.svg" width="32.5%" alt="evm-cluster-check: 198 cross-exchange false merges by deposit-address reuse"></a>
<a href="https://github.com/itsashutoshpsingh/timetruth"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-2.svg" width="32.5%" alt="timetruth: 27% of forensic tool times were not the true instant"></a>
<a href="https://github.com/itsashutoshpsingh/chain-evidence"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-3.svg" width="32.5%" alt="chain-evidence: 2 silent empty answers where receipt proofs show logs"></a>
<a href="https://github.com/itsashutoshpsingh/rulefire"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-4.svg" width="32.5%" alt="rulefire: 15.9% of SigmaHQ rules fired on recordings of their own technique"></a>
<a href="https://github.com/itsashutoshpsingh/nhi-evidence"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-5.svg" width="32.5%" alt="nhi-evidence: 15 of 15 seeded misconfigurations found, with 0 false findings"></a>
<a href="https://github.com/itsashutoshpsingh/fixproof"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-6.svg" width="32.5%" alt="fixproof: 100% of scanner verdicts said fixed while the old code was still running"></a>
<a href="https://github.com/itsashutoshpsingh/logcanary"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/research-7.svg" width="32.5%" alt="logcanary: 84.8% of logs lost by default Fluent Bit while Elasticsearch was down for 10 minutes"></a>

- **[evm-cluster-check](https://github.com/itsashutoshpsingh/evm-cluster-check):** how often published Ethereum clustering rules link addresses that belong to two different exchanges, measured against proof-of-reserves ground truth.
- **[timetruth](https://github.com/itsashutoshpsingh/timetruth):** scripted file actions at known times, then a check of what Plaso and The Sleuth Kit report. Found a month offset in libfsfat that Plaso inherits.
- **[chain-evidence](https://github.com/itsashutoshpsingh/chain-evidence):** asks several RPC providers for the same logs and proves completeness against the block header, so a missing log cannot drop a hop from a money trail.
- **[rulefire](https://github.com/itsashutoshpsingh/rulefire):** do Sigma rules fire on the attack they were written for? Every rule run against public attack recordings and benign Windows logs.
- **[nhi-evidence](https://github.com/itsashutoshpsingh/nhi-evidence):** read only evidence of risky apps, service principals and agents in Microsoft Entra ID, mapped to the OWASP Non-Human Identities Top 10.
- **[fixproof](https://github.com/itsashutoshpsingh/fixproof):** do vulnerability scanners say fixed while the old vulnerable code is still running? 22 public CVEs on 8 Linux images, each host state built 3 times.
- **[logcanary](https://github.com/itsashutoshpsingh/logcanary):** how many logs Filebeat, Fluent Bit and Vector lose between rsyslog or journald and Elasticsearch under crashes, partitions, outages and bursts, counted with numbered canary events, and whether anything says so.

### Projects

| Project | Stack | |
|---|---|---|
| **Network segmentation with a Cisco zone-based firewall** | Packet Tracer · ZBF · ACLs | [Live](https://itsashutoshpsingh.github.io/portfolio/live/cisco-zone-firewall-segmentation/) · [Code](https://github.com/itsashutoshpsingh/cisco-zone-firewall-segmentation) |
| **Splunk incident response: web compromise and ransomware** | SPL · Sigma · Sentinel KQL · ATT&CK | [Live](https://itsashutoshpsingh.github.io/portfolio/live/splunk-ransomware-incident-response/) · [Code](https://github.com/itsashutoshpsingh/splunk-ransomware-incident-response) |
| **Windows disk forensics with Autopsy** | Autopsy · E01 · Windows artefacts | [Live](https://itsashutoshpsingh.github.io/portfolio/live/windows-disk-forensics-autopsy/) · [Code](https://github.com/itsashutoshpsingh/windows-disk-forensics-autopsy) |
| **Internal network and Active Directory penetration test** | Kali · Active Directory · Windows Server | [Live](https://itsashutoshpsingh.github.io/portfolio/live/active-directory-network-pentest/) · [Code](https://github.com/itsashutoshpsingh/active-directory-network-pentest) |
| **Automotive OT risk assessment** | IEC 62443 · ISO 27005 · CVSS 3.1/4.0 | [Live](https://itsashutoshpsingh.github.io/portfolio/live/automotive-ot-risk-iec62443-cvss/) · [Code](https://github.com/itsashutoshpsingh/automotive-ot-risk-iec62443-cvss) |
| **Secure clinical research platform** | Python · AES-256-GCM · RSA-PSS · HMAC chain | [Live](https://itsashutoshpsingh.github.io/portfolio/live/secure-clinical-data-crypto-python/) · [Code](https://github.com/itsashutoshpsingh/secure-clinical-data-crypto-python) |
| **ML intrusion detection on CIC-IDS2017** | Python · Random Forest · evaluation | [Live](https://itsashutoshpsingh.github.io/portfolio/live/ml-intrusion-detection-cicids2017/) · [Code](https://github.com/itsashutoshpsingh/ml-intrusion-detection-cicids2017) |
| **DeFi fraud detection with differential privacy** | Ethereum · Bitcoin · DP · LINDDUN | [Live](https://itsashutoshpsingh.github.io/portfolio/live/defi-fraud-detection-differential-privacy/) · [Code](https://github.com/itsashutoshpsingh/defi-fraud-detection-differential-privacy) |
| **Adaptive phishing detection (research proposal)** | Continual learning · adversarial ML | [Live](https://itsashutoshpsingh.github.io/portfolio/live/adaptive-phishing-detection-research/) · [Code](https://github.com/itsashutoshpsingh/adaptive-phishing-detection-research) |

### Before the research

A live online store in Coventry hardened against a formal threat model (two step staff login, least privilege, CSP, HSTS, CSRF protection, 237 commits scanned for secrets), seven months at Kyoka Embedded Systems securing a 1,000+ device smart-home IoT estate (Nessus, Qualys, CVSS, firmware fixes down to the bootloader, mutual TLS), and two home labs: Elastic and Sysmon detection on hardened Debian, and twelve Linux hosts across Fedora, Debian and Arch.

<a href="https://itsashutoshpsingh.github.io/portfolio/#experience"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/experience.svg" width="49%" alt="Experience: four roles at Kyoka, NASSCOM, Cisco AICTE and Verzeo, plus open research and a detection lab"></a>
<a href="https://itsashutoshpsingh.github.io/portfolio/#experience"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/work.svg" width="49%" alt="Production work: 1,000+ IoT devices secured at Kyoka, with open vulnerabilities cut by 45%"></a>

### Toolkit and credentials

<a href="https://itsashutoshpsingh.github.io/portfolio/research/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/toolkit.svg" width="100%" alt="Toolkit. Blockchain forensics: Ethereum JSON-RPC, ERC-4337, EIP-7702, clustering, taint analysis. DFIR: The Sleuth Kit, Plaso, NTFS, exFAT and FAT32, timelines, evidence integrity. Detection and VM: Splunk, Elastic, Sigma, MITRE ATT&CK, Nessus, Qualys, CVSS. Code and data: Python, pandas, Parquet, SQL, pytest, GitHub Actions, Docker."></a>

<a href="https://doi.org/10.36948/ijfmr.2024.v06i03.21580"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/published.svg" width="100%" alt="Published and certified. Peer reviewed paper: Safeguarding Authenticity in the Digital Realm, IJFMR 6(3), 2024. Certifications: Microsoft SC-200 (2026), Google Cybersecurity Certificate (2024), EC-Council Digital Forensics Essentials. Education: MSc Cyber Security Engineering, University of Warwick; BTech Computer Science Engineering, Symbiosis Institute of Technology."></a>

### Get in touch

<a href="https://itsashutoshpsingh.github.io/portfolio/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/social-portfolio.svg" height="56" alt="Portfolio"></a>
<a href="https://itsashutoshpsingh.github.io/portfolio/research/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/social-research.svg" height="56" alt="Research"></a>
<a href="https://www.linkedin.com/in/ashutosh-pal-singh/"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/social-linkedin.svg" height="56" alt="LinkedIn"></a>
<a href="mailto:itsashutoshpsingh@gmail.com"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/social-email.svg" height="56" alt="Email"></a>
<a href="https://itsashutoshpsingh.github.io/portfolio/cv/Ashutosh_Pal_Singh_CV.pdf"><img src="https://raw.githubusercontent.com/itsashutoshpsingh/portfolio/main/github/cards/social-cv.svg" height="56" alt="Download CV"></a>
