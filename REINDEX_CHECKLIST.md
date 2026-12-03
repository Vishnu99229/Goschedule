# Reindex checklist (post-merge)

### Prerequisites
- [ ] PR merged and Vercel deploy green

### Verify server responses (run after deploy)
- [ ] `curl -I https://www.goschedule.ai/work` → 410
- [ ] `curl -I https://www.goschedule.ai/blog` → 410
- [ ] `curl -I https://www.goschedule.ai/docs` → 410
- [ ] `curl -I https://www.goschedule.ai/about` → 410
- [ ] `curl -I https://www.goschedule.ai/engagements` → 410
- [ ] `curl -I https://www.goschedule.ai/privacy-policy` → 301 to /privacy
- [ ] `curl -I https://www.goschedule.ai/terms-and-conditions` → 301 to /terms
- [ ] `curl -s https://www.goschedule.ai/llms.txt | head -1` → "# Aadi by GoSchedule"
- [ ] `curl -s https://www.goschedule.ai/sitemap.xml | grep -c "<loc>"` → 3

### Google Search Console
- [ ] Removals → New Request → submit each old URL (also use prefix removal for /blog/*, /docs/*, /work/*)
- [ ] Sitemaps → remove old sitemap entry → submit https://www.goschedule.ai/sitemap.xml
- [ ] URL Inspection → Request Indexing for /, /privacy, /terms

### Bing Webmaster Tools
- [ ] Import property from GSC (saves re-verification)
- [ ] Sitemaps → submit https://www.goschedule.ai/sitemap.xml
- [ ] URL Submission → submit /, /privacy, /terms via IndexNow

### Monitor
- [ ] Re-check GSC Page Indexing report in 2 weeks
- [ ] Re-check `site:goschedule.ai` in Google in 2-4 weeks
