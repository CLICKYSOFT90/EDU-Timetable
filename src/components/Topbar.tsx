import { PanelLeftOpen } from 'lucide-react';
import { Button } from './ui/button';
import { useStore } from '@/lib/store';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Avatar, AvatarFallback } from './ui/avatar';

interface TopbarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const Topbar = ({ sidebarOpen, setSidebarOpen }: TopbarProps) => {
  const { currentRole, setCurrentRole, user, schoolData } = useStore();

  return (
    <header className="sticky top-0 z-30 h-14 border-b bg-card">
      <div className="flex h-full items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden"
          >
            <PanelLeftOpen className="h-5 w-5" />
          </Button>
          {schoolData && (
            <div className="hidden md:block">
              <h2 className="font-semibold">{schoolData.name}</h2>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {/* Role switcher */}
          <Select value={currentRole} onValueChange={(value: any) => setCurrentRole(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Admin">Admin</SelectItem>
              <SelectItem value="Scheduler">Scheduler</SelectItem>
              <SelectItem value="Teacher">Teacher</SelectItem>
              <SelectItem value="Viewer">Viewer</SelectItem>
            </SelectContent>
          </Select>

          {/* User info */}
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>
                {user?.fullName?.split(' ').map(n => n[0]).join('') || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block">
              <p className="text-sm font-medium">{user?.fullName || 'User'}</p>
              <p className="text-xs text-muted-foreground">{user?.email || 'user@school.com'}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
