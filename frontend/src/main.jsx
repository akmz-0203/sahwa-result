import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import App from "./App.jsx";
import StudentLogin from "./pages/StudentLogin.jsx";
import HomePage from "./pages/HomePage.jsx";
import ResultPage from "./pages/ResultPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AddResultPage from "./pages/AddResultPage.jsx";

import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Parent layout */}
        <Route path="/" element={<App />}>
          {/* Student login page: / */}
          <Route index element={<StudentLogin />} />

          {/* Student search page: /search */}
          <Route path="search" element={<HomePage />} />

          {/* Result page: /result */}
          <Route path="result" element={<ResultPage />} />

          {/* Admin login: /login */}
          <Route path="login" element={<LoginPage />} />

          {/* Add result (admin): /add */}
          <Route path="add" element={<AddResultPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);