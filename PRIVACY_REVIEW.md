# Public Portfolio Privacy Review

## Result

The public bundle was sanitised before delivery. No government ID numbers, banking details, passwords, API keys, private keys, GPS coordinates or exact home/street address were found in the inspected website source, final public images or retained public-summary PDFs.

## Intentionally public professional contact data

The portfolio and the two resume PDFs intentionally include the candidate's name, email address, phone number, city/state-level location, LinkedIn URL and GitHub URL. These are personal data and will be visible to anyone who can access the public site. The city/state is not a street address. Keep these details only if comfortable receiving recruiter and public enquiries at them.

## Technical data removed from public copies

- VMware virtual NIC MAC addresses and private lab IP addresses.
- Local Kibana URL, local lab hostname and local account identifiers.
- CPU model, memory resource figures and local working-directory detail from the Hashcat evidence.
- Temporary PortSwigger lab-instance host identifiers and a lab-specific tracking token.
- Source IPs / hostnames from sample Linux log excerpts.
- Third-party reconnaissance domain, subdomain, resolved-IP and contact inventory.
- Embedded wordlist attachment, raw password hashes and plaintext recovery values from the password-recovery report.

## Retained simulated data

The Multi-Vector Threat Investigation is explicitly labelled simulated lab telemetry. The example user and business file names in that report belong to the exercise scenario and are not presented as real employee data.

## External requests

The page loads Google Fonts from Google's font CDN. No analytics, tracking pixels, external JavaScript trackers, API keys or form endpoints were found in the inspected HTML/JS. As with any externally hosted font, the browser makes a request to the font provider when loading the page.

## Limitations

This was a static review of the local distribution folder and its retained evidence. It cannot verify that a previously published copy, a GitHub repository history, a cached deployment, or an external backup has been purged. If an earlier version was already public, replace the deployment with this sanitised bundle and remove older public release assets/repository history as appropriate.
