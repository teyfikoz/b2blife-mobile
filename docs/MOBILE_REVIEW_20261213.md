# B2BLife mobile — 13 December 2026

The public Safari site uses Outfit, a #F3F7FB page background, #102033 text and a #14B8A6 Analyze button. The mobile Ocean light palette now shares the background and text and uses darker #0F766E for readable foreground contrast. Dark Ocean uses #2DD4BF. Native controls keep the system typeface.

The mobile client now handles a missing FounderSignal session separately from a valid empty list. The native client does not import the browser session. The website handles account access. Verify that the target account can reach FounderSignal in the browser before a new store submission. During anonymous checks the dashboard redirected to the home page. The guide link now uses /guide instead of /docs (404). Search failures, request ordering, theme switching, zero trust scores and bottom safe areas were addressed. Language changes update the tabs and key menu/search labels. Some detailed copy remains English.

Verification used Node 24, TypeScript, ESLint with the Expo flat config, Expo exports for iOS, Android and web, and a Safari web preview at 390px. The cross-origin preview showed the retry state. Native network flows and physical-device QA remain outstanding. No new binaries were submitted. The prior local src/app migration is included so Expo resolves the same routes as the tested project.
