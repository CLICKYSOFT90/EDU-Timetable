import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Download, FileSpreadsheet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const teacherWorkloadData = [
  { name: 'John Smith', lessons: 30, max: 30 },
  { name: 'Jane Doe', lessons: 25, max: 30 },
  { name: 'Mike Johnson', lessons: 28, max: 30 },
  { name: 'Sarah Williams', lessons: 20, max: 30 },
];

const roomUtilizationData = [
  { name: 'Lab A', used: 35, total: 40 },
  { name: 'Classroom 1', used: 38, total: 40 },
  { name: 'Gym', used: 20, total: 40 },
  { name: 'Lab B', used: 30, total: 40 },
];

const subjectDistributionData = [
  { name: 'Monday', count: 12 },
  { name: 'Tuesday', count: 14 },
  { name: 'Wednesday', count: 11 },
  { name: 'Thursday', count: 13 },
  { name: 'Friday', count: 10 },
];

const workloadPieData = [
  { name: 'Utilized', value: 85 },
  { name: 'Available', value: 15 },
];

export const Reports = () => {
  const handleExport = (type: string) => {
    toast.success(`${type} export started (Mock)`);
  };

  return (
    <div>
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Analytics Reports</CardTitle>
              <CardDescription>View detailed statistics and analytics</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => handleExport('Excel')} variant="outline">
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Export Excel
              </Button>
              <Button onClick={() => handleExport('PDF')}>
                <Download className="mr-2 h-4 w-4" />
                Export PDF
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="teacher">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="teacher">Teacher-wise</TabsTrigger>
          <TabsTrigger value="class">Class-wise</TabsTrigger>
          <TabsTrigger value="room">Room-wise</TabsTrigger>
        </TabsList>

        <TabsContent value="teacher" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Teacher Workload Distribution</CardTitle>
              <CardDescription>Weekly lesson allocation per teacher</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={teacherWorkloadData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="lessons" fill="#8884d8" name="Current Lessons" />
                  <Bar dataKey="max" fill="#82ca9d" name="Max Capacity" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Workload Utilization</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={workloadPieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {workloadPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="class" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Lesson Distribution by Day</CardTitle>
              <CardDescription>Number of lessons scheduled per day</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={subjectDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#00C49F" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="room" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Room Utilization</CardTitle>
              <CardDescription>Weekly usage across different rooms</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={roomUtilizationData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="used" fill="#FF8042" name="Used Periods" />
                  <Bar dataKey="total" fill="#FFBB28" name="Total Capacity" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
