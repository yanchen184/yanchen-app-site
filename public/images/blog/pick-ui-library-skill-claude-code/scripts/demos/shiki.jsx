import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{codeToHtml}from"shiki";codeToHtml("const a=1",{lang:"js",theme:"github-light"}).then(h=>mount(<div id="ok" dangerouslySetInnerHTML={{__html:h}}/>));
