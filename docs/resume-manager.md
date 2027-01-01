# Résumé manager

Open **Admin → Publish → Résumé manager** and select Technology, Music or Athletics. Upload a trusted PDF up to 3 MiB, label it, save privately and select Preview to check it in a new tab. Publish only after review. Each discipline has its own history, timestamps and public edition. Restore republishes an older version. Unpublish removes just that discipline from public access. Switching tabs resets unsaved form inputs.

| Discipline | Public PDF | Contextual link |
| --- | --- | --- |
| Technology | /resume.pdf | Build |
| Music | /music-resume.pdf | Music |
| Athletics | /athletics-resume.pdf | Life |

Home shows a chooser when multiple editions are live. Career lists published editions with Technology first. Managed URLs support ?download=1 and ignore archive IDs. External technology links remain unchanged until managed publication. Vercel Analytics event resume_intent records discipline and view/download clicks only, not successful transfers. No filenames or visitor data are passed in the event.

## Release order

1. Test scripts/029_resume_disciplines.sql on an isolated database with migration 026 and one active synthetic PDF metadata record. Run tests/resume-publication.sql against that database only. It rolls back changes.
2. After owner approval, apply 029 once before deploying the application. Existing records default to technology. The old publication function remains technology-only. No files move. Do not publish any additional discipline until the new app is live. Older builds expect one active row overall.
3. Verify the published /resume.pdf and the two unpublished routes (404), then publish the other PDFs individually when ready. Before rolling the application back, unpublish Music and Athletics using the new manager. Existing downloaded copies and external URLs cannot be revoked.

Storage and metadata remain private. The server needs its existing Supabase service role or secret key. A failed upload may leave an orphaned private object after an ambiguous database error. Reconcile privately before deleting anything. Header and size checks do not scan for malware.
