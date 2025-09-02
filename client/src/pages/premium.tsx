import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { initializePaystack } from "@/lib/paystack";
import Navbar from "@/components/navbar";
import PremiumFeatures from "@/components/premium-features";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, CheckCircle, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import type { User } from "@shared/schema";

export default function Premium() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [upgrading, setUpgrading] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const handleUpgrade = async () => {
    if (!isAuthenticated || !user) {
      window.location.href = "/api/login";
      return;
    }

    const typedUser = user as User;

    setUpgrading(true);
    try {
      const paystack = await initializePaystack();
      
      paystack.newTransaction({
        key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || process.env.PAYSTACK_PUBLIC_KEY || "pk_test_placeholder",
        email: typedUser.email || `user${typedUser.id}@immunitrackapp.com`,
        amount: 5000, // 50 KES in kobo (50 * 100)
        currency: "KES",
        ref: `immunitrack_${typedUser.id}_${Date.now()}`,
        callback: async (response: any) => {
          try {
            // Verify payment with backend
            await apiRequest("POST", "/api/premium/upgrade", {
              paymentReference: response.reference
            });
            
            toast({
              title: "Welcome to Premium! 🎉",
              description: "You now have access to all premium features. Enjoy automatic reminders and multi-child tracking!",
            });
            
            // Refresh page to update user status
            window.location.reload();
          } catch (error) {
            if (isUnauthorizedError(error)) {
              toast({
                title: "Unauthorized",
                description: "You are logged out. Logging in again...",
                variant: "destructive",
              });
              setTimeout(() => {
                window.location.href = "/api/login";
              }, 500);
              return;
            }
            
            toast({
              title: "Payment Error",
              description: "Payment was successful but failed to activate premium. Please contact support.",
              variant: "destructive",
            });
          }
          setUpgrading(false);
        },
        onClose: () => {
          setUpgrading(false);
        }
      });
    } catch (error) {
      console.error("Payment initialization error:", error);
      toast({
        title: "Payment Error",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive",
      });
      setUpgrading(false);
    }
  };

  if (isLoading || !isAuthenticated) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>;
  }

  const typedUser = user as User;

  // If already premium, show success page
  if (typedUser?.isPremium) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
                <Crown className="w-10 h-10 text-primary-foreground" />
              </div>
              
              <h1 className="text-3xl font-bold text-foreground mb-4">
                You're Already Premium! 🎉
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Thank you for supporting ImmuniTrack! You have access to all premium features including 
                automatic reminders, multi-child tracking, and priority support.
              </p>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="text-center">
                  <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-6 h-6 text-success" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">Smart Reminders</h3>
                  <p className="text-sm text-muted-foreground">Active & working</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-6 h-6 text-success" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">Multiple Children</h3>
                  <p className="text-sm text-muted-foreground">Unlimited profiles</p>
                </div>
                
                <div className="text-center">
                  <div className="w-12 h-12 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-6 h-6 text-success" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">Auto Scheduling</h3>
                  <p className="text-sm text-muted-foreground">Dates calculated automatically</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/children">
                  <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-manage-children-premium">
                    Manage Your Children
                  </Button>
                </Link>
                <Link href="/community">
                  <Button variant="outline" size="lg" data-testid="button-community-premium">
                    Join Community
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm mb-6">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Home
            </Button>
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-foreground font-medium">Premium Upgrade</span>
        </div>

        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="hero-gradient rounded-2xl p-12 mb-8">
            <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
              Upgrade to <span className="text-primary">Premium</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Get the most out of ImmuniTrack with smart reminders, automatic scheduling, 
              and support for multiple children - all for just 50 KES, one time.
            </p>
            
            <div className="flex justify-center mb-8">
              <img 
                src="https://images.unsplash.com/photo-1544027993-37dbfe43562a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400" 
                alt="Happy family with multiple children" 
                className="rounded-xl shadow-lg max-w-md w-full object-cover"
                data-testid="img-premium-family"
              />
            </div>
          </div>
        </div>

        {/* Premium Features Component */}
        <PremiumFeatures onUpgrade={handleUpgrade} isLoading={upgrading} />

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-8">
            Frequently Asked Questions
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-2">Is this a one-time payment?</h3>
                <p className="text-sm text-muted-foreground">
                  Yes! Pay 50 KES once and enjoy premium features forever. No monthly subscriptions or hidden fees.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-2">How do the reminders work?</h3>
                <p className="text-sm text-muted-foreground">
                  You'll get SMS notifications 3 days before each vaccination is due, with automatic date calculations based on KEPI guidelines.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-2">Can I track multiple children?</h3>
                <p className="text-sm text-muted-foreground">
                  Premium users can add unlimited children to their account and track each child's vaccination schedule separately.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-2">Is my payment secure?</h3>
                <p className="text-sm text-muted-foreground">
                  Yes! We use Paystack, Kenya's most trusted payment platform, to handle all transactions securely.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
