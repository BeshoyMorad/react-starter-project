---
paths:
  - "**/*.tsx"
  - "src/hooks/**"
  - "src/components/form/**"
  - "**/schemas/**/*.ts"
---

# Uploads in this app

The pipeline is in `kit/uploads.md`. In this app:

- `UploadContext` is declared in `src/types/upload.d.ts` (`serviceType`). Forms call `uploadFormMedia(values, { serviceType: 'PHOTO' }, form.setValue)`.
- The uploader is `src/lib/api/upload.ts` (presigned URL, then PUT), registered with `configureUpload` in `main.tsx`. Another storage means another uploader there, not a mapping layer beside it.
- `extractMediaPayload` keeps the `mediaIdsToAdd` / `mediaUrlsToRemove` names; map them to the API's names in the service.
