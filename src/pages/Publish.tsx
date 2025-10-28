import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CheckCircle2, Copy, ExternalLink, Code, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { useStore } from '@/lib/store';

export const Publish = () => {
  const { schoolData } = useStore();
  const [isPublished, setIsPublished] = useState(false);
  const [schoolUrl, setSchoolUrl] = useState(
    schoolData?.name ? schoolData.name.toLowerCase().replace(/\s+/g, '') : 'myschool'
  );

  const publicUrl = `https://${schoolUrl}.timetabler.io`;
  const embedCode = `<iframe src="${publicUrl}" width="100%" height="600" frameborder="0"></iframe>`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(publicUrl);
    toast.success('URL copied to clipboard');
  };

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedCode);
    toast.success('Embed code copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Public Microsite Preview</CardTitle>
          <CardDescription>Share your timetable with students and teachers</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="school-url">Public URL</Label>
              <div className="flex gap-2 mt-2">
                <div className="flex-1 flex items-center gap-2 px-3 py-2 border rounded-lg bg-muted">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <Input
                    id="school-url"
                    value={schoolUrl}
                    onChange={(e) => setSchoolUrl(e.target.value)}
                    className="border-0 bg-transparent p-0"
                  />
                  <span className="text-muted-foreground">.timetabler.io</span>
                </div>
                <Button onClick={handleCopyUrl} variant="outline">
                  <Copy className="mr-2 h-4 w-4" />
                  Copy
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="publish-toggle">Public Access</Label>
                <p className="text-sm text-muted-foreground">
                  {isPublished ? 'Anyone with the link can view' : 'Timetable is private'}
                </p>
              </div>
              <Switch
                id="publish-toggle"
                checked={isPublished}
                onCheckedChange={setIsPublished}
              />
            </div>

            {isPublished && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium text-green-900">Timetable is now public</p>
                  <p className="text-sm text-green-700 mt-1">
                    Share this link: <a href={publicUrl} target="_blank" rel="noopener noreferrer" className="underline">{publicUrl}</a>
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Embed Widget</CardTitle>
          <CardDescription>Embed the timetable in your school website</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative">
              <textarea
                readOnly
                value={embedCode}
                className="w-full p-3 bg-muted rounded-lg font-mono text-sm"
                rows={3}
              />
            </div>
            <Button onClick={handleCopyEmbed} variant="outline">
              <Copy className="mr-2 h-4 w-4" />
              Copy Embed Code
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardDescription>How your timetable will look to viewers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center bg-muted/30">
            <ExternalLink className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">Timetable Preview</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Your timetable will be displayed here when published
            </p>
            {isPublished && (
              <Button onClick={() => window.open(publicUrl, '_blank')}>
                <ExternalLink className="mr-2 h-4 w-4" />
                Open Public Site
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
