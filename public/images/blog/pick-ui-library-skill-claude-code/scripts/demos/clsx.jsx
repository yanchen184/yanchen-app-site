import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{clsx}from"clsx";mount(<b id="ok" className={clsx("a",{b:true,c:false})}>x</b>);
