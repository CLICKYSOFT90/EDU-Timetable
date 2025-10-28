import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getSession, updateSubscription } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Check } from "lucide-react";

const Packages = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const session = getSession();
      if (!session) {
        navigate("/auth");
      } else {
        setUserId(session.user.id);
      }
    };
    getUser();
  }, [navigate]);

  const packages = [
    {
      id: "3_months",
      name: "3 Months",
      price: "$29",
      duration: "3 months",
      features: [
        "Full timetable generation",
        "Manual editing tools",
        "Export to Excel/Web",
        "Email support",
      ],
    },
    {
      id: "6_months",
      name: "6 Months",
      price: "$49",
      duration: "6 months",
      features: [
        "All 3-month features",
        "Priority support",
        "Advanced constraints",
        "Multi-campus support",
        "Save 15%",
      ],
      popular: true,
    },
    {
      id: "12_months",
      name: "Annual",
      price: "$89",
      duration: "12 months",
      features: [
        "All 6-month features",
        "24/7 priority support",
        "Custom integrations",
        "Dedicated account manager",
        "Save 25%",
      ],
    },
  ];

  const handleSubscribe = async (packageType: string) => {
    if (!userId) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please log in first",
      });
      return;
    }

    setLoading(packageType);

    try {
      updateSubscription(packageType);

      toast({
        title: "Subscription Activated!",
        description: "Your subscription has been successfully activated.",
      });

      navigate("/dashboard");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Subscription Failed",
        description: error.message,
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-muted-foreground text-lg">
            Select the subscription package that best fits your needs
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <Card
              key={pkg.id}
              className={`relative ${
                pkg.popular ? "border-primary shadow-lg scale-105" : ""
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                    Most Popular
                  </span>
                </div>
              )}
              
              <CardHeader>
                <CardTitle className="text-2xl">{pkg.name}</CardTitle>
                <CardDescription>{pkg.duration}</CardDescription>
                <div className="mt-4">
                  <span className="text-4xl font-bold">{pkg.price}</span>
                </div>
              </CardHeader>
              
              <CardContent>
                <ul className="space-y-3">
                  {pkg.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={() => handleSubscribe(pkg.id)}
                  disabled={loading !== null}
                  variant={pkg.popular ? "default" : "outline"}
                >
                  {loading === pkg.id ? "Processing..." : "Subscribe Now"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Packages;