import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{DndContext,useDraggable}from"@dnd-kit/core";const D=()=>{const{setNodeRef,listeners,attributes}=useDraggable({id:"a"});return<button id="ok" ref={setNodeRef}{...listeners}{...attributes}>拖</button>};mount(<DndContext><D/></DndContext>);
