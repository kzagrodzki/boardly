import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import reportWebVitals from './reportWebVitals';

import App from './App';
import PostPage from './pages/postPage';
import WelcomePage from "./pages/welcomePage";
// import WelcomePage from "./pages/welcomePageCopy";
import CreatePostPage from "./pages/createPostPage"

import Navbar from './components/navbar';
import BoardlyLogo from './components/boardlyLogo';


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <>
    {/* <Navbar/> */}
    {/* <CreatePostPage/> */}
    {/* <PostPage image={porsche} title={"Porsche 911"}/> */}
    <WelcomePage />
    {/* <App/> */}
    {/* <BoardlyLogo/> */}
  </>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();



// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import './index.css';
// import reportWebVitals from './reportWebVitals';
// import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';

// import MainLayout from './components/MainLayout';
// import PriceList from './components/PriceList';
// import PolitykaPrywatnosci from './components/PolitykaPrywatnosci';
// import PolitykaZwrotow from './components/PolitykaZwrotow';

// const App = () => (
//   <Router>
//     <Routes>
//       <Route
//         path="/"
//         element={
//           <MainLayout>
//             <PriceList />
//           </MainLayout>
//         }
//       />
//       <Route path="/politykaprywatnosci" element={<PolitykaPrywatnosci />} />
//       <Route path="/politykazwrotow" element={<PolitykaZwrotow />} />
//     </Routes>
//   </Router>
// );

// const root = ReactDOM.createRoot(document.getElementById('root'));
// root.render(
//   <React.StrictMode>
//     <App />
//   </React.StrictMode>
// );

// reportWebVitals();