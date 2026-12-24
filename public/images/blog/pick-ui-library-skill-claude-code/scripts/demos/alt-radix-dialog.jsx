import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import*as D from"@radix-ui/react-dialog";mount(<D.Root><D.Trigger id="go">開</D.Trigger><D.Portal><D.Overlay/><D.Content id="ok"><D.Title>標題</D.Title><input/><D.Close>關</D.Close></D.Content></D.Portal></D.Root>);
