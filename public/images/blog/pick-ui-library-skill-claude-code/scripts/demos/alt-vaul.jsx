import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{Drawer}from"vaul";mount(<Drawer.Root><Drawer.Trigger id="go">開</Drawer.Trigger><Drawer.Portal><Drawer.Overlay/><Drawer.Content id="ok"><Drawer.Title>篩選</Drawer.Title><Drawer.Close>關</Drawer.Close></Drawer.Content></Drawer.Portal></Drawer.Root>);
