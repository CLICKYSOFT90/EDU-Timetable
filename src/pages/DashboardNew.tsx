import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, GraduationCap, BookOpen, Building2, AlertCircle, TrendingUp, Calendar } from 'lucide-react';
import { useStore } from '@/lib/store';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { schoolData } = useStore();

  // Mock analytics data
  const stats = [
    { label: 'Total Teachers', value: '34', icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Active Classes', value: '18', icon: GraduationCap, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Subjects', value: '42', icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Rooms', value: '24', icon: Building2, color: 'text-orange-600', bg: 'bg-orange-100' },
    { label: 'Conflicts', value: '2', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-100' },
    { label: 'Utilization', value: '86%', icon: TrendingUp, color: 'text-teal-600', bg: 'bg-teal-100' },
  ];

  const quickActions = [
    { name: 'Onboarding', path: '/onboarding', icon: GraduationCap, description: 'Setup your school' },
    { name: 'Classes', path: '/classes', icon: GraduationCap, description: 'Manage classes' },
    { name: 'Teachers', path: '/teachers', icon: Users, description: 'Manage teachers' },
    { name: 'Subjects', path: '/subjects', icon: BookOpen, description: 'Manage subjects' },
    { name: 'Rooms', path: '/rooms', icon: Building2, description: 'Manage rooms' },
    { name: 'Rules', path: '/rules', icon: AlertCircle, description: 'Set constraints' },
    { name: 'Timetable', path: '/timetable', icon: Calendar, description: 'View & edit timetable' },
    { name: 'Reports', path: '/reports', icon: TrendingUp, description: 'View analytics' },
    { name: 'Publish', path: '/publish', icon: Calendar, description: 'Share timetable' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome to EduTimetable Cloud
          {schoolData && ` - ${schoolData.name}`}
        </p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                  <div className={`p-3 rounded-full ${stat.bg}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Access</CardTitle>
          <CardDescription>Navigate to key sections</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Card
                  key={action.name}
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => navigate(action.path)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{action.name}</h3>
                        <p className="text-sm text-muted-foreground">{action.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;

