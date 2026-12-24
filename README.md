# st2-privacy-check

Reads a website's code and reports three things:

- **Trackers:** Google Analytics or Tag Manager, Meta Pixel, Microsoft Clarity or Hotjar loading with no sign of a consent banner.
- **Forms:** a form that asks for an email or phone number with no privacy notice or consent box beside it.
- **Policy:** no link to a privacy policy.

```
npx st2-privacy-check example.in
npx st2-privacy-check example.in --json
```

It exits with 0 if it finds no gaps, 1 if it finds any, and 2 if it can't read the site, so you can use it in CI. It needs Node 18 or later and has no dependencies.

Prefer a web page? Use the [online checker](https://swarajt2.github.io/privacy-check.html).

## Use it in code

```js
import { checkSite, inspect } from 'st2-privacy-check';

const result = await checkSite('https://example.in');
// { ok, url, formPage, trackers, cmp, policy, findings }

const page = inspect('<html>…</html>'); // checks HTML you already have, with no network requests
```

## Limits

It reads the home page and, if there is no form there, one contact page. It doesn't run a browser, so it can miss other trackers and forms added by scripts. It can't tell whether a consent banner works. If it's unsure, it says nothing rather than report a gap.

A gap doesn't mean a site is breaking the law, and a clean result doesn't mean it is compliant. This is not legal advice.

## Background

India's Digital Personal Data Protection Rules, 2025 bring in notice and consent requirements in May 2027. The tool was written with those in mind, but the checks are useful anywhere.

ST2 Studio, which makes this tool, also sells a [privacy widget](https://swarajt2.github.io/privacy-widget.html) that holds trackers until visitors agree and adds a notice to forms. You don't need it to fix what this tool finds.

MIT licence.
