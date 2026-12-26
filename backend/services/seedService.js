const User = require('../models/User');
const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');

const seedDatabase = async () => {
  const courseCount = await Course.countDocuments();
  if (courseCount > 0) {
    return;
  }

  console.log('Seeding initial Smart LMS data...');

  const admin = await User.create({
    name: 'Shahil Kumar (Admin)',
    email: 'admin@smartlms.dev',
    password: 'Admin@123',
    role: 'admin',
    bio: 'Platform Administrator & Full-Stack MERN Architect',
  });

  const student = await User.create({
    name: 'Aarav Sharma',
    email: 'student@smartlms.dev',
    password: 'Student@123',
    role: 'student',
    bio: 'Computer Science undergraduate focusing on AI, ML, and Full-Stack Development.',
    learningGoal: 'Score 90%+ in Machine Learning and Full-Stack assessments',
  });

  const coursesData = [
    {
      title: 'Machine Learning & Neural Networks Mastery',
      description: 'Learn supervised learning, Random Forests, gradient descent, and deep neural networks with practical Python implementations.',
      category: 'Artificial Intelligence',
      level: 'Intermediate',
      instructor: 'Shahil Kumar',
      durationHours: 14,
      tags: ['Machine Learning', 'Random Forest', 'Python', 'Neural Networks'],
      modules: [
        { title: 'Module 1: Foundations of ML', order: 1 },
        { title: 'Module 2: Ensemble Models & Trees', order: 2 },
      ],
      lessons: [
        {
          moduleTitle: 'Module 1: Foundations of ML',
          title: 'Introduction to Supervised vs Unsupervised Learning',
          summary: 'Understand labeled vs unlabeled datasets, regression, classification, and clustering.',
          content: 'Supervised learning uses labeled input-output pairs to train predictive models such as Linear Regression, Logistic Regression, and Random Forests. Unsupervised learning discovers hidden structure in unlabeled data using clustering (K-Means) or dimensionality reduction (PCA). Always split data into training, validation, and test sets to prevent overfitting.',
          durationMinutes: 25,
          order: 1,
        },
        {
          moduleTitle: 'Module 1: Foundations of ML',
          title: 'Gradient Descent & Loss Functions',
          summary: 'How optimization algorithms minimize prediction error iteratively.',
          content: 'Gradient descent updates model weights in the opposite direction of the gradient of the loss function. Mean Squared Error (MSE) is standard for regression, while Cross-Entropy Loss is used for classification. Learning rate controls step size.',
          durationMinutes: 30,
          order: 2,
        },
        {
          moduleTitle: 'Module 2: Ensemble Models & Trees',
          title: 'Decision Trees & Random Forest Regression',
          summary: 'Bootstrap aggregating (bagging) and feature randomness for robust predictions.',
          content: 'A Random Forest builds an ensemble of decision trees trained on bootstrapped samples and random feature subsets. For regression, it averages predictions across all trees, dramatically reducing variance and overfitting compared to a single decision tree.',
          durationMinutes: 35,
          order: 3,
        },
      ],
    },
    {
      title: 'Full-Stack MERN Architecture & REST APIs',
      description: 'Build production-grade web applications with MongoDB, Express.js, React, Node.js, JWT authentication, and clean MVC patterns.',
      category: 'Web Development',
      level: 'Intermediate',
      instructor: 'Shahil Kumar',
      durationHours: 18,
      tags: ['MERN', 'React', 'Node.js', 'MongoDB', 'JWT'],
      modules: [
        { title: 'Module 1: Backend & MongoDB', order: 1 },
        { title: 'Module 2: React & State Management', order: 2 },
      ],
      lessons: [
        {
          moduleTitle: 'Module 1: Backend & MongoDB',
          title: 'Designing Mongoose Schemas & Indexes',
          summary: 'Model relationships, validation rules, and compound indexes in MongoDB.',
          content: 'Mongoose schemas enforce structure on MongoDB documents. Use references (ObjectId) for normalized relationships like Enrollments linking Students and Courses, and add compound unique indexes to prevent duplicate enrollments.',
          durationMinutes: 22,
          order: 1,
        },
        {
          moduleTitle: 'Module 1: Backend & MongoDB',
          title: 'JWT Authentication & Role-Based Access Control',
          summary: 'Secure stateless authentication with bcrypt password hashing and Express middleware.',
          content: 'Hash passwords with bcryptjs before storing in MongoDB. Issue signed JSON Web Tokens (JWT) on login, verify them in protect middleware, and enforce role-based access control with an authorize(...roles) guard.',
          durationMinutes: 28,
          order: 2,
        },
        {
          moduleTitle: 'Module 2: React & State Management',
          title: 'Building Responsive Dashboards with React & Tailwind',
          summary: 'Component composition, protected routes, and Recharts data visualization.',
          content: 'Structure React apps with reusable UI components, Context API for auth and theme state, Axios interceptors for attaching Bearer tokens, and Recharts for responsive analytics charts.',
          durationMinutes: 30,
          order: 3,
        },
      ],
    },
    {
      title: 'Data Structures & Algorithms in Depth',
      description: 'Master arrays, trees, graphs, dynamic programming, and time-space complexity analysis for technical interviews.',
      category: 'Computer Science',
      level: 'Beginner',
      instructor: 'Shahil Kumar',
      durationHours: 16,
      tags: ['DSA', 'Algorithms', 'Graphs', 'Dynamic Programming'],
      modules: [{ title: 'Module 1: Core Data Structures', order: 1 }],
      lessons: [
        {
          moduleTitle: 'Module 1: Core Data Structures',
          title: 'Big-O Time & Space Complexity',
          summary: 'Analyze asymptotic upper bounds for algorithms.',
          content: 'Big-O notation describes how runtime or memory grows as input size N scales. Binary search runs in O(log N), merge sort in O(N log N), and hash table lookups in O(1) average time.',
          durationMinutes: 20,
          order: 1,
        },
        {
          moduleTitle: 'Module 1: Core Data Structures',
          title: 'Binary Search Trees & Traversals',
          summary: 'In-order, pre-order, post-order, and level-order BFS traversals.',
          content: 'A Binary Search Tree maintains the invariant that left subtree keys are smaller and right subtree keys are larger. In-order traversal of a BST yields elements in sorted order.',
          durationMinutes: 26,
          order: 2,
        },
      ],
    },
    {
      title: 'Python FastAPI & Applied Data Science',
      description: 'Build high-performance async Python APIs with FastAPI, Pydantic validation, Pandas data pipelines, and scikit-learn.',
      category: 'Data Science',
      level: 'Intermediate',
      instructor: 'Shahil Kumar',
      durationHours: 12,
      tags: ['Python', 'FastAPI', 'Pandas', 'Scikit-Learn'],
      modules: [{ title: 'Module 1: FastAPI Microservices', order: 1 }],
      lessons: [
        {
          moduleTitle: 'Module 1: FastAPI Microservices',
          title: 'Pydantic Models & Automatic OpenAPI Docs',
          summary: 'Type-safe request/response schemas in FastAPI.',
          content: 'FastAPI leverages Python type hints and Pydantic to validate incoming JSON payloads automatically and generate interactive Swagger/OpenAPI documentation at /docs.',
          durationMinutes: 24,
          order: 1,
        },
        {
          moduleTitle: 'Module 1: FastAPI Microservices',
          title: 'Integrating Scikit-Learn Models into REST Endpoints',
          summary: 'Serve real-time ML predictions from a Python microservice.',
          content: 'Train or load a scikit-learn model (such as RandomForestRegressor), extract numerical features from incoming student activity payloads, and return predicted scores with confidence metrics.',
          durationMinutes: 30,
          order: 2,
        },
      ],
    },
  ];

  const createdCourses = [];
  const createdLessonsByCourse = {};

  for (const c of coursesData) {
    const { lessons, ...courseFields } = c;
    const course = await Course.create({
      ...courseFields,
      totalLessons: lessons.length,
      enrolledCount: 1,
      createdBy: admin._id,
    });
    createdCourses.push(course);
    createdLessonsByCourse[course._id] = [];

    for (const l of lessons) {
      const lesson = await Lesson.create({
        ...l,
        course: course._id,
      });
      createdLessonsByCourse[course._id].push(lesson);
    }
  }

  // Enroll demo student in first 2 courses
  const c0Lessons = createdLessonsByCourse[createdCourses[0]._id];
  await Enrollment.create({
    student: student._id,
    course: createdCourses[0]._id,
    completedLessons: [c0Lessons[0]._id, c0Lessons[1]._id],
    progressPercent: 67,
    status: 'active',
  });

  const c1Lessons = createdLessonsByCourse[createdCourses[1]._id];
  await Enrollment.create({
    student: student._id,
    course: createdCourses[1]._id,
    completedLessons: [c1Lessons[0]._id],
    progressPercent: 33,
    status: 'active',
  });

  // Create sample quiz & attempts for demo student so analytics & ML prediction have real data
  const sampleQuiz = await Quiz.create({
    title: 'Machine Learning Fundamentals Assessment',
    createdBy: student._id,
    topic: 'Machine Learning',
    difficulty: 'medium',
    questionTypes: ['mcq', 'true_false'],
    timeLimitMinutes: 10,
    aiMode: 'demo_fallback',
    questions: [
      {
        questionText: 'Which algorithm combines multiple decision trees using bootstrap aggregating to reduce variance?',
        type: 'mcq',
        options: ['Random Forest', 'K-Means', 'Linear Regression', 'PCA'],
        correctAnswer: 'Random Forest',
        explanation: 'Random Forest builds an ensemble of decision trees on bootstrapped samples to reduce variance.',
        topic: 'Ensemble Models',
      },
      {
        questionText: 'True or False: Supervised learning requires labeled training data.',
        type: 'true_false',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Supervised learning maps labeled inputs to known target outputs.',
        topic: 'Supervised Learning',
      },
      {
        questionText: 'Which loss function is most commonly used for regression tasks?',
        type: 'mcq',
        options: ['Mean Squared Error', 'Cross-Entropy Loss', 'Hinge Loss', 'Jaccard Index'],
        correctAnswer: 'Mean Squared Error',
        explanation: 'MSE measures average squared difference between predicted and actual continuous values.',
        topic: 'Optimization & Loss',
      },
    ],
  });

  await QuizAttempt.create([
    {
      student: student._id,
      quiz: sampleQuiz._id,
      quizTitle: sampleQuiz.title,
      difficulty: 'medium',
      score: 2,
      totalQuestions: 3,
      percentage: 67,
      timeTakenSeconds: 185,
      weakTopics: ['Optimization & Loss'],
      strongTopics: ['Ensemble Models', 'Supervised Learning'],
      answers: [
        {
          questionId: sampleQuiz.questions[0]._id,
          questionText: sampleQuiz.questions[0].questionText,
          type: 'mcq',
          userAnswer: 'Random Forest',
          correctAnswer: 'Random Forest',
          isCorrect: true,
          explanation: sampleQuiz.questions[0].explanation,
          topic: 'Ensemble Models',
        },
        {
          questionId: sampleQuiz.questions[1]._id,
          questionText: sampleQuiz.questions[1].questionText,
          type: 'true_false',
          userAnswer: 'True',
          correctAnswer: 'True',
          isCorrect: true,
          explanation: sampleQuiz.questions[1].explanation,
          topic: 'Supervised Learning',
        },
        {
          questionId: sampleQuiz.questions[2]._id,
          questionText: sampleQuiz.questions[2].questionText,
          type: 'mcq',
          userAnswer: 'Cross-Entropy Loss',
          correctAnswer: 'Mean Squared Error',
          isCorrect: false,
          explanation: sampleQuiz.questions[2].explanation,
          topic: 'Optimization & Loss',
        },
      ],
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      student: student._id,
      quiz: sampleQuiz._id,
      quizTitle: 'MERN Stack & JWT Security Quiz',
      difficulty: 'medium',
      score: 3,
      totalQuestions: 3,
      percentage: 100,
      timeTakenSeconds: 140,
      weakTopics: [],
      strongTopics: ['JWT Security', 'MongoDB Schemas'],
      answers: [],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  ]);

  console.log('Seed complete! Demo student: student@smartlms.dev / Student@123 | Admin: admin@smartlms.dev / Admin@123');
};

module.exports = { seedDatabase };
