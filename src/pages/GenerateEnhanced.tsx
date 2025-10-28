import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Play, RotateCcw, AlertCircle, CheckCircle, TrendingUp, Users, Building, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { generateTimetable } from '@/lib/timetableGenerator';
import { saveVersion, getVersions, deleteVersion, type TimetableVersion } from '@/lib/versionManager';
import { getTeachers, getClasses, getSubjects, getRooms } from '@/lib/dataStorage';

export const Generate = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [versions, setVersions] = useState<TimetableVersion[]>([]);
  const [latestVersion, setLatestVersion] = useState<TimetableVersion | null>(null);

  useEffect(() => {
    loadVersions();
  }, []);

  const loadVersions = () => {
    const versions = getVersions();
    setVersions(versions);
    setLatestVersion(versions[0] || null);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setProgress(0);
    setStatus('Initializing...');

    try {
      const result = await generateTimetable((prog, stat) => {
        setProgress(prog);
        setStatus(stat);
      });

      // Save as new version
      const version = saveVersion(result.timetable, result.conflicts, result.stats);
      
      loadVersions();
      
      toast.success(`Timetable generated! Version ${version.version} created with ${result.conflicts.length} conflicts.`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate timetable');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteVersion = (id: string) => {
    if (deleteVersion(id)) {
      loadVersions();
      toast.success('Version deleted');
    }
  };

  const teachers = getTeachers();
  const classes = getClasses();
  const subjects = getSubjects();
  const rooms = getRooms();

  return (
    <div>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Automatic Timetable Generation</CardTitle>
          <CardDescription>Generate optimized timetables with constraint validation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Users className="h-4 w-4 text-muted-foreground" />
                <div className="text-sm text-muted-foreground">Teachers</div>
              </div>
              <div className="text-2xl font-bold">{teachers.length}</div>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
                <div className="text-sm text-muted-foreground">Classes</div>
              </div>
              <div className="text-2xl font-bold">{classes.length}</div>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Building className="h-4 w-4 text-muted-foreground" />
                <div className="text-sm text-muted-foreground">Rooms</div>
              </div>
              <div className="text-2xl font-bold">{rooms.length}</div>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
                <div className="text-sm text-muted-foreground">Subjects</div>
              </div>
              <div className="text-2xl font-bold">{subjects.length}</div>
            </div>
          </div>

          {/* Generation Progress */}
          {isGenerating && (
            <div className="space-y-4">
              <Progress value={progress} className="h-3" />
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">{status}</p>
                <p className="text-xs text-muted-foreground">{progress}% complete</p>
              </div>
            </div>
          )}

          {/* Latest Generation Results */}
          {latestVersion && !isGenerating && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="flex items-center justify-between">
                  <span>
                    Latest: <strong>{latestVersion.name}</strong> - {latestVersion.stats.filledSlots} slots, {latestVersion.conflicts.length} conflicts
                  </span>
                  <div className="flex gap-2">
                    <Badge variant={latestVersion.conflicts.length > 0 ? 'destructive' : 'default'}>
                      {latestVersion.conflicts.length} Conflicts
                    </Badge>
                    <Badge variant="outline">
                      {latestVersion.stats.freeSlots} Free Slots
                    </Badge>
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button size="lg" onClick={handleGenerate} disabled={isGenerating} className="flex-1">
              {isGenerating ? (
                <>
                  <RotateCcw className="mr-2 h-5 w-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-5 w-5" />
                  {latestVersion ? 'Generate New Version' : 'Generate Timetable'}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Version History */}
      {versions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Versions</CardTitle>
            <CardDescription>Previous timetable generations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {versions.map((version) => (
                <div key={version.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge>{version.name}</Badge>
                    <div className="text-sm">
                      <div>{version.stats.filledSlots} slots filled</div>
                      <div className="text-muted-foreground">
                        {new Date(version.createdAt).toLocaleDateString()} {new Date(version.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={version.conflicts.length > 0 ? 'destructive' : 'default'}>
                      {version.conflicts.length} conflicts
                    </Badge>
                    {version.id !== latestVersion?.id && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteVersion(version.id)}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Generate;

