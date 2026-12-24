import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{create}from"zustand";const u=create(s=>({n:0,inc:()=>s(x=>({n:x.n+1}))}));const A=()=><button id="go" onClick={u(s=>s.inc)}>{u(s=>s.n)}</button>;mount(<A/>);
