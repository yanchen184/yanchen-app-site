import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{ThemeProvider,useTheme}from"next-themes";const A=()=>{const{setTheme}=useTheme();return<button id="go" onClick={()=>setTheme("dark")}>x</button>};mount(<ThemeProvider attribute="class"><A/></ThemeProvider>);
