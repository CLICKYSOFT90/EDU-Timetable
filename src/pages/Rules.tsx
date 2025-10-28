import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface Rule {
  id: string;
  type: string;
  subject1?: string;
  subject2?: string;
  action: 'allow' | 'prohibit';
  status: 'valid' | 'conflict';
}

export const Rules = () => {
  const [rules, setRules] = useState<Rule[]>([
    { id: '1', type: 'Subject after Subject', subject1: 'Math', subject2: 'PE', action: 'allow', status: 'valid' },
    { id: '2', type: 'Teacher Availability', subject1: 'Physics', action: 'prohibit', status: 'valid' },
  ]);

  const [ruleType, setRuleType] = useState('');
  const [subject1, setSubject1] = useState('');
  const [subject2, setSubject2] = useState('');
  const [action, setAction] = useState<'allow' | 'prohibit'>('allow');

  const handleAddRule = () => {
    if (!ruleType || !subject1) {
      toast.error('Please fill in all required fields');
      return;
    }

    const newRule: Rule = {
      id: `rule_${Date.now()}`,
      type: ruleType,
      subject1,
      subject2,
      action,
      status: Math.random() > 0.5 ? 'valid' : 'conflict', // Mock status
    };

    setRules([...rules, newRule]);
    toast.success('Rule added successfully');
    setRuleType('');
    setSubject1('');
    setSubject2('');
  };

  const handleDeleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
    toast.success('Rule deleted');
  };

  return (
    <div>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Rule Builder</CardTitle>
          <CardDescription>Define constraints for your timetable</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Constraint Type</Label>
              <Select value={ruleType} onValueChange={setRuleType}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Subject after Subject">Subject after Subject</SelectItem>
                  <SelectItem value="Subject not on Day">Subject not on Day</SelectItem>
                  <SelectItem value="Teacher Availability">Teacher Availability</SelectItem>
                  <SelectItem value="Room Type Required">Room Type Required</SelectItem>
                  <SelectItem value="Period Range">Period Range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>First Subject</Label>
              <Input
                className="mt-2"
                placeholder="e.g., Math"
                value={subject1}
                onChange={(e) => setSubject1(e.target.value)}
              />
            </div>

            {(ruleType === 'Subject after Subject' || ruleType === 'Subject not on Day') && (
              <div>
                <Label>Second Subject</Label>
                <Input
                  className="mt-2"
                  placeholder="e.g., PE"
                  value={subject2}
                  onChange={(e) => setSubject2(e.target.value)}
                />
              </div>
            )}

            <div className="flex items-end">
              <Select value={action} onValueChange={(val: any) => setAction(val)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="allow">Allow</SelectItem>
                  <SelectItem value="prohibit">Prohibit</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button onClick={handleAddRule} className="mt-4">
            Add Rule
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Rules</CardTitle>
          <CardDescription>{rules.length} rules configured</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rules.map((rule) => (
              <Card key={rule.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{rule.type}</h4>
                        <Badge variant={rule.status === 'valid' ? 'default' : 'destructive'}>
                          {rule.status === 'valid' ? '✓ Valid' : '⚠ Conflict'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {rule.subject1}
                        {rule.subject2 && ` → ${rule.subject2}`}
                      </p>
                      <p className="text-sm font-medium mt-1 capitalize">{rule.action}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteRule(rule.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
