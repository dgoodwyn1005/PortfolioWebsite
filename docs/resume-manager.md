# Résumé manager

Admin → Publish → Résumé Manager. Upload a PDF of at most 3 MiB, give it a version label, and save privately. Review the downloaded PDF before choosing Publish. Restoring an older edition republishes it without overwriting any file. Unpublish clears the active link but retains all documents.

The permanent public URL is https://www.deshawngoodwyn.com/resume.pdf. The public route reads only the selected active version; query parameters do not select archives. The existing homepage and career links use the site setting updated atomically by the publication function. The public route does not cache PDF bytes. Archived downloads and mutations require an administrator session. Both version metadata and files remain private in Supabase. No permanent deletion action is exposed.

Migration: scripts/026_resume_versions.sql creates private storage, restricted metadata, and a service-role-only publication function. Apply before deploying. The server must have its existing Supabase service-role/secret environment variable. A file uploaded before an ambiguous database failure may remain privately orphaned; reconcile privately instead of blindly deleting it. Review storage usage periodically. Upload checks size, type, extension and PDF signature; this is not a malware scanner. Only upload trusted documents.

Existing external résumé URLs remain unchanged until managed publication; external files and copies already downloaded by others cannot be recalled. No résumé has been uploaded as part of the release. Tests use isolated fixtures and rolled-back database publication records, not real résumé files.
