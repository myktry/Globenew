# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
npm install
```

Or on Windows, double-click: `install.bat`

### Step 2: Start Development Server
```bash
npm run dev
```

### Step 3: Open in Browser
Navigate to: **http://localhost:3000**

---

## 🗺️ Available Routes

| Route | Purpose |
|-------|---------|
| `/` | Landing page - Start here! |
| `/explore` | 3D globe explorer |
| `/play` | Country guessing game |
| `/admin/login` | Admin authentication |
| `/admin` | Admin control panel |

---

## 🎮 How to Play

### Explore Mode
1. Click "Explore Countries" on the landing page
2. Hover over countries on the 3D globe
3. Click on a country to see detailed information
4. Use the right panel to view country stats

### Game Mode
1. Click "Play Game" on the landing page
2. Answer geography questions
3. Type your answer and press Enter
4. You have 2 attempts per question
5. See your final score at the end

---

## 👤 Admin Features

### Login
1. Click the admin button (gear icon) on landing page
2. Default credentials:
   - Username: `admin`
   - Password: `admin123`

### Manage Game
- **Game Settings**: Adjust rounds and attempts
- **Add Questions**: Create custom questions
- **View Questions**: See all available questions
- **Log Out**: Exit admin panel

### First Time Setup
1. Click "Create Admin Account"
2. Set your username and password
3. Click "Create Admin Account" to save

---

## 📊 Project Structure

```
app/
├── components/       # React components
├── api/             # Backend API routes
├── lib/             # Utilities
├── explore/         # Globe explorer page
├── play/            # Game page
└── admin/           # Admin pages
```

---

## 🛠️ Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

---

## 📚 Key Technologies

- **Framework**: Next.js 16
- **React**: 19.2.0
- **Globe**: react-globe.gl
- **Icons**: lucide-react
- **Styling**: Tailwind CSS
- **Language**: JavaScript (no TypeScript)

---

## 🌐 External Data Sources

The app fetches real-time data from:
- **GeoJSON Data**: D3 Graph Gallery (world.geojson)
- **Country Info**: REST Countries API
- **Flags**: Flagcdn.com

All data is fetched on demand, no local database needed for basic functionality.

---

## 💡 Tips

- **Slow Internet?** The globe takes time to load on first visit
- **Admin Password Forgotten?** Delete browser cookies and create a new account
- **WebGL Issues?** Use a modern browser (Chrome, Firefox, Safari, Edge)
- **Mobile?** The app is responsive but works best on desktop

---

## 🆘 Need Help?

Check the `INTEGRATION_GUIDE.md` for detailed documentation and troubleshooting.

---

**Happy Exploring! 🌍**
