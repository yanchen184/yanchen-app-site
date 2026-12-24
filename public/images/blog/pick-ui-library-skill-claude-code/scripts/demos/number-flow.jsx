import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import NumberFlow from"@number-flow/react";const A=()=>{const[n,s]=React.useState(123);return<button id="go" onClick={()=>s(456)}><NumberFlow value={n}/></button>};mount(<A/>);
