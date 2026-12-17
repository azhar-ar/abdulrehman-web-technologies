# Lab 4 — Your First API Endpoint

**Student:** Muhammad Abdul Rehman Azhar (FA24-BCS-058) · **Course:** CSC336 Web Technologies

A minimal **Node.js + Express** server with exactly one route, `GET /api/products`. It returns a hardcoded array of 6 products as JSON with status **200**. One plain HTML page, `public/index.html`, `fetch`es that route and renders the list. No database: that part is optional for this lab, and Assignment 4 uses MongoDB.

## How to run

```bash
cd lab-4
npm install
npm start
```

- http://localhost:3000 opens the page, which fetches and lists the products.
- http://localhost:3000/api/products shows the raw JSON.

## Files

| File | What it does |
| --- | --- |
| `server.js` | The Express server and its one route |
| `public/index.html` | The page: `fetch("/api/products")`, then one list item per product |
| `package.json` | The dependency (`express`) and `npm start` |
