import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Crown, 
  Bell, 
  Calendar, 
  Users, 
  Smartphone, 
  Zap, 
  CheckCircle,
  ArrowRight
} from "lucide-react";

interface PremiumFeaturesProps {
  onUpgrade: () => void;
  isLoading?: boolean;
}

export default function PremiumFeatures({ onUpgrade, isLoading }: PremiumFeaturesProps) {
  const features = [
    {
      icon: Bell,
      title: "Smart Notifications",
      description: "Get SMS and push reminders 3 days before each vaccination appointment",
      benefit: "Never miss an appointment again"
    },
    {
      icon: Calendar,
      title: "Auto Date Generation",
      description: "Automatically calculate all vaccination dates based on your child's birth date",
      benefit: "No manual date calculations needed"
    },
    {
      icon: Users,
      title: "Multiple Children",
      description: "Track vaccination schedules for all your children in one account",
      benefit: "Perfect for families with multiple kids"
    },
    {
      icon: Smartphone,
      title: "Priority Support",
      description: "Get faster responses to your questions and technical issues",
      benefit: "Help when you need it most"
    },
    {
      icon: Zap,
      title: "Advanced Analytics",
      description: "View detailed vaccination progress and health milestone tracking",
      benefit: "Better insights into your child's health"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-full mb-6">
          <Crown className="w-10 h-10 text-primary-foreground" />
        </div>
        <h2 className="text-3xl font-bold text-foreground mb-4">
          Unlock Premium Features
        </h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Take your child's health tracking to the next level with our premium features designed 
          specifically for busy Kenyan mothers.
        </p>
      </div>

      {/* Pricing Card */}
      <Card className="border-2 border-primary bg-primary/5 max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            <span className="text-4xl font-bold text-primary">50 KES</span>
            <div className="text-left">
              <div className="text-sm text-muted-foreground">one-time</div>
              <div className="text-sm text-muted-foreground">payment</div>
            </div>
          </div>
          <CardTitle className="text-primary">Lifetime Premium Access</CardTitle>
          <p className="text-sm text-muted-foreground">
            Cheaper than a single hospital visit!
          </p>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={onUpgrade}
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 mb-4"
            size="lg"
            data-testid="button-upgrade-premium-main"
          >
            {isLoading ? "Processing..." : "Upgrade Now"}
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            Secure payment via Paystack • No recurring charges
          </p>
        </CardContent>
      </Card>

      {/* Feature Comparison */}
      <div className="grid md:grid-cols-2 gap-8">
        {/* Free Features */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-success" />
              <span>Free Features</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-success mt-0.5" />
              <div>
                <p className="font-medium text-foreground">Community Access</p>
                <p className="text-sm text-muted-foreground">Connect with other mothers</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-success mt-0.5" />
              <div>
                <p className="font-medium text-foreground">KEPI Schedule</p>
                <p className="text-sm text-muted-foreground">View official vaccination timeline</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-success mt-0.5" />
              <div>
                <p className="font-medium text-foreground">Manual Entry</p>
                <p className="text-sm text-muted-foreground">Record vaccination dates manually</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-success mt-0.5" />
              <div>
                <p className="font-medium text-foreground">Single Child</p>
                <p className="text-sm text-muted-foreground">Track one child's health</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Premium Features */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-primary">
              <Crown className="w-5 h-5" />
              <span>Premium Features</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center mt-0.5">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{feature.title}</p>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                    <p className="text-xs text-primary font-medium mt-1">{feature.benefit}</p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Benefits Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="text-center">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-6 h-6 text-success" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Never Miss Again</h3>
            <p className="text-sm text-muted-foreground">
              Automated reminders ensure you never miss a vaccination appointment
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Save Time</h3>
            <p className="text-sm text-muted-foreground">
              No more manual calculations - dates are generated automatically
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardContent className="p-6">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-accent-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">Family Scale</h3>
            <p className="text-sm text-muted-foreground">
              Track multiple children without any additional cost
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Testimonial */}
      <Card className="bg-card">
        <CardContent className="p-8">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center">
              <span className="text-2xl">❤️</span>
            </div>
            <div className="flex-1">
              <p className="text-foreground italic mb-4">
                "The premium features saved me so much stress! With three kids, the automatic reminders 
                and scheduling made everything so much easier. Best 50 shillings I've ever spent!"
              </p>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary rounded-full"></div>
                <div>
                  <p className="font-semibold text-foreground">Mary Wanjiku</p>
                  <p className="text-sm text-muted-foreground">Mother of 3, Nairobi</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Final CTA */}
      <div className="text-center">
        <Button 
          onClick={onUpgrade}
          disabled={isLoading}
          size="lg"
          className="bg-primary text-primary-foreground hover:bg-primary/90 px-8"
          data-testid="button-upgrade-premium-final"
        >
          {isLoading ? "Processing Payment..." : (
            <>
              Upgrade for 50 KES
              <ArrowRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>
        <p className="text-sm text-muted-foreground mt-2">
          Join hundreds of mothers who trust ImmuniTrack Premium
        </p>
      </div>
    </div>
  );
}
