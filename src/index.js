import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import './index.css';
import reportWebVitals from './reportWebVitals';

import App from './App';
import PostPage from './pages/postPage';
import UserPage from './pages/userPage';
import WelcomePage from './pages/welcomePage';
import CreatePostPage from './pages/createPostPage';
import Navbar from './components/navbar';
// import FollowingPage from './pages/followingPage';
import SavedPage from './pages/savedPage';
import ProfilePage from './pages/profilePage';

import { AuthProvider } from './context/AuthContext';
import ScrollToTop from './components/ScrollToTop';

import BoardlyLogo from './components/boardlyLogo';

const Layout = () => {
  return (
    <>
      {/* <Navbar /> */}
      {/* <BoardlyLogo /> */}
      <div className="content-container pb-20 lg:pb-4 lg:pt-16">
        <Outlet />
      </div>
    </>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <AuthProvider>
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<WelcomePage />} />

        <Route element={<Layout />}>
          <Route path="/home" element={<App />} />
          <Route path="/create" element={<CreatePostPage />} />
          {/* <Route path="/following" element={<FollowingPage />} /> */}
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          {/* ZMIANA TUTAJ: Dodajemy parametr :id do ścieżki */}
          <Route path="/post/:id" element={<PostPage />} />
          <Route path="/user/:id" element={<UserPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </AuthProvider>,
);

reportWebVitals();
