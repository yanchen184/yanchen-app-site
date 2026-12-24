import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{cva}from"class-variance-authority";const b=cva("btn",{variants:{size:{s:"p-1",l:"p-4"}},defaultVariants:{size:"s"}});mount(<b id="ok" className={b({size:"l"})}>x</b>);
