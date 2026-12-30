# 🎓 MSBTE Study Portal

### Your Academic Journey, Simplified.

A modern, student-friendly educational platform designed to help Maharashtra State Board of Technical Education (MSBTE) diploma students access study materials, model answer papers, practical manuals, K-Scheme syllabus, and academic resources in one place.

🌐 **Live Website:** [https://msbte-portal.vercel.app/](https://msbte-portal.vercel.app/)

📂 **GitHub Repository:** [MSBTE Study Portal](https://github.com/arjunmapari/Msbte-portal)

---

## 📌 About the Project

MSBTE Study Portal is a web-based educational platform developed to make academic resources more accessible and organized for diploma engineering students.

Students can browse subject-wise study materials, access model answer papers, explore practical manual solutions, and refer to the K-Scheme syllabus through a simple and responsive interface.

The platform aims to reduce the difficulty of finding academic resources by bringing useful study materials together in one place.

---

## ✨ Key Features

### 📚 Study Resources
- Browse subject-wise study materials.
- Access model answer papers.
- Explore practical manual answers.
- View K-Scheme syllabus.
- Access downloadable practical manual PDFs.

### 👨‍🎓 Student Experience
- Simple and user-friendly interface.
- Responsive design for desktop, tablet, and mobile.
- Easy navigation between academic resources.
- Organized academic content.
- PDF viewing and document access.

### 🔐 Authentication & Administration
- Firebase Authentication integration.
- Admin login functionality.
- Admin dashboard.
- Resource management capabilities.
- Firebase Firestore integration for supported data operations.

### 🎨 Modern UI/UX
- Clean and professional interface.
- Modern reusable React components.
- Responsive navigation.
- Interactive UI elements.
- Toast notifications.
- Organized resource browsing experience.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 18 | Frontend development |
| Vite 5 | Development server and build tool |
| JavaScript | Application logic |
| CSS3 | Styling and responsive design |
| Firebase 10 | Authentication and backend services |
| Cloud Firestore | Database and resource data |
| React Router | Page navigation, if configured |
| Vercel | Website deployment |
| Git & GitHub | Version control |

---

## 📂 Project Structure

```text
msbte-portal/
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── README.md
│
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── firebase.js
    ├── constants.js
    ├── toast.jsx
    │
    ├── components/
    │   ├── Navbar.jsx
    │   ├── Footer.jsx
    │   └── PdfModal.jsx
    │
    └── pages/
        ├── HomePage.jsx
        ├── BrowsePage.jsx
        ├── ManualPage.jsx
        ├── SyllabusPage.jsx
        ├── ManualPdfPage.jsx
        └── OtherPages.jsx
```

---

## ⚙️ Installation & Setup

Follow these steps to run the project locally.

### Prerequisites

Make sure you have installed:

- Node.js 18 or above.
- npm 9 or above.
- Git.
- A code editor such as VS Code or Antigravity.

### 1. Clone the Repository

```bash
git clone https://github.com/arjunmapari/Msbte-portal.git
```

### 2. Navigate to the Project Directory

```bash
cd Msbte-portal
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open in Browser

Visit:

```text
http://localhost:5173
```

The MSBTE Study Portal should now be running locally.

---

## 🔥 Firebase Configuration

This project uses Firebase for authentication and supported backend operations.

Firebase services may include:

- Firebase Authentication.
- Cloud Firestore.

The Firebase configuration is located in:

```text
src/firebase.js
```

To connect your own Firebase project:

1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Create or select a Firebase project.
3. Register a web application.
4. Configure the required Firebase services.
5. Update the application configuration as required.

**Security Note:** Never commit Firebase service account private keys, passwords, or other server-side secrets to GitHub. Configure appropriate Firebase Security Rules and secure admin authorization.

---

## 🏗️ Build for Production

To create an optimized production build:

```bash
npm run build
```

The production-ready files will be generated inside:

```text
dist/
```

To preview the production build locally:

```bash
npm run preview
```

---

## 🚀 Deployment

The project can be deployed using modern static hosting platforms.

**Recommended: Vercel**

1. Open [Vercel](https://vercel.com/).
2. Import your GitHub repository.
3. Select the Vite framework preset.
4. Set the build command to `npm run build`.
5. Set the output directory to `dist`.
6. Deploy your project.

🌐 **Live Project:** [MSBTE Study Portal](https://msbte-portal.vercel.app/)

---

## 🎯 Project Objectives

- Make academic resources easily accessible to diploma students.
- Simplify the process of finding model answer papers and practical manuals.
- Provide organized K-Scheme syllabus information.
- Create a student-friendly digital learning platform.
- Improve accessibility through a responsive web interface.
- Provide an administrative interface for managing supported resources.

---

## 🔮 Future Enhancements

- Student personal dashboard.
- More subject-wise study materials.
- Improved resource search and filtering.
- Additional academic resources.
- Enhanced admin resource management.
- Better mobile experience.
- Additional student support features.

---

## 👨‍💻 Developer

**Arjun Mapari**

Aspiring Software Developer | Computer Engineering Student

- GitHub: [@arjunmapari](https://github.com/arjunmapari)
- LinkedIn: [Connect with me](https://www.linkedin.com/)

---

## 📄 Disclaimer

This is an independently developed educational resource platform intended to help diploma students access and organize academic study materials.

It is not an official MSBTE website and is not affiliated with or endorsed by the Maharashtra State Board of Technical Education.

Students should refer to official MSBTE sources for verified examination schedules, results, notifications, and academic information.

---

## ⭐ Support

If you find this project useful, consider giving it a ⭐ on GitHub.

Your support and feedback are appreciated!

**Built with ❤️ to make diploma learning easier.**
