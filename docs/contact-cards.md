# Contact cards

The homepage contact section uses five custom phone cards. On a desktop the card reveals its profile on hover or keyboard focus; clicking opens its destination. On touch screens the row can scroll horizontally and tapping a card reveals the preview within that same phone; tapping the preview body again closes it and tapping another phone closes the previous one. Profile links are independent actions. Email retains the desktop dialog and has inline compose, Gmail and clipboard actions on touch screens. Email uses the existing university address, not a server-side sending form.

## Public data

The deployment workflow runs on main pushes and every six hours (UTC; GitHub may delay scheduled runs). It reads the official GitHub users API and ORCID anonymous public-record API, with a timeout and a saved last successful per-service snapshot. The generated JSON is included in the static build; it does not contain tokens. It is fetched once a visitor first requests a preview. The timestamp on each card is the actual successful fetch date, not a claim of real-time data. If no successful data is available, the card uses the site's existing portfolio details. The GitHub avatar is only shown if the official endpoint returns a valid GitHub avatar URL.

LinkedIn and ResearchGate use portfolio details, not scraped profiles or fabricated statistics. LinkedIn requires authorized API access, and ResearchGate has no established supported public profile API for this implementation. ORCID does not expose an account avatar through the public-record endpoint.

## Review and revert

The pull-request preview workflow builds and tests the site and uploads a static artifact without deploying it. Download the artifact and run a local HTTP server from that directory (e.g. `python -m http.server 8000`), then open `http://localhost:8000/#contact`. The production workflow gates deployment to the main branch. To undo the feature after merging, revert its merge commit or replace the ContactPhones component in the homepage with the old contact links from the base commit. Remove the scheduled sync additions if the cards are no longer used. No other homepage components or research projects have been changed.
