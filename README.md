# Teacher Review Application

A modern, responsive web application where students can anonymously review and rate teachers.

## Live Demo

The application is deployed at: [https://teacher-reviews-app.windsurf.build](https://teacher-reviews-app.windsurf.build)

## Features

- Browse and search for teachers
- View teacher profiles with ratings and reviews
- Submit anonymous reviews with star ratings
- Admin panel for teacher and review management
- Responsive design for mobile and desktop
- Offline support with localStorage fallback

## Tech Stack

- **Frontend**: React, Vite, TypeScript, Tailwind CSS
- **Backend**: Express.js, Prisma ORM
- **Data Storage**: JSON files (production), PostgreSQL (development)
- **Deployment**: Netlify

## Project Structure

- `/teacher-review-app` - Main React application
  - `/src` - React source code
  - `/data` - Static JSON data files for production
  - `/public` - Static assets
- `/prisma` - Prisma schema and migrations
- `/backups` - Backup files and resources

## Development

### Prerequisites

- Node.js (v14+)
- npm or yarn

### Setup

1. Clone the repository
```bash
git clone https://github.com/Ahmad-Abudllah-Ahmad/working-teacher-revies.git
cd working-teacher-revies
```

2. Install dependencies
```bash
npm install
cd teacher-review-app
npm install
```

3. Start the development server
```bash
npm run start
```

### Building for Production

```bash
cd teacher-review-app
npm run build
```

## Deployment

The application is configured for deployment on Netlify. The `netlify.toml` file contains the necessary configuration.

## License

MIT
# teahcer-reviews-anomously
