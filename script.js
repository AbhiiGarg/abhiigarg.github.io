'use strict';

const themeToggle = document.getElementById('themeToggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme, persist = false) {
  const isLight = theme === 'light';
  if (isLight) document.documentElement.dataset.theme = 'light';
  else delete document.documentElement.dataset.theme;

  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(isLight));
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    const textEl = themeToggle.querySelector('.theme-toggle-text');
    if (textEl) textEl.textContent = isLight ? 'Dark' : 'Light';
  }
  if (themeMeta) themeMeta.setAttribute('content', isLight ? '#f6f8fa' : '#0a0f14');
  if (persist) {
    try { localStorage.setItem('ag-theme', isLight ? 'light' : 'dark'); } catch {}
  }
}

applyTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
themeToggle?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(next, true);
});

const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

function setMenuOpen(open) {
  if (!menuToggle || !mainNav) return;
  mainNav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

menuToggle?.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
});
mainNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));

// Project filters keep the selected state available to assistive technology.
const filterButtons = [...document.querySelectorAll('.filter-btn')];
const projectCards = [...document.querySelectorAll('.project-card')];
const filterStatus = document.getElementById('filterStatus');

let activeProjectFilter = 'soc';
let projectArchiveExpanded = false;
const projectArchiveToggle = document.getElementById('projectArchiveToggle');
const projectGrid = document.getElementById('projectGrid');

// Put each track's three strongest evidence-led projects first. The fourth
// project stays available in the archive toggle instead of competing on first scan.
if (projectGrid) {
  [...projectCards]
    .sort((a, b) => {
      const typeOrder = {soc: 0, vapt: 1};
      const typeDelta = (typeOrder[a.dataset.type] ?? 9) - (typeOrder[b.dataset.type] ?? 9);
      if (typeDelta !== 0) return typeDelta;
      return Number(a.dataset.priority || 99) - Number(b.dataset.priority || 99);
    })
    .forEach(card => projectGrid.appendChild(card));
}

function applyProjectFilter(filter, options = {}) {
  activeProjectFilter = filter;
  if (!options.preserveExpansion) projectArchiveExpanded = filter === 'all';
  if (projectGrid) projectGrid.dataset.filter = filter;

  filterButtons.forEach(button => {
    const active = button.dataset.filter === filter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  let visibleCount = 0;
  let totalCount = 0;
  projectCards.forEach(card => {
    const matchesTrack = filter === 'all' || card.dataset.type === filter;
    const isPriority = card.dataset.featured === 'true';
    const visible = matchesTrack && (filter === 'all' || projectArchiveExpanded || isPriority);
    card.classList.toggle('hidden', !visible);
    if (visible && card.classList.contains('reveal')) card.classList.add('visible');
    if (matchesTrack) totalCount += 1;
    if (visible) visibleCount += 1;
  });
  if (projectGrid) projectGrid.dataset.visibleCount = String(visibleCount);
  if (typeof renderProjectCarouselDots === 'function') renderProjectCarouselDots();

  if (filterStatus) {
    const label = filter === 'all' ? 'all' : filter.toUpperCase();
    const mode = filter === 'all' ? 'all' : projectArchiveExpanded ? 'all' : 'priority';
    filterStatus.textContent = filter === 'all'
      ? `Showing all ${visibleCount} projects across both tracks.`
      : `Showing ${visibleCount} ${mode} ${label} projects.`;
  }

  const additionalCount = Math.max(0, totalCount - projectCards.filter(card => card.dataset.type === filter && card.dataset.featured === 'true').length);
  if (projectArchiveToggle) {
    const showToggle = filter !== 'all' && additionalCount > 0;
    projectArchiveToggle.hidden = !showToggle;
    projectArchiveToggle.setAttribute('aria-expanded', String(projectArchiveExpanded));
    projectArchiveToggle.innerHTML = projectArchiveExpanded
      ? `Show only the 3 priority ${filter.toUpperCase()} projects <span aria-hidden="true">↑</span>`
      : `View ${additionalCount} additional ${filter.toUpperCase()} project${additionalCount === 1 ? '' : 's'} <span aria-hidden="true">↓</span>`;
  }
}

projectArchiveToggle?.addEventListener('click', () => {
  projectArchiveExpanded = !projectArchiveExpanded;
  applyProjectFilter(activeProjectFilter, {preserveExpansion: true});
});
filterButtons.forEach(button => button.addEventListener('click', () => applyProjectFilter(button.dataset.filter)));

// Give recruiters a focused, role-specific first view without hiding the second career track.
const roleModes = {
  soc: {
    eyebrow: 'HIRING FOCUS / SOC ANALYST TRAINEE',
    kicker: 'SECURITY OPERATIONS × SIEM & INCIDENT TRIAGE',
    headline: 'SOC Analyst <br class="br-desktop">Trainee',
    intro: 'Former SDET with 1.5+ years at InfoEdge, now focused on L1 SOC roles. Hands-on Elastic SIEM / Kibana, Sysmon and Linux log analysis, threshold detections, alert triage and evidence-led reporting in authorised lab environments.',
    positioning: '<strong>Primary application track:</strong> SOC Analyst Trainee / L1 Security Operations. <strong>Additional track:</strong> VAPT / Penetration Testing Trainee. I maintain separate resumes for each.',
    contact: 'Currently targeting SOC Analyst Trainee / L1 Security Operations roles; also open to VAPT Trainee opportunities. Use the matching resume above.',
    projects: 'View SOC projects ↘',
    resume: 'Download SOC resume ↓',
    resumeHref: 'reports/Abhishek_Garg_SOC_Analyst_Resume.pdf',
    stats: [
      ['3', 'Kibana panels built'],
      ['2', 'Threshold rules tested'],
      ['2,000', 'Linux log entries reviewed'],
      ['5', 'Alert records triaged']
    ],
    context: 'SOC figures come from controlled lab testing and supplied-log analysis. An alert is an investigation signal, not proof of malicious activity.',
    profileNote: 'SOC metrics represent controlled lab telemetry and supplied-log analysis; alerts are investigation signals, not proof of malicious activity.'
  },
  vapt: {
    eyebrow: 'HIRING FOCUS / JUNIOR VAPT ANALYST',
    kicker: 'PENETRATION TESTING × WEB, API & NETWORK SECURITY',
    headline: 'Junior VAPT <br class="br-desktop">Analyst',
    intro: 'Former SDET with 1.5+ years at InfoEdge, moving into penetration testing. Hands-on Nmap reconnaissance, Burp Suite web testing, Wireshark packet analysis and exploitation validation across intentionally vulnerable labs, with reports and remediation notes.',
    positioning: '<strong>Primary application track:</strong> Junior VAPT Analyst / Web Penetration Testing. <strong>Additional track:</strong> SOC Analyst / L1 Security Operations. I maintain separate resumes for each.',
    contact: 'Currently targeting Junior VAPT Analyst / Penetration Testing roles; also open to SOC Analyst / L1 opportunities. Use the matching resume above.',
    projects: 'View VAPT projects ↘',
    resume: 'Download VAPT resume ↓',
    resumeHref: 'reports/Abhishek_Garg_VAPT_Resume.pdf',
    stats: [
      ['112+', 'Vulnerability findings documented in training labs'],
      ['50+', 'PortSwigger labs completed'],
      ['6/6', 'Kioptrix lab levels completed'],
      ['7', 'Metasploitable service types enumerated']
    ],
    context: '112+ means vulnerability findings documented during practice on intentionally vulnerable training targets; it is not a count of client findings or unique CVEs. PortSwigger practice is shown as 50+ completed labs. The service-enumeration figure comes from the authorised Metasploitable lab VM.',
    profileNote: '112+ means documented vulnerability findings from intentionally vulnerable training targets. These are training-lab findings, not client discoveries or a count of unique CVEs.'
  }
};

const roleButtons = [...document.querySelectorAll('.role-option')];
const roleEyebrowText = document.getElementById('roleEyebrowText');
const roleKicker = document.getElementById('roleKicker');
const roleHeadline = document.getElementById('roleHeadline');
const roleIntro = document.getElementById('roleIntro');
const roleProjectsLink = document.getElementById('roleProjectsLink');
const roleResumeButton = document.getElementById('roleResumeButton');
const statValues = [...document.querySelectorAll('[data-stat-value]')];
const statLabels = [...document.querySelectorAll('[data-stat-label]')];
const statsContext = document.getElementById('statsContext');
const rolePositioning = document.getElementById('rolePositioning');
const contactBlurb = document.getElementById('contactBlurb');
const profileMetricNote = document.getElementById('profileMetricNote');
const heroEvidencePrimaryImage = document.getElementById('heroEvidencePrimaryImage');
const heroEvidencePrimaryLabel = document.getElementById('heroEvidencePrimaryLabel');
const heroEvidencePrimaryTitle = document.getElementById('heroEvidencePrimaryTitle');
const heroEvidenceSecondaryImage = document.getElementById('heroEvidenceSecondaryImage');
const heroEvidenceSecondaryLabel = document.getElementById('heroEvidenceSecondaryLabel');
const heroEvidenceSecondaryTitle = document.getElementById('heroEvidenceSecondaryTitle');
const heroVisual = document.querySelector('.hero-visual');

const heroEvidenceModes = {
  soc: {
    primary: {
      src: 'assets/soc-dashboard-full.webp',
      alt: 'Kibana dashboard built for Windows and Linux lab telemetry',
      label: 'SOC Operations',
      title: 'Elastic SIEM monitoring'
    },
    secondary: {
      src: 'assets/soc-alert-powershell.webp',
      alt: 'Kibana Discover evidence used to investigate an encoded PowerShell alert',
      label: 'Alert Investigation',
      title: 'PowerShell alert triage'
    }
  },
  vapt: {
    primary: {
      src: 'assets/vapt-bind-shell-root-proof.webp',
      alt: 'Netcat lab evidence showing root access on Metasploitable 2',
      label: 'VAPT Validation',
      title: 'Root access verified'
    },
    secondary: {
      src: 'assets/vapt-wireshark-http-credential-evidence.webp',
      alt: 'Wireshark packet capture showing an HTTP POST form request in the DVWA lab',
      label: 'Packet Analysis',
      title: 'HTTP credential exposure'
    }
  }
};

function applyHeroEvidence(role) {
  const evidence = heroEvidenceModes[role];
  if (!evidence) return;
  const apply = (image, label, title, data) => {
    if (image) { image.src = data.src; image.alt = data.alt; }
    if (label) label.textContent = data.label;
    if (title) title.textContent = data.title;
  };
  apply(heroEvidencePrimaryImage, heroEvidencePrimaryLabel, heroEvidencePrimaryTitle, evidence.primary);
  apply(heroEvidenceSecondaryImage, heroEvidenceSecondaryLabel, heroEvidenceSecondaryTitle, evidence.secondary);
  if (heroVisual) heroVisual.dataset.activeRole = role;
}

let activeRole = null;

function syncRoleInUrl(role) {
  try {
    const url = new URL(window.location.href);
    if (role === 'vapt') url.searchParams.set('track', 'vapt');
    else url.searchParams.delete('track');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // Keep role switching functional on browsers that restrict URL history updates.
  }
}

function applyRoleView(role, options = {}) {
  const mode = roleModes[role];
  if (!mode) return;

  const roleChanged = activeRole !== role;
  activeRole = role;
  document.documentElement.dataset.role = role;
  applyHeroEvidence(role);

  const socCard = document.querySelector('.soc-card');
  const vaptCard = document.querySelector('.vapt-card');
  const socStatus = document.getElementById('socTrackStatus');
  const vaptStatus = document.getElementById('vaptTrackStatus');
  if (socCard && vaptCard) {
    socCard.classList.toggle('is-active-track', role === 'soc');
    socCard.classList.toggle('is-secondary-track', role !== 'soc');
    vaptCard.classList.toggle('is-active-track', role === 'vapt');
    vaptCard.classList.toggle('is-secondary-track', role !== 'vapt');
  }
  if (socStatus) socStatus.textContent = role === 'soc' ? 'Active view' : 'Switch view';
  if (vaptStatus) vaptStatus.textContent = role === 'vapt' ? 'Active view' : 'Switch view';
  const socLink = socCard?.querySelector('.text-link');
  const vaptLink = vaptCard?.querySelector('.text-link');
  if (socLink) socLink.innerHTML = role === 'soc' ? 'View SOC projects <span>↘</span>' : 'Switch to SOC view <span>↘</span>';
  if (vaptLink) vaptLink.innerHTML = role === 'vapt' ? 'View VAPT projects <span>↘</span>' : 'Switch to VAPT view <span>↘</span>';

  roleButtons.forEach(button => {
    const active = button.dataset.role === role;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  if (roleEyebrowText) roleEyebrowText.textContent = mode.eyebrow;
  if (roleKicker) roleKicker.textContent = mode.kicker;
  if (roleHeadline) roleHeadline.innerHTML = mode.headline;
  if (roleIntro) roleIntro.textContent = mode.intro;
  if (roleProjectsLink) roleProjectsLink.textContent = mode.projects;
  if (roleResumeButton) {
    roleResumeButton.href = mode.resumeHref;
    roleResumeButton.textContent = mode.resume;
    roleResumeButton.setAttribute('aria-label', mode.resume.replace('↓', 'PDF'));
  }

  mode.stats.forEach((stat, index) => {
    if (statValues[index]) statValues[index].textContent = stat[0];
    if (statLabels[index]) statLabels[index].textContent = stat[1];
  });
  if (statsContext) statsContext.textContent = mode.context;
  if (profileMetricNote) profileMetricNote.textContent = mode.profileNote;
  if (rolePositioning) rolePositioning.innerHTML = mode.positioning;
  if (contactBlurb) contactBlurb.textContent = mode.contact;

  document.title = role === 'vapt'
    ? 'Abhishek Garg | Junior VAPT Analyst & Penetration Testing Portfolio'
    : 'Abhishek Garg | SOC Analyst Trainee & Cybersecurity Portfolio';

  applyProjectFilter(role);
  if (typeof syncSkillAccordionForRole === 'function') syncSkillAccordionForRole(role);
  if (roleChanged && options.syncUrl !== false) syncRoleInUrl(role);
}

roleButtons.forEach(button => button.addEventListener('click', () => applyRoleView(button.dataset.role)));

// The two specialisation cards must show the matching project set, not leave
// a recruiter on the previous track's filtered project list.
document.querySelectorAll('[data-role-target]').forEach(link => {
  link.addEventListener('click', () => applyRoleView(link.dataset.roleTarget));
});

// Allow a recruiter to open or share a role-specific landing view directly.
const requestedTrack = new URLSearchParams(window.location.search).get('track');
applyRoleView(requestedTrack === 'vapt' ? 'vapt' : 'soc', {syncUrl: false});
window.addEventListener('popstate', () => {
  const track = new URLSearchParams(window.location.search).get('track');
  // A fragment-only navigation (for example, a project shortcut) should not
  // reset the user's current role when the browser cannot persist query state.
  if (track === 'vapt' || track === 'soc') applyRoleView(track, {syncUrl: false});
});

const projectData = {
  siem: {
    eyebrow: 'SOC / SIEM MONITORING & DETECTION',
    title: 'Elastic SIEM Monitoring & Detection Rules',
    summary: 'Built a local Elastic Stack 8.x SOC lab using Kibana, Elastic Agent / Fleet, Windows Sysmon and Linux authentication / system telemetry. The result was a cross-platform dashboard with three visualisations and two threshold-based detection rules.',
    workflow: [
      'Collected Windows Sysmon process-creation / PowerShell events and Kali Linux system and authentication logs through the lab telemetry pipeline.',
      'Created three Kibana panels: Event Activity by Host, Suspicious PowerShell Execution and Linux Authentication Activity.',
      'Configured a threshold rule for 3 or more Encoded PowerShell events for the same host and user within a five-minute search window.',
      'Configured a threshold rule for 5 or more matching Linux authentication failures on the Kali host within a five-minute search window.',
      'Generated harmless, controlled test events. Kibana Discover showed the matching documents and both rules generated high-severity lab alerts.'
    ],
    tags: ['Elastic Stack 8.x', 'Kibana', 'Elastic Agent / Fleet', 'KQL', 'Windows Sysmon', 'PowerShell', 'Linux system.auth', 'Threshold rules', 'MITRE ATT&CK'],
    note: 'Lab validation only: the alerts were generated by controlled test activity. Encoded PowerShell and failed authentication are investigation signals, not proof of malicious activity. The report explicitly lists C2 monitoring as future work, not a capability of the current dashboard.',
    links: [
      {label:'Open sanitised public project summary', href:'reports/report-viewer.html?doc=SOC_Elastic_SIEM_Dashboard_Report', docSlug:'SOC_Elastic_SIEM_Dashboard_Report'},
      {label:'View the full dashboard capture', href:'assets/soc-dashboard-full.webp'}
    ]
  },
  triage: {
    eyebrow: 'SOC / ALERT TRIAGE & INVESTIGATION',
    title: 'Cross-Platform Alert Triage & False-Positive Analysis',
    summary: 'Investigated five alert records in the ELK lab by reviewing the alert conditions and original event context. The work includes benign true-positive classifications and a false-positive root-cause analysis.',
    workflow: [
      'Reviewed repeated Encoded PowerShell alerts and nine related Sysmon process-creation events. Decoded the Base64 command to Write-Output \'SOC-LAB-ENCODED-TEST\' and confirmed that it was an authorised harmless lab test.',
      'Reviewed repeated Kali sudo authentication failures. The PAM events showed a local terminal (tty=/dev/pts/0) and an empty rhost field; the activity was confirmed as intentional local testing.',
      'Investigated a low-severity Windows failed-login alert. The matching event came from Microsoft-Windows-EventSystem / Application and described duplicate event suppression, not a failed Windows logon.',
      'Identified that the original query checked event.code 4625 and the agent name without validating the provider and channel. Documented a narrower query using the Security-Auditing provider and Security channel.',
      'Recorded classifications, timelines, relevant MITRE ATT&CK behaviour references and recommended next steps.'
    ],
    tags: ['Elastic / Kibana', 'Sysmon Event ID 1', 'PowerShell', 'Base64 decoding', 'PAM', 'Windows Event Logs', 'False-positive analysis', 'MITRE ATT&CK'],
    note: 'The five alert records are not five different attack incidents: records 1–2 relate to the same PowerShell lab-test pattern, and records 3–4 relate to the same local sudo test pattern. The fifth record was a false positive.',
    links: [
      {label:'Open sanitised public project summary', href:'reports/report-viewer.html?doc=SOC_Alert_Triage_Investigation_Report', docSlug:'SOC_Alert_Triage_Investigation_Report'},
      {label:'View PowerShell Discover evidence', href:'assets/soc-alert-powershell.webp'},
    ]
  },
  manual: {
    eyebrow: 'SOC / MANUAL LOG INVESTIGATION',
    title: 'Manual Linux Log Investigation',
    summary: 'Reviewed a supplied Linux log file containing 2,000 entries from 14 June to 27 July 2005. The investigation focused on SSH authentication, FTP connections, user sessions, DNS messages and system errors.',
    workflow: [
      'Reviewed the log source and organised findings by timestamp, service and observed behaviour.',
      'Documented ten patterns, including repeated root SSH failures, repeated unknown-user attempts, rapid FTP connection bursts, Kerberos failures and malformed DNS NOTIFY messages.',
      'Recorded supporting indicators such as source IPs, hostnames, usernames and relevant services, with line references from the source log.',
      'Built an investigation timeline and recommended correlating the events with firewall, network-capture and authentication records.',
      'Kept conclusions evidence-led: the available file did not confirm successful compromise, data theft or a DoS attack.'
    ],
    tags: ['Linux logs', 'sshd / pam_unix', 'FTP / ftpd', 'Kerberos', 'DNS / named', 'SNMP', 'IOC review', 'Timeline building', 'Escalation notes'],
    note: 'The report treats the entries as suspicious patterns requiring validation, not confirmed attacker activity. Its conclusion explicitly states that the available log file was insufficient to confirm a successful intrusion.',
    links: [
      {label:'Open sanitised public project summary', href:'reports/report-viewer.html?doc=SOC_Manual_Log_Investigation_Report', docSlug:'SOC_Manual_Log_Investigation_Report'},
      {label:'View SSH authentication excerpt', href:'assets/soc-manual-log-ssh-evidence.webp'},
      {label:'View DNS / FTP excerpt', href:'assets/soc-manual-log-dns-ftp-evidence.webp'}
    ]
  },
  multivector: {
    eyebrow: 'SOC / MULTI-VECTOR INCIDENT INVESTIGATION',
    title: 'Multi-Vector Threat Investigation',
    summary: 'A simulated ELK lab exercise covering four incident categories: phishing, malware, brute force and insider threat. The project prioritised the scenarios by severity, affected assets and potential impact, with the clearest event-level evidence focused on the insider-threat sequence.',
    workflow: [
      'Set initial priorities across insider threat, malware, brute force and phishing; insider threat was ranked highest because of potential access to sensitive organisational data.',
      'Reviewed simulated Windows Security Event ID 4663 records showing successful ReadData access to confidential Finance files by a user assigned to an HR Coordinator role.',
      'Reviewed PowerShell process evidence for creation of a ZIP archive named Payroll_Q4.zip in the user’s temporary folder.',
      'Reviewed a simulated DLP alert for a 125,829,120-byte transfer to drive.google.com. The alert action was alert_only, so the transfer was detected but not blocked in the scenario.',
      'Documented the need to verify the user’s actual access permissions and business requirement, preserve evidence, and coordinate confidentially with authorised stakeholders.'
    ],
    tags: ['ELK / Kibana', 'Event ID 4663', 'PowerShell', 'DLP alerts', 'Insider-threat handling', 'Severity prioritisation', 'Evidence preservation'],
    note: 'This is simulated lab telemetry, not a real employee incident. The report scopes four threat categories, while its most detailed visible event evidence is the insider-threat file-access / archive / DLP chain; it should not be presented as four fully evidenced real-world cases.',
    links: [
      {label:'Open the 9-page Multi-Vector investigation report', href:'reports/report-viewer.html?doc=SOC_Multi_Vector_Threat_Investigation_Report', docSlug:'SOC_Multi_Vector_Threat_Investigation_Report'},
      {label:'View simulated DLP alert evidence', href:'assets/soc-multivector-dlp-evidence.webp'},
      {label:'View PowerShell archive evidence', href:'assets/soc-multivector-powershell-evidence.webp'}
    ]
  },
  recon: {
    eyebrow: 'VAPT / RECONNAISSANCE & ATTACK-SURFACE REVIEW',
    title: 'Recon Intelligence & Attack Surface Assessment',
    summary: 'A two-part assessment that kept passive public-source reconnaissance of an assigned training domain separate from active Nmap enumeration of an intentionally vulnerable lab VM. The public copy withholds the domain inventory and network identifiers; no exploitation was performed.',
    workflow: [
      'Reviewed public WHOIS / DNS information, public subdomain sources, search-indexed login-page references and technology-profile clues for the passive training-domain exercise. The domain name, subdomains, IPs and contact inventory are withheld from the public copy. No port scans, login attempts or application tests were performed against that domain.',
      'Ran Nmap 7.99 against 15 specifically selected TCP ports on the local Metasploitable 2 lab VM. All 15 selected ports were reported open; this was not a full 1–65535 port scan.',
      'Reviewed service banners and script output across FTP, SSH, Telnet, SMTP, HTTP, RPC, SMB, Bind Shell, MySQL, VNC, X11 and Ruby DRb.',
      'Prioritised observations such as anonymous plain-text FTP, Telnet, legacy service versions, disabled SMB signing and the Bind Shell-labelled service.',
      'Recorded scope limitations, potential risks and practical recommendations. No connection was made to the Bind Shell during this reconnaissance assessment.'
    ],
    tags: ['Nmap 7.99', 'WHOIS', 'DNSRecon', 'Public-source research', 'Service / version detection', 'NSE scripts', 'Risk prioritisation', 'Metasploitable 2'],
    note: 'Scope distinction: the assigned public training domain was reviewed only through public sources; its identity and asset inventory are withheld. Active scanning was performed separately against the local Metasploitable 2 lab VM. The scan covered 15 selected ports, not the full port range, and no exploitation was performed in this assessment.',
    links: [
      {label:'Open sanitised public reconnaissance summary', href:'reports/report-viewer.html?doc=VAPT_Recon_Intelligence_Assessment_Report', docSlug:'VAPT_Recon_Intelligence_Assessment_Report'},
      {label:'View Nmap service details', href:'assets/metasploitable-nmap-service-details.webp'}
    ]
  },
  bindshell: {
    eyebrow: 'VAPT / EXPLOIT VALIDATION & REPORTING',
    title: 'Unauthenticated Bind Shell on Metasploitable 2',
    summary: 'Follow-up validation in the authorised Metasploitable 2 lab. The report documents an unauthenticated Bind Shell service on TCP/1524 and verifies that a Netcat connection provided root-level shell access.',
    workflow: [
      'Used Nmap to identify the Bind Shell service on TCP port 1524 in the lab target.',
      'Connected to the service using Netcat on TCP port 1524. The target address is withheld from the public copy.',
      'Ran whoami and id to verify the resulting shell identity and UID 0 (root).',
      'Documented the finding as Unauthenticated Bind Shell Access on TCP Port 1524, with Critical severity in the lab report.',
      'Recommended disabling the Bind Shell service, removing unnecessary services, closing the exposed port and enforcing authenticated remote access.'
    ],
    tags: ['Metasploitable 2', 'Nmap', 'Netcat', 'TCP/1524', 'Root access verification', 'Proof of concept', 'Remediation reporting'],
    note: 'This was an intentionally vulnerable lab machine. The Critical severity label applies to the lab finding described in the report; this was not a production assessment.',
    links: [
      {label:'Open sanitised public Bind Shell summary', href:'reports/report-viewer.html?doc=VAPT_Unauthenticated_Bind_Shell_Report', docSlug:'VAPT_Unauthenticated_Bind_Shell_Report'},
      {label:'View root-access verification evidence', href:'assets/vapt-bind-shell-root-proof.webp'}
    ]
  },
  credential: {
    eyebrow: 'VAPT / PACKET ANALYSIS',
    title: 'HTTP Credential Exposure Analysis',
    summary: 'Used the DVWA application running on Metasploitable 2 to perform a login test, then inspected the captured traffic in Wireshark. The report demonstrates that form credentials were transmitted in plaintext over HTTP.',
    workflow: [
      'Used Kali Linux as the client and Metasploitable 2 as the lab server hosting DVWA.',
      'Captured the login request in Wireshark and inspected the HTTP POST to /dvwa/login.php.',
      'Confirmed that the form data was visible in the HTTP packet and that the connection used HTTP rather than HTTPS.',
      'Documented the weakness as credential exposure through insecure network transmission and described risks such as credential theft and session compromise.',
      'Recommended HTTPS/TLS, multi-factor authentication, secure session handling and appropriate network controls.'
    ],
    tags: ['DVWA', 'Metasploitable 2', 'Wireshark', 'HTTP POST', 'Plaintext exposure', 'Packet inspection', 'HTTPS / TLS'],
    note: 'The packet capture demonstrates plaintext credential exposure over HTTP. It does not independently demonstrate an active Man-in-the-Middle attack. Sample lab values are redacted from the public screenshot and public report copy.',
    links: [
      {label:'Open sanitised public credential-exposure summary', href:'reports/report-viewer.html?doc=VAPT_HTTP_Credential_Exposure_Report_Public_Copy', docSlug:'VAPT_HTTP_Credential_Exposure_Report_Public_Copy'},
      {label:'View the redacted Wireshark capture', href:'assets/vapt-wireshark-http-credential-evidence.webp'}
    ]
  },
  hashes: {
    eyebrow: 'VAPT / PASSWORD SECURITY',
    title: 'Password Hash Identification & Recovery',
    summary: 'Analysed six lab-provided hashes using HashID and Hashcat. The documented exercise used Hashcat MD5 mode with a lab-provided wordlist and recovered five of the six hashes through a dictionary attack.',
    workflow: [
      'Used HashID to identify possible formats for the six provided 32-character hashes. The report lists multiple candidates, including MD5, MD4 and NTLM.',
      'Used Hashcat mode 0 (MD5) with dictionary-attack mode and the lab-provided wordlist, following the lab task specification.',
      'Recovered five of six hashes; one remained unrecovered using the supplied wordlist.',
      'Recorded the 83.33% lab recovery rate, the limitations of a wordlist-based attempt and risks from predictable passwords and credential reuse.',
      'Documented recommendations around unique salts, secure password storage and stronger password choices.'
    ],
    tags: ['HashID', 'Hashcat', 'MD5 mode 0', 'Dictionary attack', 'Wordlist analysis', 'Password security'],
    note: 'This was a controlled exercise using lab-provided hashes and a wordlist. Plaintext values and the supplied wordlist have been removed from the public report copy. For production password storage, use a purpose-built password-hashing scheme such as Argon2id, bcrypt, scrypt or PBKDF2 rather than a fast general-purpose hash alone.',
    links: [
      {label:'Open sanitised public password-security summary', href:'reports/report-viewer.html?doc=VAPT_Password_Hash_Recovery_Report_Public_Copy', docSlug:'VAPT_Password_Hash_Recovery_Report_Public_Copy'},
      {label:'View Hashcat run evidence', href:'assets/vapt-hashcat-run-evidence.webp'}
    ]
  },
  webapp: {
    eyebrow: 'VAPT / WEB APPLICATION & AUTHORISED LABS',
    title: 'Web & Vulnerability Assessment Lab Portfolio',
    summary: 'A collection of structured web and network penetration-testing practice across PortSwigger Web Security Academy, Kioptrix Levels 1–6 and OWASP Juice Shop. Current PortSwigger progress is 50+ completed labs, with documented vulnerability findings from intentionally vulnerable training targets.',
    workflow: [
      'Current progress: 50+ completed PortSwigger Web Security Academy labs. The linked DOM XSS, SQL injection and Burp Suite screenshots show selected examples of practical work.',
      'Completed all six Kioptrix lab levels and performed additional OWASP Juice Shop testing.',
      'Practised reconnaissance and service enumeration with Nmap and enum4linux; researched service-specific weaknesses with SearchSploit.',
      'Worked through SQL injection, XSS, local file inclusion / path traversal, authentication logic and access-control testing using Burp Suite and other lab tools.',
      'Validated selected exploits in controlled labs with Metasploit and SQLMap, then documented attack paths and evidence in lab notes.'
    ],
    tags: ['PortSwigger Academy', '50+ completed labs', 'Kioptrix 1–6', 'OWASP Juice Shop', 'Burp Suite', 'Nmap', 'SearchSploit', 'Metasploit', 'SQLMap', 'SQLi / XSS'],
    note: 'PortSwigger progress is displayed as 50+ completed labs. The linked screenshots show selected solved lab examples, not a full export of every completed lab. The 112+ figure means findings documented during practice on intentionally vulnerable training targets; it is not a count of client findings or unique CVEs.',
    links: [
      {label:'View solved DOM XSS lab evidence', href:'assets/portswigger-dom-xss-solved.png'},
      {label:'View Burp Suite session-handling evidence', href:'assets/burp-session-handling.png'},
      {label:'View Burp Intruder configuration evidence', href:'assets/burp-intruder-attack-types.png'},
      {label:'View Blind SQL injection lab evidence', href:'assets/blind-sqli-lab-evidence.png'}
    ]
  }
};

const modal = document.getElementById('projectModal');
const lightbox = document.getElementById('lightbox');
let lastFocusedElement = null;
let usedKeyboardRecently = false;
document.addEventListener('keydown', () => { usedKeyboardRecently = true; }, true);
document.addEventListener('pointerdown', () => { usedKeyboardRecently = false; }, true);

function getFocusableElements(container) {
  return [...container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    .filter(element => element.getClientRects().length > 0);
}

function openProjectModal(trigger) {
  const data = projectData[trigger.dataset.modal];
  if (!data || !modal) return;
  lastFocusedElement = trigger;
  document.getElementById('modalEyebrow').textContent = data.eyebrow;
  document.getElementById('modalTitle').textContent = data.title;
  document.getElementById('modalSummary').textContent = data.summary;
  const note = document.getElementById('modalNote');
  note.textContent = data.note || '';
  note.hidden = !data.note;

  const list = document.getElementById('modalWorkflow');
  list.replaceChildren();
  data.workflow.forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    list.appendChild(li);
  });

  const tags = document.getElementById('modalTags');
  tags.replaceChildren();
  data.tags.forEach(item => {
    const span = document.createElement('span');
    span.textContent = item;
    tags.appendChild(span);
  });

  const footer = document.getElementById('modalFooter');
  footer.replaceChildren();
  data.links.forEach(item => {
    const link = document.createElement('a');
    link.href = item.href;
    link.textContent = `${item.label} ↗`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (item.docSlug) {
      link.dataset.docSlug = item.docSlug;
      link.dataset.docTitle = data.title;
      link.addEventListener('click', event => {
        event.preventDefault();
        closeProjectModal();
        openReportPreviewModal(item.docSlug, data.title, link);
      });
    }
    footer.appendChild(link);
  });
  footer.hidden = data.links.length === 0;

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  if (usedKeyboardRecently) {
    modal.querySelector('.modal-close')?.focus();
  } else {
    modal.querySelector('.modal-panel')?.focus({ preventScroll: true });
  }
}

function closeProjectModal() {
  if (!modal?.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  if (usedKeyboardRecently) {
    lastFocusedElement?.focus?.({ preventScroll: true });
  }
}

document.querySelectorAll('[data-modal]').forEach(button => {
  button.addEventListener('click', () => openProjectModal(button));
});
document.querySelectorAll('.project-card .project-content').forEach(content => {
  content.addEventListener('click', event => {
    if (event.target.closest('a, button[data-modal]')) return;
    if (window.getSelection?.()?.toString().trim()) return;
    const trigger = content.querySelector('button[data-modal]');
    if (trigger) openProjectModal(trigger);
  });
});
document.querySelectorAll('.track-card').forEach(card => {
  card.addEventListener('click', event => {
    if (event.target.closest('a, button')) return;
    if (window.getSelection?.()?.toString().trim()) return;
    const link = card.querySelector('a[data-role-target]');
    if (link) link.click();
  });
});
document.querySelectorAll('.supporting-card').forEach(card => {
  card.addEventListener('click', event => {
    if (event.target.closest('a, button')) return;
    if (window.getSelection?.()?.toString().trim()) return;
    const modalBtn = card.querySelector('button[data-modal]');
    if (modalBtn) return openProjectModal(modalBtn);
    const link = card.querySelector('a[href]');
    if (link) link.click();
  });
});
document.querySelectorAll('.resume-download-card').forEach(card => {
  card.addEventListener('click', event => {
    if (event.target.closest('a, button')) return;
    if (window.getSelection?.()?.toString().trim()) return;
    const previewBtn = card.querySelector('[data-cv-preview]');
    if (previewBtn) openCvPreviewModal(previewBtn.dataset.cvPreview, previewBtn);
  });
});

const cvModal = document.getElementById('cvModal');
const cvPreviewFrame = document.getElementById('cvPreviewFrame');
const cvConfigs = {
  soc: {
    title: 'SOC Analyst Trainee — Resume',
    previewHtml: 'reports/soc-resume-preview.html',
    pdfHref: 'reports/Abhishek_Garg_SOC_Analyst_Resume.pdf'
  },
  vapt: {
    title: 'Junior VAPT Analyst — Resume',
    previewHtml: 'reports/vapt-resume-preview.html',
    pdfHref: 'reports/Abhishek_Garg_VAPT_Resume.pdf'
  }
};

function openDocModal({ eyebrow, title, embedUrl, newTabUrl, pdfHref, trigger }) {
  if (!cvModal || !cvPreviewFrame) return;
  lastFocusedElement = trigger || null;
  const ey = document.getElementById('cvModalEyebrow');
  if (ey) ey.textContent = eyebrow;
  document.getElementById('cvModalTitle').textContent = title;
  document.getElementById('cvModalNewTab').href = newTabUrl;
  document.getElementById('cvModalDownload').href = pdfHref;
  cvPreviewFrame.src = embedUrl;
  cvModal.classList.add('open');
  cvModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  if (usedKeyboardRecently) cvModal.querySelector('[data-close-cv="true"].modal-close')?.focus();
  else cvModal.querySelector('.modal-panel')?.focus({ preventScroll: true });
}

function openCvPreviewModal(role, trigger) {
  const cfg = cvConfigs[role];
  if (!cfg) return;
  openDocModal({
    eyebrow: 'RESUME PREVIEW',
    title: cfg.title,
    embedUrl: cfg.previewHtml,
    newTabUrl: cfg.previewHtml,
    pdfHref: cfg.pdfHref,
    trigger,
  });
}

function openReportPreviewModal(slug, title, trigger) {
  const cleanTitle = title || slug.replace(/_/g, ' ');
  openDocModal({
    eyebrow: 'SANITISED PUBLIC REPORT',
    title: cleanTitle,
    embedUrl: `reports/report-viewer.html?doc=${encodeURIComponent(slug)}&embed=1`,
    newTabUrl: `reports/report-viewer.html?doc=${encodeURIComponent(slug)}`,
    pdfHref: `reports/${slug}.pdf`,
    trigger,
  });
}

function closeCvPreviewModal() {
  if (!cvModal?.classList.contains('open')) return;
  cvModal.classList.remove('open');
  cvModal.setAttribute('aria-hidden', 'true');
  if (cvPreviewFrame) cvPreviewFrame.src = 'about:blank';
  document.body.classList.remove('modal-open');
  if (usedKeyboardRecently) lastFocusedElement?.focus?.({ preventScroll: true });
}

document.querySelectorAll('[data-cv-preview]').forEach(btn => {
  btn.addEventListener('click', () => openCvPreviewModal(btn.dataset.cvPreview, btn));
});
document.querySelectorAll('a[data-doc-slug]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    openReportPreviewModal(link.dataset.docSlug, link.dataset.docTitle || link.textContent.trim(), link);
  });
});
cvModal?.querySelectorAll('[data-close-cv="true"]').forEach(el => el.addEventListener('click', closeCvPreviewModal));
modal?.querySelectorAll('[data-close="true"]').forEach(element => element.addEventListener('click', closeProjectModal));

function openLightbox(trigger) {
  if (!lightbox) return;
  lastFocusedElement = trigger;
  const image = document.getElementById('lightboxImage');
  const thumbnail = trigger.querySelector('img');
  image.src = trigger.dataset.image;
  image.alt = thumbnail?.alt || 'Project evidence preview';
  document.getElementById('lightboxCaption').textContent = trigger.dataset.caption || '';
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  if (usedKeyboardRecently) lightbox.querySelector('.lightbox-close')?.focus();
}

function closeLightbox() {
  if (!lightbox?.classList.contains('open')) return;
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.getElementById('lightboxImage').removeAttribute('src');
  document.body.classList.remove('modal-open');
  if (usedKeyboardRecently) lastFocusedElement?.focus?.({ preventScroll: true });
}

document.querySelectorAll('.evidence-item').forEach(item => item.addEventListener('click', () => openLightbox(item)));
lightbox?.querySelectorAll('[data-close-lightbox="true"]').forEach(element => element.addEventListener('click', closeLightbox));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (lightbox?.classList.contains('open')) closeLightbox();
    else if (cvModal?.classList.contains('open')) closeCvPreviewModal();
    else if (modal?.classList.contains('open')) closeProjectModal();
    else if (mainNav?.classList.contains('open')) setMenuOpen(false);
  }
  if (event.key !== 'Tab') return;
  const overlay = lightbox?.classList.contains('open')
    ? lightbox
    : (cvModal?.classList.contains('open') ? cvModal : (modal?.classList.contains('open') ? modal : null));
  if (!overlay) return;
  const focusable = getFocusableElements(overlay);
  if (!focusable.length) {
    event.preventDefault();
    overlay.querySelector('[tabindex="-1"]')?.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

const copyEmail = document.getElementById('copyEmail');
const toast = document.getElementById('toast');
copyEmail?.addEventListener('click', async () => {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
    await navigator.clipboard.writeText('agarg7314@gmail.com');
    toast.textContent = 'Email copied to clipboard';
  } catch {
    toast.textContent = 'Email: agarg7314@gmail.com';
  }
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2600);
});

document.getElementById('year').textContent = new Date().getFullYear();

// Reveal is progressive enhancement; content remains visible if JS or motion support is absent.
const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-reveal');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });
  revealElements.forEach(element => observer.observe(element));
} else {
  revealElements.forEach(element => element.classList.add('visible'));
}

// Interactive Skills Accordion (mobile) + role-aware default expanded group
function setSkillGroupOpen(group, open) {
  group.classList.toggle('is-open', open);
  const btn = group.querySelector('.skill-head');
  if (btn) btn.setAttribute('aria-expanded', String(open));
}
function syncSkillAccordionForRole(role) {
  const groups = [...document.querySelectorAll('.skill-group[data-skill-key]')];
  if (!groups.length) return;
  const preferredKey = role === 'vapt' ? 'network' : 'siem';
  groups.forEach(group => {
    setSkillGroupOpen(group, group.dataset.skillKey === preferredKey);
  });
}
document.querySelectorAll('.skill-group[data-skill-key]').forEach(group => {
  const btn = group.querySelector('.skill-head');
  btn?.addEventListener('click', () => {
    if (window.innerWidth > 700) return;
    const willOpen = !group.classList.contains('is-open');
    document.querySelectorAll('.skill-group[data-skill-key]').forEach(other => {
      if (other !== group) setSkillGroupOpen(other, false);
    });
    setSkillGroupOpen(group, willOpen);
  });
});
syncSkillAccordionForRole(document.documentElement.dataset.role === 'vapt' ? 'vapt' : 'soc');

// Subtle staggered entrance delays inside card grids
document.querySelectorAll('.tracks-grid, .project-grid, .supporting-grid, .skill-groups').forEach(container => {
  [...container.children].forEach((child, idx) => {
    if (child.classList.contains('reveal') || child.classList.contains('skill-group')) {
      child.style.setProperty('--stagger', `${Math.min(idx, 5) * 45}ms`);
    }
  });
});

// Cursor-tracking radial spotlight glow on cards (desktop hover only, respects reduced motion)
const canUseSpotlight = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (canUseSpotlight) {
  document.querySelectorAll('.track-card, .project-card, .supporting-card, .resume-download-card, .skill-group, .contact-card').forEach(card => {
    card.classList.add('spotlight-card');
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${Math.round(e.clientX - rect.left)}px`);
      card.style.setProperty('--my', `${Math.round(e.clientY - rect.top)}px`);
    });
  });
}

// Top scroll reading progress bar (GPU scaleX transform)
const scrollProgress = document.getElementById('scrollProgress');
if (scrollProgress) {
  let ticking = false;
  const updateProgress = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateProgress);
    }
  }, { passive: true });
  updateProgress();
}

// Mobile bottom dock active section scroll-spy (instant highlight on tap, no flicker during smooth scroll)
const dockLinks = [...document.querySelectorAll('#mobileDock a[data-dock]')];
if (dockLinks.length) {
  let dockLockUntil = 0;
  const setActiveDock = (id) => {
    dockLinks.forEach(a => a.classList.toggle('is-active', a.dataset.dock === id));
  };

  dockLinks.forEach(a => {
    a.addEventListener('click', () => {
      dockLockUntil = Date.now() + 900;
      setActiveDock(a.dataset.dock);
    });
  });

  const releaseDockLock = () => { dockLockUntil = 0; };
  window.addEventListener('scrollend', releaseDockLock, { passive: true });
  window.addEventListener('wheel', releaseDockLock, { passive: true });
  window.addEventListener('touchstart', releaseDockLock, { passive: true });

  if ('IntersectionObserver' in window) {
    const dockObserver = new IntersectionObserver((entries) => {
      if (Date.now() < dockLockUntil) return;
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (!visible.length) return;
      setActiveDock(visible[0].target.id);
    }, { rootMargin: '-32% 0px -48% 0px', threshold: [0.05, 0.2, 0.5] });
    dockLinks.forEach(a => {
      const section = document.getElementById(a.dataset.dock);
      if (section) dockObserver.observe(section);
    });
  }
}

// Mobile horizontal project carousel pagination dots
function getVisibleProjectCards() {
  return [...document.querySelectorAll('#projectGrid .project-card:not(.hidden)')];
}
function updateActiveCarouselDot() {
  const dotsEl = document.getElementById('projectCarouselDots');
  if (!projectGrid || !dotsEl) return;
  const cards = getVisibleProjectCards();
  const dots = [...dotsEl.querySelectorAll('.carousel-dot')];
  if (!cards.length || !dots.length) return;
  const scrollLeft = projectGrid.scrollLeft;
  let activeIdx = 0;
  let minDiff = Infinity;
  cards.forEach((card, i) => {
    const diff = Math.abs(card.offsetLeft - projectGrid.offsetLeft - scrollLeft);
    if (diff < minDiff) {
      minDiff = diff;
      activeIdx = i;
    }
  });
  dots.forEach((dot, i) => dot.classList.toggle('is-active', i === activeIdx));
}
function renderProjectCarouselDots() {
  const dotsEl = document.getElementById('projectCarouselDots');
  if (!dotsEl || !projectGrid) return;
  const cards = getVisibleProjectCards();
  dotsEl.innerHTML = '';
  cards.forEach((card, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', `Scroll to project ${i + 1}`);
    dot.addEventListener('click', () => {
      projectGrid.scrollTo({ left: card.offsetLeft - projectGrid.offsetLeft, behavior: 'smooth' });
    });
    dotsEl.appendChild(dot);
  });
  projectGrid.scrollLeft = 0;
}
projectGrid?.addEventListener('scroll', () => {
  window.requestAnimationFrame(updateActiveCarouselDot);
}, { passive: true });
renderProjectCarouselDots();
