"use client";

type PreviewPanelProps = {
    code: string;
};

export default function PreviewPanel({ code }: PreviewPanelProps) {

    // Transform the JSX React component code into browser-compatible code:
    // 1. Strip import statements (UMD globals are used instead)
    // 2. Replace `export default function X` with `const X =  function`
    // 3. Add React hooks from global
    const transformedCode = code
        .replace(/^import\s+.*?from\s+['"].*?['"];?\s*$/gm, "")  // strip all imports
        .replace(/export\s+default\s+function\s+/g, "const App = function ")  // named export
        .replace(/export\s+default\s+/g, "const App = ");  // fallback

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://unpkg.com/react@18/umd/react.production.min.js" crossorigin><\/script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js" crossorigin><\/script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"><\/script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', system-ui, sans-serif; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel" data-type="module">
    const { useState, useEffect, useRef, useCallback } = React;

    ${transformedCode}

    const root = ReactDOM.createRoot(document.getElementById("root"));
    root.render(React.createElement(App));
  <\/script>
</body>
</html>`;

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
                height: "100%",
                overflow: "hidden",
            }}
        >
            <iframe
                srcDoc={htmlContent}
                title="Preview"
                sandbox="allow-scripts allow-same-origin"
                style={{
                    flex: 1,
                    width: "100%",
                    border: "none",
                    backgroundColor: "#fff",
                }}
            />
        </div>
    );
}
