import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Users, BookOpen, Building2, Settings, FileSpreadsheet, Eye, LogOut, ClipboardList } from "lucide-react";
import { signOut } from "@/lib/auth";
import { toast } from "sonner";

const Dashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    toast.success("Logged out successfully");
    navigate("/auth");
  };

  const sections = [
    {
      title: "Setup & Configuration",
      items: [
        { name: "Teachers", icon: Users, path: "/teachers", description: "Manage teacher profiles and availability" },
        { name: "Classes & Groups", icon: BookOpen, path: "/classes", description: "Define classes and group splits" },
        { name: "Rooms & Buildings", icon: Building2, path: "/rooms", description: "Configure classrooms and locations" },
        { name: "Subjects", icon: Calendar, path: "/subjects", description: "Define subjects and constraints" },
        { name: "Teaching Workload", icon: ClipboardList, path: "/workload", description: "Assign subjects to classes and teachers" },
        { name: "Constraints", icon: Settings, path: "/constraints", description: "Set scheduling rules" },
      ]
    },
    {
      title: "Timetable Operations",
      items: [
        { name: "Generate Timetable", icon: Calendar, path: "/generate", description: "Auto-generate optimal schedule" },
        { name: "View & Edit", icon: Eye, path: "/timetable", description: "View and manually adjust timetable" },
        { name: "Export", icon: FileSpreadsheet, path: "/export", description: "Export to Excel or publish online" },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">EduTimetable</h1>
            <p className="text-muted-foreground">School Timetable Management System</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {sections.map((section) => (
          <div key={section.title} className="mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-foreground">{section.title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.name} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate(item.path)}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Icon className="h-6 w-6 text-primary" />
                        </div>
                        <CardTitle>{item.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription>{item.description}</CardDescription>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
      </main>
    </div>
  );
};

export default Dashboard;
