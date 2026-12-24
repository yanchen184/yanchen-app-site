import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{LineChart,Line,XAxis,YAxis,Tooltip}from"recharts";mount(<div id="ok"><LineChart width={400} height={200} data={[{n:1,v:2},{n:2,v:5}]}><XAxis dataKey="n"/><YAxis/><Tooltip/><Line dataKey="v"/></LineChart></div>);
