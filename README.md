# EduTimetable Cloud

A comprehensive, frontend-only SaaS prototype for managing school timetables. Built with modern React technologies and featuring a complete user interface for all aspects of timetable management.

## 🚀 Features

### Core Functionality
- **School Setup Wizard**: Multi-step onboarding process for configuring school details
- **Role-Based Access**: Switch between Admin, Scheduler, Teacher, and Viewer roles
- **Teacher Management**: Add, edit, and manage teacher profiles and availability
- **Class Management**: Configure classes with student counts and subjects
- **Subject Management**: Define subjects with lessons per week and duration
- **Room Management**: Manage classrooms, labs, and special facilities
- **Rule Builder**: Create custom constraints for timetable generation
- **Timetable Editor**: View and edit schedules with conflict detection
- **Analytics Dashboard**: Visual reports on teacher workload, room utilization, and more
- **Publish & Share**: Generate public URLs and embed widgets for sharing timetables

### Technical Highlights
- **State Management**: Zustand for global state and local storage persistence
- **Modern UI**: ShadCN/UI components with TailwindCSS
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Mock Data**: Fully functional prototype without backend dependencies
- **Role-Based Navigation**: Dynamic sidebar visibility based on user role

## 🛠️ Tech Stack

- **Framework**: Vite + React 18
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **UI Components**: ShadCN/UI (Radix UI primitives)
- **State Management**: Zustand
- **Charts**: Recharts
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Notifications**: Sonner

## 📦 Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🔐 Authentication

The app uses local storage for authentication simulation:

- **Test Account**: `test@example.com` / any password
- **Create New Account**: Use the Sign Up form (stored locally)

## 👥 User Roles

Switch between roles using the dropdown in the top navigation:

1. **Admin**: Full access to all features
2. **Scheduler**: Can create and modify timetables
3. **Teacher**: View-only access to assigned classes
4. **Viewer**: Read-only access to published timetables

## 📂 Project Structure

```
src/
├── components/
│   ├── ui/              # ShadCN UI components
│   ├── Layout.tsx       # Main layout with sidebar
│   ├── Sidebar.tsx      # Navigation sidebar
│   └── Topbar.tsx       # Top navigation bar
├── pages/
│   ├── Auth.tsx         # Login/Signup
│   ├── DashboardNew.tsx # Analytics dashboard
│   ├── Onboarding.tsx   # School setup wizard
│   ├── Teachers.tsx     # Teacher management
│   ├── Classes.tsx      # Class management
│   ├── Subjects.tsx     # Subject management
│   ├── Rooms.tsx        # Room management
│   ├── Rules.tsx        # Constraint builder
│   ├── Timetable.tsx    # Timetable editor
│   ├── Reports.tsx      # Analytics & charts
│   └── Publish.tsx      # Share & embed
├── lib/
│   ├── store.ts         # Zustand global state
│   ├── auth.ts          # Authentication logic
│   └── dataStorage.ts   # Local storage utilities
└── App.tsx              # Main app with routes
```

## 🎯 Key Routes

- `/auth` - Login & Registration
- `/dashboard` - Main dashboard with analytics
- `/onboarding` - School setup wizard
- `/teachers` - Teacher management
- `/classes` - Class configuration
- `/subjects` - Subject management
- `/rooms` - Room management
- `/rules` - Constraint rules
- `/timetable` - Timetable editor
- `/reports` - Analytics & reports
- `/publish` - Share & embed

## 💾 Data Storage

All data is stored in browser localStorage:

- `edu_timetable_auth` - User session
- `edu_timetable_users` - User accounts
- `edu_timetable_teachers` - Teachers
- `edu_timetable_subjects` - Subjects
- `edu_timetable_classes` - Classes
- `edu_timetable_rooms` - Rooms
- `edu_timetable_timetable` - Timetable data

## 🎨 UI Components

Built with ShadCN/UI, including:
- Cards, Buttons, Inputs
- Dialogs and Modals
- Tables with pagination
- Tabs and Accordions
- Charts and Analytics widgets
- Form controls and validation
- Toast notifications
- Progress indicators

## 🚧 Features in Development

- [ ] Enhanced drag-and-drop for timetable cells
- [ ] Conflict detection and resolution
- [ ] Auto-generation algorithm
- [ ] Export to PDF/Excel (mock UI ready)
- [ ] Multi-school support
- [ ] Custom theme settings

## 📝 Notes

This is a **frontend-only prototype** designed to demonstrate the complete UX/UI flow of a SaaS timetable management system. All data is simulated using local storage - no backend API is required.

## 🤝 Contributing

This is a demonstration project. Feel free to fork and adapt for your needs.

## 📄 License

MIT License - feel free to use this code as inspiration for your projects.

---

Built with ❤️ using Vite, React, TypeScript, and TailwindCSS