# Occurelle

Hosted stylesheet and script for occurelle.com (Webflow). Built by Funnal.

The stylesheet is loaded by an Embed at the top of the page body (so the Webflow Designer shows the real design) and the script from the site head code. Both are pinned to a commit, for example:
https://cdn.jsdelivr.net/gh/FunnalCode/Occurelle@<commit>/occurelle.css

To release a change: commit and push, then update the commit in the stylesheet Embed (header component) and in the site head code. Nothing goes live until both are changed.
