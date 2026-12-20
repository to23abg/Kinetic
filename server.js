const express = require("express");
const path = require("path");
const app = express();
const PORT = 3000;

app.use((req, res, next) => {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    res.setHeader("Cross-Origin-Embedder-Policy", "credentialless");
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
});

app.use(express.static(path.join(__dirname)));

app.get("/*splat", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`\n Kinetic Server running at http://localhost:${PORT}\n`);
});
