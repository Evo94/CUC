import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import App from "@/App";

const html = renderToStaticMarkup(<App />);
console.log("LEN", html.length);
const text = html
  .replace(/<[^>]+>/g, " ")
  .replace(/&#x27;/g, "'")
  .replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&")
  .replace(/\s+/g, " ");
console.log(text.slice(0, 6000));
