import React from "react";import{createRoot}from"react-dom/client";const mount=(n)=>createRoot(document.getElementById("root")).render(n);
import{motion,AnimatePresence}from"motion/react";mount(<AnimatePresence><motion.div id="ok" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} drag>動</motion.div></AnimatePresence>);
