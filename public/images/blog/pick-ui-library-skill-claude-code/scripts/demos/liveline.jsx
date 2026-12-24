import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{Liveline}from"liveline";const t=Date.now()/1000;mount(<div id="ok" style={{width:400,height:200}}><Liveline data={Array.from({length:30},(_,i)=>({time:t-30+i,value:i%7}))} value={3}/></div>);
