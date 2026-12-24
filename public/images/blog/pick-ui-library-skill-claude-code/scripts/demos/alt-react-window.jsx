import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{List}from"react-window";const Row=({index,style})=><div className="row" style={style}>第 {index} 列</div>;mount(<div id="ok" style={{height:400}}><List rowComponent={Row} rowCount={10000} rowHeight={24} rowProps={{}} style={{height:400}}/></div>);
