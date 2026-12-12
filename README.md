# Abhishek Garg - Cybersecurity Portfolio (Dark Hacker Edition)

A responsive static portfolio focused on entry-level SOC Analyst / L1 Security Operations and VAPT / Penetration Testing opportunities.

## Run locally

1. Extract the ZIP.
2. Open `index.html` in a modern browser, or run a local static server from this folder.
3. For GitHub Pages, upload the contents of this folder to the repository root (or configure Pages to publish this folder).

## What's included

- Role selector for SOC and VAPT views.
- Role-specific hero evidence, metrics, projects and resume downloads.
- Eight curated featured projects across SOC and VAPT plus supporting technical work.
- Sanitised public project summaries and both one-page role-specific resumes.
- Project detail dialogs, evidence lightbox and mobile navigation.

## Evidence and claim notes

- 112+ refers to documented vulnerability findings across intentionally vulnerable training targets. It is not a production/client finding count or a count of unique CVEs.
- 50+ PortSwigger labs is the current user-reported total. Selected solved-lab screenshots illustrate practical work; the displayed completion total remains 50+.
- SOC events and DLP transfer activity are lab simulations, not real-world incidents.
- Reconnaissance and exploitation are separately labelled; the public copy withholds the assigned public-domain inventory and local network identifiers.
- Public PDF files are concise sanitised summaries. Original working reports containing lab identifiers or third-party asset inventories are not included in this public bundle.

## Public contact details

The contact section and role-specific resumes intentionally display the email address, phone number, LinkedIn / GitHub profile links and city-level location supplied for professional contact. Remove or replace these before publishing if you do not want them publicly discoverable.

## Privacy sanitisation performed

- Removed local private IP addresses, VMware virtual MAC addresses, lab hostnames and local account identifiers from the public screenshots/reports where present.
- Removed the local Kibana browser URL and agent identifiers from evidence.
- Removed CPU / memory / working-directory details from the Hashcat evidence image.
- Removed temporary PortSwigger lab-instance identifiers and a lab tracking token from screenshots.
- Replaced the detailed third-party reconnaissance inventory with an anonymised summary.
- Replaced the password-recovery report with a summary that has no embedded wordlist, hashes or plaintext password values.
- Removed EXIF metadata from supplied public image assets (no GPS data was present in the inspected asset set).

## Customisation

- Main content: `index.html`
- Interactions and project detail data: `script.js`
- Styling: `styles.css`, `styles-editorial.css`, `styles-hacker.css`
- Screenshots and icons: `assets/`
- Public summaries and resumes: `reports/`
