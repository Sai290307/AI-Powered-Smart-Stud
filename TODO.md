# Task: Fix Document Viewing Error

## Steps

- [x] 1. Analyze the codebase (file reading complete)
- [x] 2. Plan approved by user
- [x] 3. **backend/models/Document.js** — Added `fileData` (Buffer) and `fileMimeType` fields
- [x] 4. **backend/controllers/uploadController.js** — Read file buffer before processing, save to Document after AI processing
- [x] 5. **backend/controllers/contentController.js** — Added `getDocumentFile` endpoint to serve file from DB
- [x] 6. **backend/routes/contentRoutes.js** — Added route `GET /api/content/documents/:id/file`
- [x] 7. **frontend/app/documents/[id]/page.tsx** — Updated iframe `src` to use new API endpoint with token
- [x] 8. **backend/middleware/auth.js** — Added support for `?token=` query parameter for iframe compatibility
- [ ] 9. Restart backend server and test
