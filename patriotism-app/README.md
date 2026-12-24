# Patriotism School Hub

Use Node.js 24 and run `npm ci` from this folder. Restore your existing .env.local or copy .env.example to .env.local and supply the credentials privately. Use a publishable key for the browser. SUPABASE_SERVICE_ROLE_KEY and GEMINI_API_KEY belong only on the server. Restart after changing environment variables.

Run `npm run dev` locally. Run `npm run lint`, `node tests/uganda.test.mjs` and `npm run build` to check the project. Use `npm start` for a built server. The app needs a Next.js server for moderation. Preserve the same variables in your deployment.

## Explore Uganda

All approved users can publish changes immediately. Choose Edit section to change the introduction, heading, text, ordering and individual entries. Refresh retrieves other people's edits. If someone has changed the same entry, copy your changes before closing the editor, refresh and reapply them. Favourites are personal to the account and browser.

- Under Trainers, check the names, titles and roles from the supplied reference before publication. Add portraits only after obtaining authorization.
- Under Album, add a photo or video with a title and caption. Include credit and obtain required permissions for anyone shown, especially pupils. Upload JPEG, PNG, WebP, MP4 or WebM files up to 40 MB each. Browser playback depends on the codec. Use HTTPS or localhost. Uploaded files have private storage and temporary signed links. Removing an entry hides it for everyone. Only an uploader or administrator can delete the underlying file, so administrators should review unused storage.
- Calendar uses Uganda time for Today. Select a date to see events and use Edit section to add one. Fixed dates repeat each year. Check lunar holidays and new annual announcements before publishing a schedule. Enter movable holidays separately each year.
- Source photos in public/uganda are web-sized Wikimedia Commons files. Source, photographer and license links are in lib/uganda-credits.json and displayed with the pictures. Images may be cropped to fit the cards. Keep the original attributions and licenses when redistributing.
- The bundled defaults in lib/uganda-content.ts are merged with shared overrides in public.explore_uganda. Keep the default entry IDs stable when updating the source.

The Supabase changes are already installed in patriotism-school-hub. Do not rerun them. The database-review folder contains migration records, not a complete database export.
