# Imaginer - Website Image Crawler

A full-stack web application that crawls websites and analyzes images across multiple viewports (mobile, tablet, desktop) using Puppeteer.

## Features

### Backend
- Node.js/Express server
- Puppeteer-based web crawler
- Multi-viewport analysis (375px, 768px, 1920px)
- Extracts comprehensive image data:
  - Image URLs and sources (src/srcset)
  - Alt text
  - Original dimensions (natural width/height)
  - Rendered sizes per viewport
  - Visibility status

### Frontend
- React app built with Vite
- Tailwind CSS styling
- URL input with validation
- Real-time loading states
- Interactive results table
- Viewport filter dropdown
- CSV export functionality

## Project Structure

```
imaginer/
├── backend/
│   ├── routes/
│   │   └── crawl.js
│   ├── services/
│   │   └── crawler.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CrawlerForm.jsx
│   │   │   ├── ExportButton.jsx
│   │   │   └── ResultsTable.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── package.json
└── README.md
```

## Installation

### 1. Install Dependencies

Install all dependencies (root, backend, and frontend):

```bash
npm run install:all
```

Or install manually:

```bash
# Root dependencies
npm install

# Backend dependencies
cd backend && npm install

# Frontend dependencies
cd ../frontend && npm install
```

### 2. Install Chrome Browser for Puppeteer

Puppeteer requires Chrome/Chromium to run. Install it using one of these methods:

**Option 1: Using npx (Recommended)**
```bash
cd backend
npx puppeteer browsers install chrome
```

**Option 2: Using system package manager**

Ubuntu/Debian:
```bash
sudo apt-get update
sudo apt-get install -y chromium-browser
```

macOS:
```bash
brew install chromium
```

**Option 3: Skip if Chrome already installed**

If you already have Chrome installed, Puppeteer will attempt to find it automatically.

## Running the Application

### Development Mode (Recommended)

Run both backend and frontend concurrently:

```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:3001`
- Frontend dev server on `http://localhost:3000`

### Individual Services

Run backend only:
```bash
npm run server:dev
```

Run frontend only:
```bash
npm run client:dev
```

### Production Mode

Build frontend:
```bash
npm run client:build
```

Start backend server:
```bash
npm run server:start
```

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Enter a website URL in the input field (e.g., `https://example.com`)
3. Click "Crawl Website" button
4. Wait for the analysis to complete
5. View results in the interactive table
6. Use the viewport filter to show specific viewport data
7. Click "Export to CSV" to download the data

## API Endpoints

### POST /api/crawl

Crawls a website and analyzes images across all viewports.

**Request:**
```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "url": "https://example.com",
  "crawledAt": "2025-12-30T12:00:00.000Z",
  "totalImages": 15,
  "images": [
    {
      "src": "https://example.com/image.jpg",
      "srcset": "...",
      "alt": "Example image",
      "naturalWidth": 1200,
      "naturalHeight": 800,
      "viewports": {
        "mobile": {
          "renderedWidth": 375,
          "renderedHeight": 250,
          "isVisible": true
        },
        "tablet": {
          "renderedWidth": 768,
          "renderedHeight": 512,
          "isVisible": true
        },
        "desktop": {
          "renderedWidth": 1200,
          "renderedHeight": 800,
          "isVisible": true
        }
      }
    }
  ]
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok"
}
```

## Technologies Used

### Backend
- Node.js
- Express.js
- Puppeteer
- CORS

### Frontend
- React 18
- Vite
- Tailwind CSS
- PostCSS
- Autoprefixer

## Configuration

### Backend Port
Default: `3001` (can be changed via `PORT` environment variable)

### Frontend Port
Default: `3000` (configured in `vite.config.js`)

### Viewports
Configured in `backend/services/crawler.js`:
- Mobile: 375 × 667px
- Tablet: 768 × 1024px
- Desktop: 1920 × 1080px

## Troubleshooting

### Puppeteer Installation Issues

If Puppeteer fails to install, try:
```bash
npm install puppeteer --unsafe-perm=true --allow-root
```

### CORS Issues

The backend is configured to accept requests from any origin. If you encounter CORS issues, check the `cors()` configuration in `backend/server.js`.

### Port Already in Use

If ports 3000 or 3001 are already in use, you can change them:
- Backend: Set `PORT` environment variable
- Frontend: Modify `server.port` in `vite.config.js`

## License

MIT
