import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{useControls}from"leva";const A=()=>{const{x}=useControls({x:3});return<b id="ok">{x}</b>};mount(<A/>);
