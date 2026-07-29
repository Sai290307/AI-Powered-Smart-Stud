# AgentTube 🧠🚀

**An AI-powered learning platform** that transforms your study materials into interactive flashcards, quizzes, and summaries using Groq AI (Llama 3). Upload PDF/DOCX/TXT files or paste video links and get instant AI-generated study content.

![AgentTube Dashboard](https://via.placeholder.com/800x450?text=AgentTube+Dashboard)

## ✨ Features

### 📚 Document Management

- **Upload Documents**: Supports PDF, DOCX, and TXT files (up to 10MB)
- **AI-Powered Processing**: Automatically extracts text and generates study content
- **File Storage**: Documents are securely stored in MongoDB database
- **Inline PDF Viewer**: View uploaded documents directly in the browser

### 🧠 AI-Generated Content

- **Smart Summaries**: Get concise AI summaries of your study materials
- **Flashcards**: Auto-generated concept-definition flashcards for efficient review
- **Quizzes**: Multiple-choice questions with instant scoring and feedback
- **AI Chat**: Ask questions about your documents using the built-in AI assistant

### 🎮 Gamification

- **XP & Leveling System**: Earn XP by uploading documents, completing quizzes, and reviewing flashcards
- **Achievements**: Unlock achievements as you hit study milestones
- **Progress Tracking**: Visual progress bars and streak tracking
- **Leaderboard**: Compete with peers (coming soon)

### 🎯 Study Tools

- **Interactive Flashcards**: Click to reveal answers with smooth animations
- **Quiz Mode**: Answer questions and get instant feedback with correct/incorrect highlighting
- **Quiz Attempts**: Track your scores over time
- **Search & Filter**: Quickly find documents in your library

### 🎨 UI/UX

- **Modern Glassmorphism Design**: Beautiful gradient cards, blur effects, and smooth animations
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Dark Mode Ready**: Built with Tailwind CSS and next-themes
- **Loading Skeletons**: Elegant loading states for better UX
- **Toast Notifications**: Real-time XP gain and achievement alerts

## 🏗️ Tech Stack

### Frontend

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Animation**: Framer Motion
- **UI Components**: Radix UI primitives
- **Charts**: Recharts
- **3D Graphics**: Three.js / React Three Fiber
- **Markdown**: React Markdown with remark-gfm

### Backend

- **Runtime**: Node.js + Express.js
- **Language**: JavaScript
- **Database**: MongoDB with Mongoose ODM
- **AI**: Groq AI (Llama 3.3 70B) via LangChain
- **File Parsing**: pdf-parse, mammoth (DOCX), tesseract.js (OCR)
- **Auth**: JWT (JSON Web Tokens) with bcryptjs

### DevOps

- **Containerization**: Docker & Docker Compose
- **Database**: MongoDB 7

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ (for local development)
- **npm** 9+ or **yarn** or **pnpm**
- **MongoDB** 7+ (local or Docker)
- **Docker** & **Docker Compose** (for containerized setup)
- **Groq API Key** ([Get one free](https://console.groq.com/))

## 🚀 Getting Started

### Method 1: Docker (Recommended)

#### 1. Clone the repository

```bash
git clone https://github.com/yourusername/agenttube.git
cd agenttube
```

#### 2. Set up environment variables

Create `backend/.env`:

```bash
# backend/.env
JWT_SECRET=your_jwt_secret_key_change_this
GROQ_API_KEY=gsk_your_groq_api_key_here
MONGODB_URI=mongodb://mongo:27017/agenttube
PORT=5000
```

#### 3. Build and run with Docker Compose

```bash
docker-compose up --build
```

This will start three services:

- **MongoDB** on port `27017`
- **Backend API** on port `5000`
- **Frontend** on port `3000`

#### 4. Open the app

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

---

### Method 2: Local Development

#### 1. Clone the repository

```bash
git clone https://github.com/yourusername/agenttube.git
cd agenttube
```

#### 2. Set up environment variables

```bash
# backend/.env
JWT_SECRET=your_jwt_secret_key_change_this
GROQ_API_KEY=gsk_your_groq_api_key_here
MONGODB_URI=mongodb://localhost:27017/agenttube
PORT=5000
```

#### 3. Start MongoDB

**Option A**: Using Docker (recommended for local dev):

```bash
docker run -d -p 27017:27017 --name agenttube-mongo mongo:7
```

**Option B**: Using a local MongoDB installation:

```bash
# On macOS (Homebrew)
brew services start mongodb-community

# On Ubuntu/Debian
sudo systemctl start mongod

# On Windows (run MongoDB as a service)
net start MongoDB
```

#### 4. Install and start the backend

```bash
cd backend
npm install
npm run dev
```

The backend API will run on [http://localhost:5000](http://localhost:5000).

#### 5. Install and start the frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on [http://localhost:3000](http://localhost:3000).

#### 6. Open the app

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## 🧪 Usage Guide

### 1. Create an Account

- Navigate to `/signup` and create a new account
- Log in with your credentials at `/login`

### 2. Upload a Document

- Go to the Dashboard (`/dashboard`)
- Upload a PDF, DOCX, or TXT file using the upload zone
- You can also paste a YouTube link or type a topic

### 3. Explore AI-Generated Content

- After upload, you'll be redirected to the document view
- **Summary Tab**: View the AI-generated summary
- **Flashcards Tab**: Review auto-generated flashcards (click to reveal)
- **Quiz Tab**: Take the generated quiz and get scored

### 4. Track Your Progress

- View your XP, level, and achievements from the Dashboard
- Review your document library at `/documents`
- Check your profile at `/profile`

## 📁 Project Structure

```
agenttube/
├── backend/                    # Express.js API server
│   ├── config/                 # Database & app configuration
│   │   ├── db.js              # MongoDB connection
│   │   └── gamification.js    # XP/level/achievement config
│   ├── controllers/            # Route handlers
│   │   ├── aiController.js    # AI generation endpoints
│   │   ├── authController.js  # Auth (login/register)
│   │   ├── contentController.js # Document CRUD + file serving
│   │   ├── gamificationController.js # XP/achievements
│   │   ├── quizController.js  # Quiz attempt management
│   │   └── uploadController.js # File upload + DB storage
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication
│   │   └── errorMiddleware.js # Error handling
│   ├── models/
│   │   ├── ConceptCard.js     # Concept card schema
│   │   ├── Document.js        # Document schema (with fileData Buffer)
│   │   ├── Flashcard.js       # Flashcard schema
│   │   ├── Quiz.js            # Quiz question schema
│   │   ├── QuizAttempt.js     # Quiz attempt tracking
│   │   └── User.js            # User schema with gamification
│   ├── routes/                 # API route definitions
│   ├── services/
│   │   ├── aiGeneratorService.js # AI content generation
│   │   ├── aiService.js        # Document processing pipeline
│   │   ├── parserService.js    # File parsing (PDF/DOCX/TXT/OCR)
│   │   ├── textCleanerService.js
│   │   └── textProcessingUtils.js
│   ├── utils/
│   │   ├── errorResponse.js   # Error response utility
│   │   └── prompts.js         # AI prompt templates
│   ├── uploads/               # Temporary upload directory
│   ├── server.js              # Express app entry point
│   ├── Dockerfile
│   └── package.json
│
├── frontend/                   # Next.js 16 frontend
│   ├── app/                   # App Router pages
│   │   ├── chat/             # AI chat interface
│   │   ├── dashboard/        # Main dashboard
│   │   ├── documents/        # Document library & detail view
│   │   ├── gamehub/          # Gamification hub
│   │   ├── login/            # Login page
│   │   ├── profile/          # User profile
│   │   ├── progress/         # Study progress
│   │   ├── settings/         # User settings
│   │   └── signup/           # Registration
│   ├── components/           # React components
│   │   ├── layout/          # Dashboard layout, sidebar, header
│   │   ├── study/           # Upload zone, study tools
│   │   └── ui/              # Reusable UI primitives
│   ├── hooks/               # Custom React hooks
│   │   ├── useAuth.tsx      # Authentication hook
│   │   └── use-mobile.tsx   # Responsive detection
│   ├── lib/                 # Utilities & API helpers
│   ├── public/              # Static assets (3D models, icons)
│   ├── next.config.ts
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml         # Multi-service Docker setup
├── README.md                  # This file
└── TODO.md                    # Development roadmap
```

## 🔌 API Endpoints

### Authentication

| Method | Endpoint             | Description              |
| ------ | -------------------- | ------------------------ |
| POST   | `/api/auth/register` | Register a new user      |
| POST   | `/api/auth/login`    | Login and get JWT token  |
| GET    | `/api/auth/me`       | Get current user profile |

### Documents

| Method | Endpoint                          | Description                                   |
| ------ | --------------------------------- | --------------------------------------------- |
| POST   | `/api/upload`                     | Upload a document (multipart/form-data)       |
| GET    | `/api/content/documents`          | List user's documents                         |
| GET    | `/api/content/documents/:id`      | Get document details + quiz attempt           |
| GET    | `/api/content/documents/:id/file` | View/Download document file (with auth token) |

### AI Content

| Method | Endpoint                            | Description                      |
| ------ | ----------------------------------- | -------------------------------- |
| POST   | `/api/content/generate-content/:id` | Generate summary/quiz/flashcards |
| POST   | `/api/content/regenerate/:id`       | Regenerate specific content type |
| POST   | `/api/ai/chat`                      | Chat with AI about a document    |

### Gamification

| Method | Endpoint                          | Description                      |
| ------ | --------------------------------- | -------------------------------- |
| GET    | `/api/gamification/stats`         | Get user XP, level, achievements |
| POST   | `/api/gamification/record-action` | Record a gamification action     |

### Quiz

| Method | Endpoint                                  | Description             |
| ------ | ----------------------------------------- | ----------------------- |
| POST   | `/api/content/documents/:id/quiz-attempt` | Submit quiz attempt     |
| GET    | `/api/content/documents/:id/quiz-attempt` | Get latest quiz attempt |

## 🐳 Docker Commands

### Build and Start All Services

```bash
docker-compose up --build
```

### Start in Detached Mode (Background)

```bash
docker-compose up -d
```

### View Logs

```bash
docker-compose logs -f
```

### Stop All Services

```bash
docker-compose down
```

### Stop and Remove Volumes (Reset Data)

```bash
docker-compose down -v
```

### Rebuild a Specific Service

```bash
docker-compose build backend
docker-compose build frontend
```

## 🛠️ Troubleshooting

### "Route /uploads/xxx.pdf not found"

This was a known issue with the previous file system storage approach. **The latest version stores files in MongoDB**, fixing this permanently. If you encounter this:

1. Pull the latest code
2. Re-upload your document
3. The document file is now stored in the database

### MongoDB Connection Error

- Ensure MongoDB is running: `docker ps` (or check local MongoDB service)
- Verify the connection string in `backend/.env`

### AI Generation Fails

- Ensure your `GROQ_API_KEY` is valid in `backend/.env`
- Check Groq API status at [status.groq.com](https://status.groq.com)
- The system falls back gracefully — documents without AI content will still show with a "No content" message

### Docker Port Conflicts

If ports 3000, 5000, or 27017 are in use:

- Edit `docker-compose.yml` to change the host ports
- Example: `"3001:3000"` for frontend on port 3001

### File Upload Size Limit

The default limit is 10MB. To increase:

- In `backend/controllers/uploadController.js`, change `limits: { fileSize: 10 * 1024 * 1024 }`
- In `backend/server.js`, change `express.json({ limit: "10mb" })`
- Rebuild the Docker container

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Groq AI** for the powerful Llama 3 inference API
- **LangChain** for the AI integration framework
- **Next.js** and **Vercel** for the amazing React framework
- **Tailwind CSS** for the utility-first CSS framework
- **Radix UI** for accessible UI primitives
- **Framer Motion** for smooth animations

---

<p align="center">
  Made with ❤️ for lifelong learners
</p>
