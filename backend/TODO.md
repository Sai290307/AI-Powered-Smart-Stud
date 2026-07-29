# Backend Complete ✅

All files created per spec.

## Run Backend

1. cd backend
2. cp .env.example .env
3. Edit .env: set MONGO_URI (local or Atlas), GROQ_API_KEY
4. npm install
5. npm run dev

Backend on http://localhost:5000

Test:
curl -F "file=@test.pdf" http://localhost:5000/api/upload

Frontend integration: update to POST /api/upload with FormData file.

## Cleanup legacy
rm backend/tsconfig.json (optional)

**Ready!**
