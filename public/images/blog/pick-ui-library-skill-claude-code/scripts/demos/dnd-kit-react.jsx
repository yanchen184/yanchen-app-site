import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{DragDropProvider,useDraggable}from"@dnd-kit/react";const D=()=>{const{ref}=useDraggable({id:"a"});return<button id="ok" ref={ref}>拖</button>};mount(<DragDropProvider><D/></DragDropProvider>);
