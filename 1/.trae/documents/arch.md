## 1. 架构设计

```mermaid
graph TD
    subgraph 前端
        A[React + TypeScript + Vite]
        A1[页面组件 Pages]
        A2[通用组件 Components]
        A3[状态管理 Zustand]
        A4[路由 React Router]
    end
    subgraph 后端
        B[Express.js API Server]
        B1[认证中间件 Auth]
        B2[路由控制器 Controllers]
        B3[业务逻辑 Services]
        B4[数据访问 Repository]
    end
    subgraph 数据层
        C[SQLite 数据库]
    end
    A -->|HTTP REST API| B
    B1 --> B2
    B2 --> B3
    B3 --> B4
    B4 --> C
```

## 2. 技术选型

| 类别 | 技术 | 说明 |
|------|------|------|
| 前端框架 | React 18 + TypeScript | 组件化开发，类型安全 |
| 构建工具 | Vite 5 | 极速开发体验 |
| 样式方案 | Tailwind CSS 3 | 原子化CSS，快速构建UI |
| 状态管理 | Zustand | 轻量级React状态管理 |
| 路由 | React Router 6 | SPA路由管理 |
| 图标库 | lucide-react | 统一线性图标 |
| 后端框架 | Express.js 4 + TypeScript | RESTful API服务 |
| 数据库 | SQLite (better-sqlite3) | 轻量本地数据库，零配置 |
| 认证 | JWT (jsonwebtoken) | 无状态令牌认证 |
| 密码加密 | bcryptjs | 密码哈希 |

## 3. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| / | 首页 | 语言选择、学习概览、推荐课程 |
| /login | 登录页 | 用户登录 |
| /register | 注册页 | 用户注册 |
| /courses | 课程中心 | 分级课程列表 |
| /courses/:id | 课程详情 | 课程单元列表 |
| /learn/:courseId/:unitId | 互动学习页 | 单词/语法/口语/听力练习 |
| /dashboard | 学习仪表盘 | 学习统计与进度追踪 |
| /community | 社区页 | 话题讨论与每日打卡 |
| /achievements | 成就中心 | 徽章墙与排行榜 |

## 4. API 定义

### 4.1 认证模块

```typescript
// POST /api/auth/register
interface RegisterRequest {
  email: string;
  password: string;
  nickname: string;
  targetLanguage: 'english' | 'japanese' | 'korean';
}
interface AuthResponse {
  token: string;
  user: UserProfile;
}

// POST /api/auth/login
interface LoginRequest {
  email: string;
  password: string;
}
```

### 4.2 课程模块

```typescript
// GET /api/courses?language=english&level=beginner
interface CourseListResponse {
  courses: Course[];
}
interface Course {
  id: number;
  title: string;
  description: string;
  language: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  unitCount: number;
  progress: number; // 用户进度百分比
}

// GET /api/courses/:id
interface CourseDetailResponse {
  course: Course;
  units: Unit[];
}
interface Unit {
  id: number;
  title: string;
  order: number;
  type: 'vocabulary' | 'grammar' | 'speaking' | 'listening';
  completed: boolean;
}
```

### 4.3 学习模块

```typescript
// GET /api/learn/:unitId
interface UnitContentResponse {
  unit: Unit;
  exercises: Exercise[];
}
interface Exercise {
  id: number;
  type: 'flashcard' | 'choice' | 'fill' | 'speak' | 'listen';
  question: string;
  options?: string[];
  answer: string;
  audioUrl?: string;
}

// POST /api/learn/:unitId/complete
interface CompleteUnitRequest {
  score: number;
  timeSpent: number;
}
interface CompleteUnitResponse {
  xpGained: number;
  newAchievement?: Achievement;
}
```

### 4.4 进度模块

```typescript
// GET /api/progress
interface ProgressResponse {
  totalDays: number;
  streak: number;
  totalHours: number;
  completedCourses: number;
  masteredWords: number;
  averageScore: number;
  dailyActivity: DayActivity[];
  skillRadar: SkillRadar;
}
interface DayActivity {
  date: string;
  count: number;
}
interface SkillRadar {
  reading: number;
  listening: number;
  speaking: number;
  writing: number;
  grammar: number;
}
```

### 4.5 社区模块

```typescript
// GET /api/community/topics?language=english
interface TopicListResponse {
  topics: Topic[];
}
interface Topic {
  id: number;
  title: string;
  author: string;
  content: string;
  likes: number;
  comments: number;
  createdAt: string;
}

// POST /api/community/topics
interface CreateTopicRequest {
  title: string;
  content: string;
  language: string;
}

// POST /api/community/checkin
interface CheckinResponse {
  streak: number;
  points: number;
}
```

### 4.6 成就模块

```typescript
// GET /api/achievements
interface AchievementsResponse {
  badges: UserBadge[];
  leaderboard: LeaderboardEntry[];
  totalPoints: number;
}
interface UserBadge {
  id: number;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedAt?: string;
}
interface LeaderboardEntry {
  rank: number;
  nickname: string;
  points: number;
  streak: number;
}
```

## 5. 服务端架构

```mermaid
graph TD
    subgraph Controller
        C1[AuthController]
        C2[CourseController]
        C3[LearnController]
        C4[ProgressController]
        C5[CommunityController]
        C6[AchievementController]
    end
    subgraph Service
        S1[AuthService]
        S2[CourseService]
        S3[LearnService]
        S4[ProgressService]
        S5[CommunityService]
        S6[AchievementService]
    end
    subgraph Repository
        R1[UserRepo]
        R2[CourseRepo]
        R3[UnitRepo]
        R4[ProgressRepo]
        R5[TopicRepo]
        R6[AchievementRepo]
    end
    C1 --> S1 --> R1
    C2 --> S2 --> R2
    C3 --> S3 --> R3
    C4 --> S4 --> R4
    C5 --> S5 --> R5
    C6 --> S6 --> R6
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    User ||--o{ UserProgress : has
    User ||--o{ UserBadge : earns
    User ||--o{ Topic : creates
    User ||--o{ Checkin : performs
    Course ||--o{ Unit : contains
    Unit ||--o{ Exercise : includes
    UserProgress }o--|| Course : tracks
    UserProgress }o--|| Unit : tracks
    Language ||--o{ Course : has
    User }o--|| Language : learns

    User {
        int id PK
        string email
        string password_hash
        string nickname
        int target_language_id FK
        int total_points
        int current_streak
        datetime created_at
    }
    Language {
        int id PK
        string code
        string name
        string flag
    }
    Course {
        int id PK
        string title
        string description
        int language_id FK
        string level
        int sort_order
    }
    Unit {
        int id PK
        int course_id FK
        string title
        int order
        string type
    }
    Exercise {
        int id PK
        int unit_id FK
        string type
        string question
        string options
        string answer
    }
    UserProgress {
        int id PK
        int user_id FK
        int unit_id FK
        int course_id FK
        bool completed
        int score
        int time_spent
        datetime completed_at
    }
    Topic {
        int id PK
        int user_id FK
        string title
        string content
        string language
        int likes
        datetime created_at
    }
    Checkin {
        int id PK
        int user_id FK
        date checkin_date
        int streak
    }
    UserBadge {
        int id PK
        int user_id FK
        int badge_id FK
        datetime earned_at
    }
    Badge {
        int id PK
        string name
        string description
        string icon
        string condition
    }
```

### 6.2 DDL 建表语句

```sql
CREATE TABLE languages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    flag TEXT NOT NULL
);

CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    nickname TEXT NOT NULL,
    target_language_id INTEGER,
    total_points INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (target_language_id) REFERENCES languages(id)
);

CREATE TABLE courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    language_id INTEGER NOT NULL,
    level TEXT NOT NULL CHECK(level IN ('beginner','intermediate','advanced')),
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (language_id) REFERENCES languages(id)
);

CREATE TABLE units (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('vocabulary','grammar','speaking','listening')),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    unit_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('flashcard','choice','fill','speak','listen')),
    question TEXT NOT NULL,
    options TEXT,
    answer TEXT NOT NULL,
    FOREIGN KEY (unit_id) REFERENCES units(id)
);

CREATE TABLE user_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    unit_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    completed BOOLEAN DEFAULT 0,
    score INTEGER DEFAULT 0,
    time_spent INTEGER DEFAULT 0,
    completed_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (unit_id) REFERENCES units(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    language TEXT NOT NULL,
    likes INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    checkin_date DATE NOT NULL,
    streak INTEGER DEFAULT 0,
    UNIQUE(user_id, checkin_date),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    icon TEXT NOT NULL,
    condition TEXT NOT NULL
);

CREATE TABLE user_badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    badge_id INTEGER NOT NULL,
    earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, badge_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (badge_id) REFERENCES badges(id)
);

CREATE INDEX idx_user_progress_user ON user_progress(user_id);
CREATE INDEX idx_user_progress_course ON user_progress(user_id, course_id);
CREATE INDEX idx_courses_language ON courses(language_id, level);
CREATE INDEX idx_checkins_user ON checkins(user_id, checkin_date);
CREATE INDEX idx_topics_language ON topics(language);
```

## 7. 项目文件结构

```
/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   └── Layout.tsx
│   │   ├── common/
│   │   │   ├── Card.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   └── Badge.tsx
│   │   ├── home/
│   │   │   ├── LanguageSelector.tsx
│   │   │   ├── StudyOverview.tsx
│   │   │   ├── CourseRecommend.tsx
│   │   │   └── DailyGoal.tsx
│   │   ├── course/
│   │   │   ├── CourseCard.tsx
│   │   │   ├── CourseFilter.tsx
│   │   │   └── UnitList.tsx
│   │   ├── learn/
│   │   │   ├── Flashcard.tsx
│   │   │   ├── GrammarExercise.tsx
│   │   │   ├── SpeakingExercise.tsx
│   │   │   └── ListeningExercise.tsx
│   │   ├── community/
│   │   │   └── TopicCard.tsx
│   │   └── achievement/
│   │       ├── BadgeWall.tsx
│   │       └── Leaderboard.tsx
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Courses.tsx
│   │   ├── CourseDetail.tsx
│   │   ├── Learn.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Community.tsx
│   │   └── Achievements.tsx
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useApi.ts
│   ├── stores/
│   │   ├── authStore.ts
│   │   ├── courseStore.ts
│   │   └── progressStore.ts
│   └── utils/
│       ├── api.ts
│       └── format.ts
├── api/
│   ├── index.ts
│   ├── db.ts
│   ├── middleware/
│   │   └── auth.ts
│   ├── controllers/
│   │   ├── authController.ts
│   │   ├── courseController.ts
│   │   ├── learnController.ts
│   │   ├── progressController.ts
│   │   ├── communityController.ts
│   │   └── achievementController.ts
│   ├── services/
│   │   ├── authService.ts
│   │   ├── courseService.ts
│   │   ├── learnService.ts
│   │   ├── progressService.ts
│   │   ├── communityService.ts
│   │   └── achievementService.ts
│   ├── repositories/
│   │   ├── userRepo.ts
│   │   ├── courseRepo.ts
│   │   ├── progressRepo.ts
│   │   ├── communityRepo.ts
│   │   └── achievementRepo.ts
│   └── seed.ts
└── migrations/
    └── 001_initial.sql
```