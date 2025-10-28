# Multiplayer Grid Application

A real-time multiplayer web application where players collaborate on a shared 10x10 grid by placing Unicode characters.

## 🎯 Features

- **Real-time Multiplayer**: All players interact with the same grid in real-time
- **Unicode Characters**: Support for any Unicode character including emojis (😀, 🎮, ★, ♠, etc.)
- **Player Presence**: See how many players are currently online
- **Timed Restrictions**: 1-minute cooldown after each update
- **Historical Updates**: Time-travel feature to view all grid changes
- **Player Identification**: Each player gets a unique color for their contributions

## 🚀 Technology Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **shadcn/ui** - UI components
- **Lucide React** - Icons

### Backend (Lovable Cloud / Supabase)
- **PostgreSQL** - Database for grid state and history
- **Supabase Realtime** - WebSocket-based real-time synchronization
- **Supabase Presence** - Online player tracking
- **Row Level Security** - Data access control

### AI Tools Used
- **Lovable AI** - Code generation and development assistance
- **Claude (Anthropic)** - AI-powered development through Lovable platform

Note: This application was built using AI-assisted development through the Lovable platform, which leverages Claude AI for code generation and problem-solving.

## 📋 Requirements Met

✅ 10x10 grid with Unicode character support  
✅ Real-time grid updates across all players  
✅ Online player count display  
✅ Shared grid state among all players  
✅ Timed restriction (1-minute cooldown)  
✅ Historical updates with time-travel capability  

## 🎨 Design System

The application features a modern, dark theme with:
- Deep purple and cyan accent colors
- Smooth animations and transitions
- Glow effects on interactive elements
- Monospace font for grid characters
- Responsive grid layout

## 🏗️ Architecture

### Database Schema

**grid_cells**
- Stores current state of the 10x10 grid
- Unique constraint on (x, y) coordinates
- Tracks player_id and player_color for each cell

**player_activity**
- Tracks last update timestamp for each player
- Used to enforce 1-minute cooldown restriction

**grid_history**
- Records all historical changes to the grid
- Enables time-travel feature
- Automatically populated via database trigger

### Real-time Features

1. **Grid Synchronization**: Uses Supabase Realtime to broadcast cell updates
2. **Presence Tracking**: Supabase Presence API for online player count
3. **Automatic Updates**: Database triggers maintain history automatically

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or bun

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Navigate to project directory
cd <project-name>

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Variables

The application uses Lovable Cloud which automatically configures:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

No manual configuration needed!

## 📱 How to Use

1. **Access the Application**: Open the app in your browser
2. **Get Your Player ID**: Automatically assigned and shown at the bottom
3. **Click a Cell**: Select an empty cell in the 10x10 grid
4. **Enter Character**: Input any Unicode character or emoji
5. **Submit**: Your character appears in the cell with your color
6. **Wait for Cooldown**: 1-minute restriction before next update
7. **View History**: Click "View History" to see all past changes

## 🎮 Features Explained

### Player Identification
Each player receives:
- Unique player ID (stored in localStorage)
- Distinct color from a vibrant palette
- Visual indication of their cells on the grid

### Cooldown System
- 60-second restriction after each update
- Real-time countdown display
- Visual indicators for update availability

### History Viewer
- Timeline slider to navigate through all changes
- Play/pause animation
- Skip to beginning/end
- Timestamp display for each update

## 🔒 Security

- Row Level Security (RLS) enabled on all tables
- Public read/write access for collaborative experience
- No authentication required for ease of use
- Database triggers for data integrity

## 📊 Performance

- Efficient real-time updates via WebSocket
- Indexed database queries for fast lookups
- Optimized grid rendering
- Debounced presence updates

## 🌐 Deployment

The application can be deployed using:
- Lovable's one-click deployment
- Any static hosting service (Vercel, Netlify, etc.)
- Backend automatically managed by Lovable Cloud

## 🤝 Contributing

This project was created as a technical demonstration. Feel free to fork and modify!

## 📄 License

MIT License - feel free to use this code for your own projects.

## 🙏 Acknowledgments

- Built with [Lovable](https://lovable.dev) - AI-powered web development platform
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Icons from [Lucide](https://lucide.dev)
- Backend powered by [Supabase](https://supabase.com) via Lovable Cloud

---

**Note**: This application demonstrates modern web development practices including real-time collaboration, efficient state management, and beautiful UI design - all built with AI assistance through the Lovable platform.
