# 🎓 LMS Platform

A premium, modern, and video-centric Learning Management System (LMS) designed for seamless learning. Organize your knowledge into subjects, sections, and videos with a strict sequential learning path.

---

## 🔗 Live Demo
> **Note**: This project is ready for deployment. Add your live URL below once deployed.
[🚀 View Live Project](https://your-deployment-link.com)

---

## ✨ Key Features

- **📺 Video-Centric Learning**: Integrated YouTube player for a smooth learning experience.
- **🔒 Sequential Progress**: Videos unlock only after completing the previous content.
- **📈 Progress Tracking**: Real-time progress monitoring and playback resumption.
- **🔐 Secure Authentication**: JWT-based authentication with secure cookie management.
- **📱 Responsive Design**: Fully optimized for mobile, tablet, and desktop views.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | ![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB) ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white) |
| **Backend** | ![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white) ![Express](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge&logo=express&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white) |
| **Database** | ![MySQL](https://img.shields.io/badge/MySQL-00000F?style=for-the-badge&logo=mysql&logoColor=white) ![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white) |
| **State** | ![Zustand](https://img.shields.io/badge/Zustand-443322?style=for-the-badge&logo=zustand&logoColor=white) |

---

## 🚀 Quick Setup

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd lms-platform
```

### 2. Backend Configuration
```bash
cd backend
npm install
cp .env.example .env # Add your DATABASE_URL and JWT_SECRETS
npx prisma migrate deploy
npm run dev
```

### 3. Frontend Configuration
```bash
cd ../frontend
npm install
cp .env.example .env.local # Point to your Backend URL
npm run dev
```

---

## 📦 Deployment

This project is optimized for deployment on the following platforms:
- **Frontend**: [Vercel](https://vercel.com)
- **Backend**: [Render](https://render.com)
- **Database**: [Aiven](https://aiven.io) or [Railway](https://railway.app)

---

## 📄 License
This project is open-source and available under the **MIT License**.
