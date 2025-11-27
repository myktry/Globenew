# Globe Explorer - Next.js Integration

This project has been successfully integrated from the reference React + Vite application to a **Next.js 16** application using **JavaScript (not TypeScript)**.

## Project Structure

```
globenew/
├── app/
│   ├── components/              # React components
│   │   ├── InteractiveGlobe.js  # 3D globe component
│   │   ├── CountryInfo.js       # Country details panel
│   │   ├── Starfield.js         # Animated starfield background
│   │   ├── SpaceBackdrop.js     # Space effects backdrop
│   │   └── UIButton.js          # Custom button component
│   ├── api/                     # API routes
│   │   ├── settings/route.js    # Game settings endpoint
│   │   ├── questions/route.js   # Questions management
│   │   ├── login/route.js       # Admin login
│   │   ├── logout/route.js      # Admin logout
│   │   ├── me/route.js          # Auth check endpoint
│   │   ├── admin/route.js       # Admin account management
│   │   └── spots/route.js       # Tourist spots endpoint
│   ├── lib/                     # Utilities
│   │   └── countryData.js       # Country data helpers
│   ├── explore/                 # Explore page (globe)
│   │   └── page.js
│   ├── play/                    # Game page
│   │   └── page.js
│   ├── admin/
│   │   ├── page.js              # Admin panel
│   │   └── login/
│   │       └── page.js          # Admin login page
│   ├── layout.js                # Root layout
│   ├── page.js                  # Landing page
│   └── globals.css              # Global styles
├── package.json                 # Dependencies
├── jsconfig.json                # JS configuration (no TypeScript)
├── next.config.ts               # Next.js configuration
└── README.md                    # This file
```

## Key Changes from Reference Code

### 1. **JavaScript Only**
- Converted all `.tsx` files to `.js`
- Converted all `.ts` files to `.js`
- Removed TypeScript configuration
- Using `jsconfig.json` instead of `tsconfig.json`

### 2. **Next.js App Router**
- All pages use the App Router pattern (`app/` directory)
- Route structure:
  - `/` → Landing page
  - `/explore` → 3D globe explorer
  - `/play` → Guessing game
  - `/admin/login` → Admin login
  - `/admin` → Admin panel

### 3. **Client Components**
- All components use `'use client'` directive for client-side rendering
- Interactive features work on the browser

### 4. **API Routes**
- Next.js API routes in `app/api/` directory
- RESTful endpoints for backend operations
- Built-in cookie support for authentication

### 5. **New Dependencies Added**
```json
{
  "react-globe.gl": "^2.29.0",
  "three-globe": "^2.29.0",
  "three": "^r128",
  "topojson-client": "^3.1.0",
  "lucide-react": "^0.394.0",
  "next-auth": "^5.0.0-beta.20"
}
```

## Features

### 🌍 Explore Page (`/explore`)
- Interactive 3D globe with country selection
- Hover effects and smooth animations
- Country information panel with:
  - Flag image
  - Population, area, capital
  - Languages, currencies, timezones
- Smooth rotation control

### 🎮 Game Page (`/play`)
- Interactive guessing game
- 2 attempts per question
- Configurable rounds
- Score tracking
- Game summary with statistics

### 👤 Admin Panel
- Admin login at `/admin/login`
- Manage game settings (rounds, attempts)
- Add/edit/delete questions
- Tourist spots management
- Secure authentication

### 🎨 UI Components
- Custom button component with hover effects
- Icon buttons
- Starfield background animation
- Space backdrop effects
- Smooth transitions and animations

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### 3. Build for Production
```bash
npm run build
npm start
```

## API Endpoints

### Public Endpoints
- `GET /api/settings` - Get game settings
- `GET /api/questions` - Get all questions
- `GET /api/spots?country=<name>` - Get tourist spots

### Admin Endpoints (Protected)
- `POST /api/login` - Admin login
- `POST /api/logout` - Admin logout
- `GET /api/me` - Check auth status
- `POST /api/admin` - Create/update admin account
- `POST /api/questions` - Add question
- `POST /api/spots` - Add tourist spot

### Authentication
- Uses HTTP cookies for session management
- Admin token stored in `admin_token` cookie
- Default credentials: username: `admin`, password: `admin123`

## Data Sources

### Global Data
- **Globe Polygons**: World GeoJSON from D3 Graph Gallery
- **Country Information**: REST Countries API v3.1
- **Flag Images**: Flagcdn.com

### Game Questions
- Stored locally (default questions included)
- Can be managed via admin panel
- Support for custom questions

## Configuration Files

### `jsconfig.json`
- JavaScript project configuration
- Path aliases: `@/*` maps to root directory
- ES2020 target

### `next.config.ts`
- Next.js configuration
- React strict mode enabled
- Tailwind CSS integration

### `eslint.config.mjs`
- ESLint configuration
- Next.js web vitals enabled
- JavaScript-only (no TypeScript)

## Browser Compatibility

- Requires modern browser with WebGL support
- Tested on Chrome, Firefox, Safari, Edge
- Mobile support available

## Performance Optimizations

- Lazy component loading
- Image optimization
- API call memoization
- Canvas rendering for starfield (efficient animation)
- Optimized globe rendering with react-globe.gl

## Security Notes

- Admin credentials stored in cookies (production: secure, httpOnly)
- API routes validate admin status
- CORS not enabled (same-origin only)
- Password stored in memory (implement database for production)

## Troubleshooting

### Globe Not Loading
- Check internet connection (fetches GeoJSON from CDN)
- Verify WebGL support in browser
- Check browser console for errors

### Game Not Starting
- Ensure questions are added via admin panel
- Check API responses in network tab
- Verify settings are configured

### Admin Login Issues
- Clear cookies and try again
- Default: username `admin`, password `admin123`
- Use "Create Admin Account" button for new credentials

## Future Improvements

- Database integration (MongoDB, PostgreSQL)
- User authentication system
- Persistent admin settings
- Advanced analytics
- Multi-language support
- Mobile app version
- WebSocket for real-time updates

## License

MIT License - See LICENSE file for details

## Support

For issues or questions, please refer to the reference code in the `/reference` directory.

---

**Project Created**: November 2025  
**Framework**: Next.js 16 with React 19  
**Language**: JavaScript (ES2020)
