# 📌 Boardly - Modern Pinterest Clone

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)

Boardly is a fully responsive, full-stack image sharing platform inspired by Pinterest. It allows users to discover, upload, and save images, utilizing a modern tech stack focused on performance, security, and seamless user experience.

🔗 **[Live Demo: Zobacz projekt tutaj](TUTAJ_WKLEJ_LINK_DO_FIREBASE_HOSTING)**

---

## 📸 Sneak Peek

_(TUTAJ DODAJ SCREENY LUB GIFA)_

> **Pro Tip:** Użyj programu np. ScreenToGif, aby nagrać 10-sekundowego GIFa pokazującego logowanie, scrollowanie strony i dodawanie posta. To robi największe wrażenie!
> `![Boardly Demo](link_do_gife_lub_screena)`

---

## ✨ Key Features

- **Authentication:** Secure user login and registration using Firebase Auth (Google & Email).
- **Dynamic Masonry Layout:** Fully responsive grid system adapting to different screen sizes and device types.
- **Image Optimization (Under the hood):** \* Automated cloud-side image resizing via Firebase Extensions.
  - WebP format enforcement for lightning-fast loading.
  - Lazy loading & `fetchpriority` optimizations for perfect Core Web Vitals (LCP).
- **Advanced Security:** \* Strict Firebase Security Rules.
  - Enterprise-grade **Firebase App Check (reCAPTCHA v3)** implemented to prevent billing fraud and bot traffic.
- **Interactions:** Like system, saving posts, and deleting own posts (including cascading cloud storage cleanup).
- **Performance:** React Lazy Loading (Code Splitting) and optimized asset caching.

---

## 🛠️ Tech Stack

- **Frontend:** React.js, React Router, Tailwind CSS
- **Backend as a Service (BaaS):** Firebase (Firestore, Storage, Authentication, Hosting)
- **Performance/Security Tools:** Firebase App Check, Firebase Resize Images Extension, Lighthouse

---

## 🚀 Getting Started (Local Setup)

Chcesz uruchomić ten projekt lokalnie na swoim komputerze? Postępuj zgodnie z poniższymi krokami.

### Prerequisites

- Node.js installed
- Firebase account and a new Firebase Project

### Installation

1. Clone the repository:
   ```bash
   git clone [https://github.com/TWOJ_NICK/boardly.git](https://github.com/TWOJ_NICK/boardly.git)
   ```
