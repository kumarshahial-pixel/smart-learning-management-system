# AI-Powered Smart Learning Management System (SmartLearn AI)

A complete, production-quality **AI-Powered Smart Learning Management System** built from scratch using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js) and a dedicated **Python FastAPI AI/ML Microservice** (`scikit-learn`, `pypdf`, Gemini/OpenAI integration).

Students can upload PDF study materials, interact with a document-aware AI Tutor, automatically generate timed quizzes (MCQ, True/False, Short-Answer), receive personalized learning recommendations, and view real Machine Learning academic performance predictions.

---

## Key Features

- **Authentication & Role-Based Access Control (RBAC)**:
  - Student registration, secure login, `bcryptjs` password hashing, JWT authentication, forgot/reset password flow, and protected Student & Admin routes.
- **Student Dashboard**:
  - Real-time KPIs (enrolled courses, completed lessons, quiz average score, learning progress), recent activity feed, recommended courses, upcoming assessments, and score trend charts.
- **Context-Aware AI Chatbot**:
  - Persistent conversation history stored in MongoDB, loading states, error handling, and optional grounding against uploaded PDF study materials.
- **AI PDF Quiz Generator & Timed Assessments**:
  - Upload PDFs, extract text via Python `pypdf`, configure difficulty (`easy`, `medium`, `hard`), question count, and question types (`MCQ`, `True/False`, `Short Answer`), take timed quizzes, and review detailed explanations.
- **Personalized Learning Recommendations**:
  - Analyzes quiz attempts to flag weak topics, recommends relevant courses, suggests targeted study actions, and tracks score improvement over time.
- **ML Student Performance Prediction**:
  - Powered by `scikit-learn` `RandomForestRegressor` in Python FastAPI using real quiz scores, course completion rates, quiz count, and score trends—including transparent confidence & data-sufficiency notes.
- **Course Management & Admin Control Center**:
  - Browse/search/filter courses, enroll, track lesson completion, and full Admin CRUD for courses, lessons, student status management, and uploaded PDF moderation.
- **Modern SaaS UI/UX**:
  - Responsive Tailwind CSS design, Dark/Light mode toggle, loading skeletons, toast notifications, empty states, and Recharts analytics.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Recharts, Lucide React |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Express Validator, Helmet |
| **AI / ML Service** | Python, FastAPI, Uvicorn, `pypdf`, `scikit-learn` (`RandomForestRegressor`), NumPy, `httpx`, Gemini / OpenAI REST API |
| **QA & Automation** | Playwright (End-to-End Testing & Automated 1440×900 Screenshot Verification) |

---

## System Architecture

```text
┌────────────────────────┐       REST + JWT        ┌──────────────────────────┐
│   React + Vite UI      │ ◄─────────────────────► │   Node.js + Express API  │
│  (Tailwind + Recharts) │                         │  (MVC + Mongoose Models) │
└────────────────────────┘                         └────────────┬─────────────┘
                                                                │
                                        ┌───────────────────────┴───────────────────────┐
                                        ▼                                               ▼
                          ┌──────────────────────────┐                   ┌──────────────────────────┐
                          │   MongoDB Database       │                   │  Python FastAPI AI/ML    │
                          │  (10 Mongoose Models)    │                   │  - pypdf Text Extraction │
                          └──────────────────────────┘                   │  - Quiz & Chat LLM /     │
                                                                         │    Demo Fallback         │
                                                                         │  - RandomForestRegressor │
                                                                         └──────────────────────────┘
```

---

## Project Folder Structure

```text
smart-learning-management-system/
├── backend/
│   ├── config/          # DB connection & environment config
│   ├── controllers/     # Route business logic (auth, courses, pdfs, quizzes, chat, analytics, admin)
│   ├── middleware/      # JWT auth, RBAC, Multer PDF upload, validation, error handler
│   ├── models/          # 10 Mongoose schemas (User, Course, Lesson, Enrollment, PDFDocument, Quiz, QuizAttempt, ChatHistory, LearningRecommendation, PerformancePrediction)
│   ├── routes/          # Express REST API routes
│   ├── services/        # FastAPI client & initial database seeder
│   ├── utils/           # ApiError, asyncHandler, JWT helper
│   ├── .env.example
│   └── server.js
├── ai-service/
│   ├── app/
│   │   ├── services/    # pdf_extractor.py, llm_client.py, quiz_generator.py, chatbot.py, recommender.py, predictor.py
│   │   ├── config.py
│   │   ├── schemas.py
│   │   └── main.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios client with JWT interceptor
│   │   ├── components/  # Navbar, Footer, ProtectedRoute, SkeletonCard
│   │   ├── context/     # AuthContext, ThemeContext, ToastContext
│   │   └── pages/       # All 20 application pages
│   └── .env.example
├── e2e/                 # Playwright end-to-end test & screenshot capture scripts
└── docs/screenshots/    # 12 verified 1440×900 application screenshots
```

---

## Installation & Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- Python (3.10+)
- MongoDB (running locally on `mongodb://127.0.0.1:27017` or Atlas URI)

### 1. Environment Variables
Copy each `.env.example` to `.env` and configure as needed:
- `backend/.env`: `PORT`, `MONGO_URI`, `JWT_SECRET`, `AI_SERVICE_URL`, `CLIENT_URL`
- `ai-service/.env`: `PORT`, `LLM_PROVIDER` (`gemini` or `openai`), `GEMINI_API_KEY` or `OPENAI_API_KEY` *(if omitted, the AI service runs in an explicit Demo Fallback mode so all features remain testable)*
- `frontend/.env`: `VITE_API_URL`

### 2. Python AI/ML Service Setup
```bash
cd ai-service
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### 3. Backend Setup
```bash
cd backend
npm install
npm run dev
```
> On first startup, the backend automatically seeds sample courses, lessons, and demo accounts:
> - **Student:** `student@smartlms.dev` / `Student@123`
> - **Admin:** `admin@smartlms.dev` / `Admin@123`

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## Main API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new student account |
| `POST` | `/api/auth/login` | Authenticate user & return JWT |
| `POST` | `/api/auth/forgot-password` | Generate password reset code |
| `GET` | `/api/courses` | List & filter published courses |
| `POST` | `/api/courses/:id/enroll` | Enroll authenticated student in course |
| `POST` | `/api/pdfs/upload` | Upload PDF & extract text via FastAPI |
| `POST` | `/api/quizzes/generate` | Generate AI quiz from PDF or topic |
| `POST` | `/api/quizzes/:id/submit` | Submit quiz answers & compute score |
| `POST` | `/api/chat/message` | Send message to context-aware AI Tutor |
| `GET` | `/api/recommendations` | Get personalized weak-topic & course recommendations |
| `GET` | `/api/analytics/performance` | Get analytics + Scikit-Learn Random Forest prediction |
| `GET` | `/api/admin/stats` | Admin platform analytics & student metrics |

---

## Application Screenshots

### 1. Homepage
![Homepage](docs/screenshots/homepage.png)

### 2. Login Page
![Login Page](docs/screenshots/login.png)

### 3. Registration Page
![Registration Page](docs/screenshots/register.png)

### 4. Student Dashboard
![Student Dashboard](docs/screenshots/dashboard.png)

### 5. AI Chatbot
![AI Chatbot](docs/screenshots/ai-chatbot.png)

### 6. PDF Upload & Text Extraction
![PDF Upload](docs/screenshots/pdf-upload.png)

### 7. AI Quiz Generator
![AI Quiz Generator](docs/screenshots/quiz-generator.png)

### 8. Timed Quiz Attempt
![Quiz Attempt](docs/screenshots/quiz-attempt.png)

### 9. Quiz Results & Explanations
![Quiz Results](docs/screenshots/quiz-results.png)

### 10. Course Listing
![Course Listing](docs/screenshots/courses.png)

### 11. Performance Analytics & ML Prediction
![Performance Analytics](docs/screenshots/analytics.png)

### 12. Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

---

## Future Improvements

- Real-time collaborative study rooms with WebSockets.
- Spaced repetition flashcard deck generation from PDF highlights.
- Automated email/SMTP delivery for password resets and weekly progress digests.

---

## Developer Information

**Shahil Kumar** — Full-Stack MERN Stack Developer  
- GitHub: [https://github.com/kumarshahial-pixel](https://github.com/kumarshahial-pixel)  
- Email: [kumarshahial@gmail.com](mailto:kumarshahial@gmail.com)  
- Mobile: [7482933897](tel:7482933897)
