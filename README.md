# News Publication Gap

An offline diagnostic for publication workflows: distinguish items that were published, await processing, have unreadable source text, or duplicate an existing observation. Motivated by AI Code News, an Azerbaijani AI-news project. This prototype is not an export of the production site and is not wired into the live pipeline.

## Run locally

Requires Node.js 20 or later. No packages, credentials, internet or API calls are required.

    node report.mjs example.json
    node --test report.test.mjs

Input is a JSON array of one snapshot's observations. Each entry has a unique string id, an absolute HTTP(S) source_url, and a stage: published, awaiting_processing, text_unavailable, or duplicate. source_published_at and duplicate_of are optional; use duplicate_of for duplicate records. A missing publication date stays unknown. Duplicates are declared by the caller rather than inferred; unresolved links are surfaced separately. A queued item is not automatically late. The output simplifies source URLs by removing fragments and UTM parameters; a stable input ID is still the observation identity.

The included data are fictional. Do not supply or publish raw article text, secrets, production logs or private source feeds. URLs are echoed in the local report; use public, non-sensitive URLs and strip signed or secret-bearing query parameters before input.
