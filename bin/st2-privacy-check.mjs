#!/usr/bin/env node
import { checkSite } from '../check.mjs';
const args = process.argv.slice(2), json = args.includes('--json'), site = args.find((a) => !a.startsWith('-'));
if (!site) { console.log('Usage: st2-privacy-check <website> [--json]\nExit code: 0 no gaps found, 1 gaps found, 2 could not read the site'); process.exit(args.includes('--help') ? 0 : 2); }
let url; try { url = new URL(/^https?:\/\//i.test(site) ? site : `https://${site}`).href; } catch { console.error('Not a valid website address.'); process.exit(2); }
const r = await checkSite(url);
if (json) console.log(JSON.stringify(r, null, 2));
else if (!r.ok) console.error("Could not read that site. It may be down or blocking automated checks.");
else {
  const TEXT = { trackers: `Trackers: ${r.trackers.join(' and ')} load for every visitor, and no consent banner was found.`, form: 'Forms: a form asks for an email or phone number with no privacy notice or consent box beside it.', policy: 'Policy: no link to a privacy policy was found.' };
  console.log(`${r.url}\n`);
  console.log(r.findings.length ? r.findings.map((f) => `- ${TEXT[f.id]}`).join('\n') : 'No gaps found in what this tool looks at.');
  console.log(`\nThis reads page code only. It can miss things, and it is not legal advice.\nWhat it checks and how to fix gaps: https://swarajt2.github.io/privacy-check.html`);
}
process.exitCode = r.ok ? (r.findings.length ? 1 : 0) : 2;
