import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{Toaster,toast}from"react-hot-toast";mount(<><Toaster/><button id="go" onClick={()=>toast("已儲存")}>存</button></>);
