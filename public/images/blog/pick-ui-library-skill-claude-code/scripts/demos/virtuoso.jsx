import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{Virtuoso}from"react-virtuoso";mount(<Virtuoso id="ok" style={{height:400}} totalCount={10000} itemContent={i=><div className="row">第 {i} 列</div>}/>);
