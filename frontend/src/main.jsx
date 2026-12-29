import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles.css";
import "./myschool-home.css";
import "./banner-unify.css";
import "./staff-dashboard.css";
import "./responsive.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter><App /></BrowserRouter>
);
