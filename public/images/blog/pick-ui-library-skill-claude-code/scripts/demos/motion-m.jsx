import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{LazyMotion,domAnimation}from"motion/react";import*as m from"motion/react-m";mount(<LazyMotion features={domAnimation}><m.div id="ok" animate={{opacity:1}} initial={{opacity:0}}>動</m.div></LazyMotion>);
