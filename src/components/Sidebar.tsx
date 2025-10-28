import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Building2,
  Settings,
  Calendar,
  FileText,
  Upload,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  UserCog,
} from 'lucide-react';
import { Button } from './ui/button';
import { useStore } from '@/lib/store';
import { signOut } from '@/lib/auth';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const Sidebar = ({ open, setOpen }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentRole } = useStore();

  const handleLogout = () => {
    signOut();
    toast.success('Logged out successfully');
    navigate('/auth');
  };

  // Role-based menu visibility
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: GraduationCap, label: 'Onboarding', path: '/onboarding' },
    { icon: BookOpen, label: 'Classes', path: '/classes' },
    { icon: Users, label: 'Teachers', path: '/teachers' },
    { icon: BookOpen, label: 'Subjects', path: '/subjects' },
    { icon: Building2, label: 'Rooms', path: '/rooms' },
    { icon: Settings, label: 'Rules', path: '/rules' },
    { icon: Calendar, label: 'Timetable', path: '/timetable' },
    { icon: FileText, label: 'Reports', path: '/reports' },
    { icon: Upload, label: 'Publish', path: '/publish' },
  ];

  const visibleItems = menuItems.filter((item) => {
    // Admin and Scheduler see everything
    if (['Admin', 'Scheduler'].includes(currentRole)) return true;
    // Teacher sees limited items
    if (currentRole === 'Teacher') {
      return ['Onboarding', 'Classes', 'Teachers', 'Subjects', 'Rooms', 'Timetable'].includes(item.label);
    }
    // Viewer sees read-only items
    if (currentRole === 'Viewer') {
      return ['Onboarding', 'Classes', 'Teachers', 'Subjects', 'Rooms', 'Timetable', 'Reports'].includes(item.label);
    }
    return true;
  });

  return (
    <>
      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-screen transition-transform',
          open ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0'
        )}
      >
        <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
          {/* Logo */}
          <div className="flex h-14 items-center justify-between px-4 border-b border-sidebar-border">
            <div className="flex items-center gap-2">
              <Calendar className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg">EduTimetable</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setOpen(false)}
            >
              <PanelLeftClose className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'hover:bg-sidebar-accent/50'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User section */}
          <div className="border-t border-sidebar-border p-3 space-y-2">
            {/* Role selector */}
            <div className="px-3 py-2 bg-sidebar-accent/30 rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                <UserCog className="h-4 w-4" />
                <span className="font-medium">Role: {currentRole}</span>
              </div>
            </div>

            {/* Logout */}
            <Button
              variant="ghost"
              className="w-full justify-start gap-3"
              onClick={handleLogout}
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
};
