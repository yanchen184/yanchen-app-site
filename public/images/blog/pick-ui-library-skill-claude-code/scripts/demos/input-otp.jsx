import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{OTPInput}from"input-otp";mount(<OTPInput maxLength={6} render={({slots})=><div id="ok">{slots.map((s,i)=><i key={i}>{s.char??"-"}</i>)}</div>}/>);
