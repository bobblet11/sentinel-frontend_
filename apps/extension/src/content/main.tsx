import React from "react";
import ReactDOM from "react-dom/client";
import { Widget } from "./Widget";

function injectWidget() {
  const container = document.createElement("div");
  container.id = "sentinel-widget-root";
  container.style.position = "fixed";
  container.style.top = "0";
  container.style.right = "0";
  container.style.zIndex = "999999";
  document.body.appendChild(container);

  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <Widget />
    </React.StrictMode>
  );
}

injectWidget();
