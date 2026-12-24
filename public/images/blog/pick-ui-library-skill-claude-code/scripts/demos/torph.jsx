import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{TextMorph}from"torph/react";mount(<div id="ok"><TextMorph>已複製</TextMorph></div>);
