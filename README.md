# Creationix on Revision

This branch is an independent publishing tree. Only `site/` is served. Do not bring the legacy repository history, exports, private records or local databases into the publishing branch.

The original posts were recovered from the Markdown port at `62464e5`. The photo paths, local display dates and feed GUIDs follow the original Ghost archive. The photographs are the smaller versions where available. The two AMP paths forward readers to the standard articles. The feed uses summaries. New introductory writing is a draft for Tim’s review.

Edit the Markdown in place. Revision supplies the layout, social cards and a live preview. No build, account system or project database is needed. For another essay, add a folder with an index.md, then update the writing index and RSS XML. Keep the feed GUID stable. Link to studio articles at their original URLs.

Run `python3 check.py` to check links, dates and feed IDs. Set `SITE` to the origin of a running preview for HTTP checks. The legacy `/rss/` URL requires a Revision runtime with XML directory indexes. The explicit `/rss/index.xml` link works on earlier versions.

## Before changing the domain

- Review new copy, historical family photos, legacy external links and the public Nostr identity file. Verify cross-origin behavior of that file if still used.
- Check the old feed address and both post URLs on the deployed runtime. Remove the preview crawl restriction in robots.txt only when ready.
- Keep application subdomains and mail records intact. No domain configuration is part of this branch.
