import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{Command}from"cmdk";mount(<Command><Command.Input id="in"/><Command.List><Command.Item id="ok">建立訂單</Command.Item><Command.Item>匯出</Command.Item></Command.List></Command>);
