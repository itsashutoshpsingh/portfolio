/*
 * Register data. Everything here comes from the audit report (09 March 2026) unless a field
 * says otherwise. Full CVSS vectors come from the CVE records (CNA scores) or NVD, because
 * the report quotes only the exploitability part of each vector.
 * Browser: window.RISK. Node: module.exports.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.RISK = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const SSVC_SRC = "CISA ADP (Vulnrichment) in the CVE record";
  const ASSUME = {
    AT: "AT (Attack Requirements) is new in v4.0 and has no v3.1 source. Set to N (none) because the published v3.1 vector shows AC:L and no deployment precondition.",
    SUB_N: "SC/SI/SA (subsequent system impact) set to N because the published v3.1 vector is Scope Unchanged.",
    SUB_C: "SC/SI/SA set from the v3.1 Scope Changed impact, because v4.0 replaced Scope with separate subsequent-system metrics.",
    UI_P: "v3.1 UI:R split into v4.0 Passive or Active. Set to P (passive): the user only opens a file or accepts a pairing in the normal course of work, not a deliberate unsafe action.",
    E_U: "Threat metric E set to U (unreported) because CISA's SSVC 'Exploitation' decision point for this CVE is 'none'.",
    E_P: "Threat metric E set to P (proof of concept).",
    E_X: "Threat metric E left as X (not defined): no sourced exploit-maturity data, so the calculator treats it as worst case (Attacked), as the specification requires.",
  };

  const rows = [
    {
      id: 1, asset: "ABB IRC5 / OmniCore", role: "Paint-application robot controller", zone: "cell",
      vulnerability: "Improper message handling in RobotWare 6 (<6.15.06) and RobotWare 7 (<7.14) allows arbitrary code execution on the controller.",
      threat: "Low-privilege attacker executes code on the paint robot controller: physical harm to personnel, production sabotage and denial of service to the assembly line.",
      L: 4, I: 5, R: 20, level: "Critical",
      mitigation: "Separate within an IEC 62443 safety zone; update to RobotWare 7.14; enforce RBAC with MFA on the management interface.",
      residual: "Medium", reportRef: "CISA, 2024",
      cves: [{
        id: "CVE-2024-1913", reportScore: 7.6, reportVector: "AV:N/AC:L/PR:L/UI:N",
        vector: "CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:L/I:L/A:H", vectorSource: "ABB (CNA), CVE record",
        v40: "CVSS:4.0/AV:N/AC:L/AT:N/PR:L/UI:N/VC:L/VI:L/VA:H/SC:N/SI:N/SA:N", v40Source: "derived",
        v40Assumed: { AT: ASSUME.AT, SC: ASSUME.SUB_N, SI: ASSUME.SUB_N, SA: ASSUME.SUB_N },
        E: "U", eNote: ASSUME.E_U,
        ssvc: { exploitation: "none", automatable: "no", technicalImpact: "partial", source: SSVC_SRC },
      }],
    },
    {
      id: 2, asset: "COGNEX 3D-A1000", role: "Quality-control smart camera", zone: "qc",
      vulnerability: "Missing authentication for a critical function in firmware 1.0.3 and earlier: unauthenticated operator password change over WebSocket.",
      threat: "Full privilege escalation on the QC camera. Attacker falsifies dimensional inspection data so defective components pass undetected.",
      L: 4, I: 3, R: 12, level: "Medium",
      mitigation: "Firmware upgrade to 1.2 (PR2); move to a dedicated QC VLAN.",
      residual: "Low", reportRef: "CISA, 2022",
      cves: [{
        id: "CVE-2022-1368", reportScore: 9.8, reportVector: "AV:N/AC:L/PR:N/UI:N",
        vector: "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", vectorSource: "ICS-CERT (CNA), CVE record",
        v40: "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", v40Source: "derived",
        v40Assumed: { AT: ASSUME.AT, SC: ASSUME.SUB_N, SI: ASSUME.SUB_N, SA: ASSUME.SUB_N },
        E: "U", eNote: ASSUME.E_U,
        ssvc: { exploitation: "none", automatable: "yes", technicalImpact: "total", source: SSVC_SRC },
      }],
    },
    {
      id: 3, asset: "Autodesk AutoCAD 2023 to 2025 + AcTranslators", role: "Enterprise design workstations", zone: "enterprise",
      vulnerability: "Heap-based buffer overflow in AcTranslators.exe when parsing a malicious 3DM file enables code execution in the context of the current process.",
      threat: "Attacker delivers a malicious design file by email. Compromises engineering IP and, in the flat network, allows lateral movement into OT.",
      L: 3, I: 4, R: 12, level: "Medium",
      mitigation: "Apply ADSK-SA-2024-0019 patches; air-gap CAD workstations from OT; deploy EDR with malicious file-type scanning.",
      residual: "Low", reportRef: "Autodesk, 2024",
      cves: [{
        id: "CVE-2024-8591", reportScore: 7.8, reportVector: "AV:L/AC:L/PR:N/UI:R",
        vector: "CVSS:3.1/AV:L/AC:L/PR:N/UI:R/S:U/C:H/I:H/A:H", vectorSource: "Autodesk (CNA), CVE record",
        v40: "CVSS:4.0/AV:L/AC:L/AT:N/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", v40Source: "derived",
        v40Assumed: { AT: ASSUME.AT, UI: ASSUME.UI_P, SC: ASSUME.SUB_N, SI: ASSUME.SUB_N, SA: ASSUME.SUB_N },
        E: "U", eNote: ASSUME.E_U,
        ssvc: { exploitation: "none", automatable: "no", technicalImpact: "total", source: SSVC_SRC },
      }],
    },
    {
      id: 4, asset: "FANUC Virtual Robot Controller 8.23", role: "Robot programme simulation", zone: "engineering",
      vulnerability: "Stack-based buffer overflow in the vrimserve.exe HTTP service on TCP 8090. No vendor patch released.",
      threat: "Code execution on the simulation controller. Attacker manipulates robot programme parameters before deployment to the physical line.",
      L: 3, I: 3, R: 9, level: "Medium",
      mitigation: "Firewall TCP 8090; require authentication on the vrimserve.exe web service; audit the simulation-to-production pipeline.",
      residual: "Low", reportRef: "SySS, 2019",
      cves: [{
        id: "CVE-2019-13585", reportScore: 7.5, reportScoreText: "~7.5 (estimate)", reportVector: "AV:N/AC:L/PR:N/UI:N",
        vector: "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", vectorSource: "NIST NVD (the CVE record has no CNA score)",
        v40: "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", v40Source: "derived",
        v40Assumed: { AT: ASSUME.AT, SC: ASSUME.SUB_N, SI: ASSUME.SUB_N, SA: ASSUME.SUB_N },
        E: "X", eNote: ASSUME.E_X,
        ssvc: null,
        flag: "The report gives an estimated score of about 7.5 without a full vector. NVD publishes 9.8 (C:H/I:H/A:H). No complete vector with the report's AV:N/AC:L/PR:N/UI:N gives 7.5 unless two of C, I and A are None, which does not fit a code-execution flaw. The register shows both values.",
      }],
    },
    {
      id: 5, asset: "DCT Syrus4 IoT gateway", role: "Fleet telematics gateway (OT to cellular)", zone: "telematics",
      vulnerability: "Unsecured MQTT server allows unauthenticated code execution on any connected device. No vendor patch since the December 2023 disclosure; more than 119,000 devices affected globally.",
      threat: "Full fleet compromise: vehicle immobilisation, real-time GPS tracking, CAN bus injection, audio playback to drivers.",
      L: 5, I: 5, R: 25, level: "Critical",
      mitigation: "Mutual TLS on MQTT; segment the gateway into a hardened DMZ; monitor egress for C2 patterns; escalate to CISA over vendor non-response. The only asset for which the report considers termination.",
      residual: "High", reportRef: "report Table 2",
      cves: [{
        id: "CVE-2023-6248", reportScore: 10.0, reportVector: "AV:N/AC:L/PR:N/UI:N/S:C",
        vector: "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H", vectorSource: "ASRG (CNA), CVE record",
        v40: "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:H/SI:H/SA:H", v40Source: "derived",
        v40Assumed: { AT: ASSUME.AT, SC: ASSUME.SUB_C, SI: ASSUME.SUB_C, SA: ASSUME.SUB_C },
        E: "U", eNote: ASSUME.E_U,
        ssvc: { exploitation: "none", automatable: "yes", technicalImpact: "total", source: SSVC_SRC },
      }],
    },
    {
      id: 6, asset: "KUKA KR C4 / C5", role: "Assembly-line robot controller", zone: "cell",
      vulnerability: "Hard-coded credentials grant full read, write and delete access to sensitive folders. KSS versions before 8.7 affected.",
      threat: "Unauthenticated remote access to the assembly-line robot controller. VxWorks shell access enables physical sabotage of production.",
      L: 5, I: 5, R: 25, level: "Critical",
      mitigation: "Replace all hard-coded credentials immediately (KSS 8.3; contact KUKA for legacy KSS below 8.3); isolate in a safety zone with industrial IDS.",
      residual: "Medium", reportRef: "CISA, 2021",
      cves: [{
        id: "CVE-2021-33016", reportScore: 9.8, reportVector: "AV:N/AC:L/PR:N/UI:N",
        vector: "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", vectorSource: "ICS-CERT (CNA), CVE record",
        v40: "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", v40Source: "derived",
        v40Assumed: { AT: ASSUME.AT, SC: ASSUME.SUB_N, SI: ASSUME.SUB_N, SA: ASSUME.SUB_N },
        E: "U", eNote: ASSUME.E_U,
        ssvc: { exploitation: "none", automatable: "yes", technicalImpact: "total", source: SSVC_SRC },
      }],
    },
    {
      id: 7, asset: "VW MIB3 infotainment (OEM #3V0 035 820)", role: "In-vehicle infotainment", zone: "vehicle",
      vulnerability: "Bluetooth exploit chain: buffer overflow in phone-book sync gives code execution; IPC privilege escalation to root.",
      threat: "Root access within about 10 m over Bluetooth without authentication. Exfiltration of customer contacts, GPS history, microphone recording, CAN bus access.",
      L: 2, I: 4, R: 8, level: "Medium",
      mitigation: "Contact VW Group per the PCAutomotive disclosure timeline; isolate IVI test rigs from the production CAN bus.",
      residual: "Low", reportRef: "PCAutomotive, 2024",
      cves: [
        {
          id: "CVE-2023-28905", reportScore: null, reportScoreText: "not stated", reportVector: "AV: Bluetooth (~10 m)",
          vector: "CVSS:3.1/AV:A/AC:L/PR:N/UI:R/S:U/C:H/I:H/A:H", vectorSource: "ASRG (CNA), CVE record",
          v40: "CVSS:4.0/AV:A/AC:L/AT:N/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", v40Source: "derived",
          v40Assumed: { AT: ASSUME.AT, UI: ASSUME.UI_P, SC: ASSUME.SUB_N, SI: ASSUME.SUB_N, SA: ASSUME.SUB_N },
          E: "P", eNote: ASSUME.E_P + " CISA's SSVC 'Exploitation' value for this CVE is 'poc'.",
          ssvc: { exploitation: "poc", automatable: "no", technicalImpact: "total", source: SSVC_SRC },
          flag: "The report's chain score '7.8 / 6.3' matches CVE-2023-28906 and CVE-2023-29113. The entry point of the chain, CVE-2023-28905, is scored 8.0 by its CNA; the report does not state it.",
        },
        {
          id: "CVE-2023-28906", reportScore: 7.8, reportVector: "AV: Bluetooth (~10 m)", primary: true,
          vector: "CVSS:3.1/AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H", vectorSource: "ASRG (CNA), CVE record",
          v40: "CVSS:4.0/AV:L/AC:L/AT:N/PR:L/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", v40Source: "derived",
          v40Assumed: { AT: ASSUME.AT, SC: ASSUME.SUB_N, SI: ASSUME.SUB_N, SA: ASSUME.SUB_N },
          E: "P", eNote: ASSUME.E_P + " CISA's SSVC 'Exploitation' value for this CVE is 'poc'.",
          ssvc: { exploitation: "poc", automatable: "no", technicalImpact: "total", source: SSVC_SRC },
        },
        {
          id: "CVE-2023-29113", reportScore: 6.3, reportVector: "AV: Bluetooth (~10 m)",
          vector: "CVSS:3.1/AV:L/AC:L/PR:L/UI:N/S:C/C:L/I:L/A:L", vectorSource: "ASRG (CNA), CVE record",
          v40: "CVSS:4.0/AV:L/AC:L/AT:N/PR:L/UI:N/VC:L/VI:L/VA:L/SC:L/SI:L/SA:L", v40Source: "derived",
          v40Assumed: { AT: ASSUME.AT, SC: ASSUME.SUB_C, SI: ASSUME.SUB_C, SA: ASSUME.SUB_C },
          E: "U", eNote: ASSUME.E_U,
          ssvc: { exploitation: "none", automatable: "no", technicalImpact: "partial", source: SSVC_SRC },
        },
      ],
    },
    {
      id: 8, asset: "Siemens VersiCharge AC", role: "Fleet electrification chargers", zone: "charging",
      vulnerability: "Default Modbus port enabled; M0 firmware manipulation possible from an adjacent network.",
      threat: "Adjacent attacker gains full charger control: denial of service to fleet charging and potential lateral network access.",
      L: 3, I: 3, R: 9, level: "Medium",
      mitigation: "Apply the SSA-556937 OTA update; disable the default Modbus port.",
      residual: "Low", reportRef: "Siemens SSA-556937, 2025",
      cves: [{
        id: "CVE-2025-31930", reportScore: 8.8, reportVector: "AV:A/AC:L/PR:N/UI:N",
        vector: "CVSS:3.1/AV:A/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", vectorSource: "Siemens (CNA), CVE record",
        v40: "CVSS:4.0/AV:A/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:L/SI:N/SA:N", v40Source: "published",
        v40SourceNote: "Siemens publishes this v4.0 vector (8.7) in the CVE record, so nothing is assumed in the base metrics.",
        v40Assumed: {},
        E: "U", eNote: ASSUME.E_U,
        ssvc: { exploitation: "none", automatable: "no", technicalImpact: "total", source: SSVC_SRC },
      }],
    },
    {
      id: 9, asset: "AXIS Q6128-E PTZ camera", role: "Production surveillance", zone: "surveillance",
      vulnerability: "SQL injection in an ACAP application plus command injection achieves root-level code execution. Requires initial high-privilege authentication.",
      threat: "Authenticated attacker escalates to root, disables surveillance across production areas or exfiltrates footage for reconnaissance.",
      L: 2, I: 3, R: 6, level: "Low",
      mitigation: "Update AXIS OS; restrict ACAP to signed packages; segment surveillance from OT.",
      residual: "Low", reportRef: "Axis, 2023",
      cves: [
        {
          id: "CVE-2023-21412", reportScore: 7.2, reportVector: "AV:N/AC:L/PR:H", primary: true,
          vector: "CVSS:3.1/AV:N/AC:L/PR:H/UI:N/S:U/C:H/I:H/A:H", vectorSource: "Axis (CNA), CVE record",
          v40: "CVSS:4.0/AV:N/AC:L/AT:N/PR:H/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", v40Source: "derived",
          v40Assumed: { AT: ASSUME.AT, SC: ASSUME.SUB_N, SI: ASSUME.SUB_N, SA: ASSUME.SUB_N },
          E: "U", eNote: ASSUME.E_U,
          ssvc: { exploitation: "none", automatable: "no", technicalImpact: "total", source: SSVC_SRC },
        },
        {
          id: "CVE-2023-21408", reportScore: 8.4, reportVector: "AV:N/AC:L/PR:H",
          vector: "CVSS:3.1/AV:L/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", vectorSource: "Axis (CNA), CVE record",
          v40: "CVSS:4.0/AV:L/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", v40Source: "derived",
          v40Assumed: { AT: ASSUME.AT, SC: ASSUME.SUB_N, SI: ASSUME.SUB_N, SA: ASSUME.SUB_N },
          E: "U", eNote: ASSUME.E_U,
          ssvc: { exploitation: "none", automatable: "no", technicalImpact: "total", source: SSVC_SRC },
          flag: "The score 8.4 matches the CNA, but the CNA vector is AV:L/PR:N, not the row's AV:N/PR:H, and Axis describes this CVE as credentials exposed through insufficient file permissions rather than command injection.",
        },
      ],
    },
    {
      id: 10, asset: "Teledyne FLIR AX8", role: "Thermal camera for machine overheating", zone: "qc",
      vulnerability: "Unauthenticated OS command injection via res.php HTTP POST. Public Metasploit exploit and Nuclei template available.",
      threat: "Root-level code execution without authentication. Attacker disables thermal monitoring, masking overheating that could cause equipment failure or fire.",
      L: 5, I: 4, R: 20, level: "Critical",
      mitigation: "Firewall-block the res.php endpoint immediately; firmware 1.49.16; manual thermal inspection until patched.",
      residual: "Medium", reportRef: "NeroTeam, 2022",
      cves: [{
        id: "CVE-2022-37061", reportScore: 9.8, reportVector: "AV:N/AC:L/PR:N/UI:N",
        vector: "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", vectorSource: "NIST NVD (the CVE record has no CNA score)",
        v40: "CVSS:4.0/AV:N/AC:L/AT:N/PR:N/UI:N/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N", v40Source: "derived",
        v40Assumed: { AT: ASSUME.AT, SC: ASSUME.SUB_N, SI: ASSUME.SUB_N, SA: ASSUME.SUB_N },
        E: "P", eNote: ASSUME.E_P + " The report cites a public Metasploit exploit. CISA has published no SSVC record for this CVE.",
        ssvc: null,
      }],
    },
  ];

  // The report's bands for R = L x I (Table 2 footnote).
  const bands = [
    { level: "Critical", min: 20, max: 25 },
    { level: "High", min: 15, max: 19 },
    { level: "Medium", min: 8, max: 14 },
    { level: "Low", min: 1, max: 7 },
  ];

  // IEC 62443 zones as the report recommends them. "sl" is quoted from the report where it gives one.
  const zones = [
    { id: "enterprise", name: "Enterprise IT and design", level: "Level 4", sl: "SL 1 to 2 (report)", basis: "Report §1.2: enterprise IT at SL 1 to 2, isolated from controllers. §2.2: air-gap CAD workstations from OT." },
    { id: "dmz", name: "Plant DMZ", level: "Level 3.5", sl: "Not stated", basis: "Report R2: IEC 62443 segmentation with defined zones and conduits, so no IT endpoint reaches OT directly. Holds no assessed asset." },
    { id: "engineering", name: "Engineering and simulation", level: "Level 3", sl: "Not stated", basis: "Report §1.1: robot controllers receive programmes from the FANUC simulation environment. §2.2: audit the simulation-to-production pipeline." },
    { id: "telematics", name: "Telematics DMZ", level: "Level 3.5 (edge)", sl: "Not stated", basis: "Report §2.2: segment the Syrus4 gateway into a hardened DMZ, mutual TLS on MQTT, egress monitoring." },
    { id: "cell", name: "Robot safety cells", level: "Levels 1 to 2", sl: "SL 3 to 4 (report)", basis: "Report §1.2: controllers at SL 3 to 4. §2.2: ABB and KUKA in IEC 62443 safety zones, industrial IDS." },
    { id: "qc", name: "Quality and condition monitoring", level: "Levels 1 to 2", sl: "Not stated", basis: "Report §2.2: COGNEX on a dedicated QC VLAN. FLIR AX8 placed here as a monitoring sensor (my reading; the report gives no zone for it)." },
    { id: "surveillance", name: "Surveillance", level: "Level 2", sl: "Not stated", basis: "Report §2.2: segment surveillance (AXIS) from OT." },
    { id: "charging", name: "Fleet charging", level: "Level 2", sl: "Not stated", basis: "Report §2.2: SSA-556937 update, disable Modbus. A separate zone is my reading of 'potential lateral network access'." },
    { id: "vehicle", name: "Vehicle and IVI test", level: "Product", sl: "Not stated", basis: "Report §2.2: isolate IVI test rigs from the production CAN bus." },
  ];

  const conduits = [
    { id: "C1", from: "enterprise", to: "dmz", text: "Firewalled. Design files and reports only; no direct IT-to-OT route (R2)." },
    { id: "C2", from: "dmz", to: "engineering", text: "Brokered transfer into the engineering zone; TCP 8090 blocked from IT (§2.2)." },
    { id: "C3", from: "engineering", to: "cell", text: "Audited programme transfer to controllers; industrial IDS on this conduit (R3)." },
    { id: "C4", from: "qc", to: "engineering", text: "Sensor feedback to supervisory systems only (§1.1); res.php blocked (R1)." },
    { id: "C5", from: "telematics", to: "external", text: "Cellular link to the fleet: mutual TLS on MQTT, egress C2 monitoring (§2.2)." },
    { id: "C6", from: "vehicle", to: "cell", text: "No conduit: IVI rigs isolated from the production CAN bus (§2.2).", none: true },
  ];

  // Report Table 1.
  const frameworks = {
    columns: ["ISO 27005", "NIST CSF", "IEC 62443", "NCSC CAF", "Hybrid"],
    criteria: [
      ["OT/ICS depth", "Moderate", "Moderate", "High", "Low", "High"],
      ["UK regulatory fit", "High", "Moderate", "Moderate", "High", "High"],
      ["Risk register", "High", "Moderate", "Moderate", "Moderate", "High"],
      ["IoT / embedded", "Low", "Moderate", "High", "Low", "High"],
      ["Lifecycle coverage", "Moderate", "Moderate", "High", "Moderate", "High"],
    ],
    notes: [
      { name: "ISO/IEC 27005:2022", plus: "Iterative risk process that plugs into an ISO 27001 ISMS; strong audit trail and governance reporting.", minus: "Built for enterprise IT: ignores patch downtime on production lines and deterministic industrial Ethernet; pushes controls to ISO 27002." },
      { name: "NIST CSF 2.0", plus: "New Govern function and the strongest supply-chain focus, which fits OEM dependence on VW Group, Siemens and DCT.", minus: "US, outcome-based; does not map onto the UK NIS Regulations 2018 or the PSTI Act." },
      { name: "IEC 62443", plus: "Zones and conduits with Security Levels SL 1 to 4; defines duties for asset owners, integrators and vendors.", minus: "Needs a governance process around it for board reporting." },
      { name: "NCSC CAF", plus: "UK regulatory alignment under NIS, four objectives and Indicators of Good Practice as a maturity model.", minus: "Aimed at operators of essential services; strategic, without the OT depth this plant needs." },
    ],
    why: [
      "Neither NIST CSF nor NCSC CAF provides the zone-level segmentation needed to separate safety-critical robot controllers from enterprise IT and in-vehicle systems.",
      "ISO 27005 alone lacks the industrial-control context, where a firewall mistake can cause physical harm rather than a data breach.",
      "The hybrid shows compliance to international OEM partners through IEC 62443 and to UK regulators through the ISO 27001 ecosystem.",
    ],
  };

  // Report Table 3. Days from the start of the programme.
  const recommendations = [
    { ref: "R1", priority: "Critical", title: "Emergency patch cycle for ABB, KUKA and FLIR; escalation for Syrus4", start: 0, end: 30, owner: "CISO / OT Mgr", rows: [1, 6, 10, 5], why: "Four assets carry critical CVEs. FLIR AX8 has a public Metasploit exploit; KUKA needs immediate credential rotation; Syrus4 has no vendor patch, so escalate via CISA." },
    { ref: "R2", priority: "Critical", title: "IEC 62443 network segmentation with defined zones and conduits", start: 0, end: 90, owner: "Network Arch.", rows: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], why: "The flat network allows unrestricted lateral movement. Zones contain breaches and protect safety-critical robots from IT-borne attacks." },
    { ref: "R3", priority: "High", title: "Industrial IDS and an OT monitoring capability", start: 30, end: 120, owner: "SOC Manager", rows: [1, 5, 6], why: "There is no visibility of OT traffic. Detective controls give real-time anomaly detection on controllers and gateways." },
    { ref: "R4", priority: "High", title: "Vulnerability management programme with severity-based SLAs", start: 30, end: 90, owner: "CISO", rows: [1, 3, 8, 9], why: "No structured patching. SLAs: critical CVEs 72 hours, high 30 days, medium 90 days, tracked through KRIs." },
    { ref: "R5", priority: "High", title: "Supply-chain security assessment for third-party OEM components", start: 60, end: 180, owner: "Procurement", rows: [5, 7, 8], why: "VW MIB3, Siemens and DCT bring risk outside direct control; PCAutomotive disclosed 21 MIB3 CVEs (2022 to 2024). Periodic supplier audits per IEC 62443-2-4." },
    { ref: "R6", priority: "Medium", title: "OT-specific incident response plan aligned with NCSC guidance", start: 90, end: 180, owner: "CISO / Ops", rows: [1, 6, 10], why: "No IR capability for manufacturing OT; must cover compromised robots, where safety comes before evidence preservation." },
    { ref: "R7", priority: "Medium", title: "RBAC and MFA across all OT management interfaces", start: 60, end: 120, owner: "IT Sec Lead", rows: [1, 4, 6, 10], why: "ABB, FANUC, FLIR and KUKA expose web interfaces with weak or default authentication." },
    { ref: "R8", priority: "Medium", title: "Security awareness training for engineering and operations staff", start: 90, end: 180, owner: "HR / CISO", rows: [3], why: "Human error remains a primary vector, for example opening malicious AutoCAD files." },
    { ref: "R9", priority: "Low", title: "Annual penetration testing across OT and IT", start: 180, end: 365, owner: "CISO", rows: [], why: "Validates controls and feeds results back into the register, closing the risk cycle." },
    { ref: "R10", priority: "Low", title: "Cybersecurity governance board with executive representation", start: 180, end: 365, owner: "CEO / Board", rows: [], why: "Board accountability: a defined risk appetite, prioritised investment and KRI review. The directive control under all the others." },
  ];
  // Report §3.1: immediate (0 to 90), medium (90 to 180), long (180 to 365).
  const horizons = [
    { name: "Immediate", from: 0, to: 90 },
    { name: "Medium", from: 90, to: 180 },
    { name: "Long", from: 180, to: 365 },
  ];

  // Threat intelligence looked up on 2026-12-01; data/lookups.json holds the sources.
  const intel = {
    date: "2026-12-01",
    kev: { catalogVersion: "2026.11.30", count: 1810, listed: [] },
    epss: {
      "CVE-2024-1913": [0.00691, 0.54087],
      "CVE-2022-1368": [0.01022, 0.6445],
      "CVE-2024-8591": [0.00222, 0.13629],
      "CVE-2019-13585": [0.14747, 0.96759],
      "CVE-2023-6248": [0.01477, 0.74619],
      "CVE-2021-33016": [0.01026, 0.64564],
      "CVE-2023-28905": [0.00707, 0.5464],
      "CVE-2023-28906": [0.0091, 0.61032],
      "CVE-2023-29113": [0.0021, 0.11818],
      "CVE-2025-31930": [0.00286, 0.22665],
      "CVE-2023-21412": [0.00593, 0.49725],
      "CVE-2023-21408": [0.00634, 0.51713],
      "CVE-2022-37061": [0.99627, 0.99947],
    },
  };

  return { intel, rows, bands, zones, conduits, frameworks, recommendations, horizons, ASSUME };
});
