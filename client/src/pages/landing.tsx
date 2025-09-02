import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Shield, 
  Users, 
  Calendar, 
  Smartphone, 
  CheckCircle, 
  Star, 
  Menu, 
  X,
  Heart,
  Bell,
  Zap
} from "lucide-react";

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleGetStarted = () => {
    window.location.href = "/api/login";
  };

  const handleLearnMore = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">ImmuniTrack</span>
            </div>
            <div className="hidden md:flex items-center space-x-6">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#community" className="text-muted-foreground hover:text-foreground transition-colors">Community</a>
              <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
              <Button 
                onClick={handleGetStarted}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-get-started-nav"
              >
                Get Started
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
          
          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-border">
              <div className="flex flex-col space-y-4">
                <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
                <a href="#community" className="text-muted-foreground hover:text-foreground transition-colors">Community</a>
                <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
                <Button 
                  onClick={handleGetStarted}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 w-full"
                  data-testid="button-get-started-mobile"
                >
                  Get Started
                </Button>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-gradient py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h1 className="text-4xl lg:text-5xl font-bold text-foreground leading-tight">
                Keep Your Child's Vaccinations 
                <span className="text-primary"> on Track</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Never miss another vaccination with ImmuniTrack. Connect with other mothers, 
                track your child's immunization schedule based on Kenya's KEPI guidelines, 
                and get timely reminders - all in one app.
              </p>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-success rounded-full flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-success-foreground" />
                  </div>
                  <span className="text-foreground">Free community access and KEPI schedule</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-success rounded-full flex items-center justify-center">
                    <CheckCircle className="w-3 h-3 text-success-foreground" />
                  </div>
                  <span className="text-foreground">Premium reminders for only 50 KES</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleGetStarted}
                  size="lg"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 text-lg px-8"
                  data-testid="button-start-free"
                >
                  Start for Free
                </Button>
                <Button 
                  variant="outline"
                  size="lg"
                  onClick={handleLearnMore}
                  className="border-border text-foreground hover:bg-muted text-lg px-8"
                  data-testid="button-learn-more"
                >
                  Learn More
                </Button>
              </div>
            </div>
            <div className="lg:text-right">
              <img 
                src="https://images.unsplash.com/photo-1559715541-5daf8a0296d0?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600" 
                alt="Happy mother holding baby" 
                className="rounded-2xl shadow-2xl w-full max-w-md mx-auto lg:mx-0 object-cover"
                data-testid="img-hero-mother"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 lg:py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Everything You Need to Keep Your Child Healthy
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Start with our free features and upgrade to premium for automated reminders and multi-child tracking.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 mb-16">
            {/* Free Features */}
            <Card className="feature-card bg-background border border-border">
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-success rounded-full mb-4">
                    <Heart className="w-8 h-8 text-success-foreground" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Free Forever</h3>
                  <p className="text-muted-foreground">Get started with essential features at no cost</p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-success rounded-full flex items-center justify-center mt-0.5">
                      <CheckCircle className="w-3 h-3 text-success-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Community Access</h4>
                      <p className="text-sm text-muted-foreground">Connect with other mothers and share experiences</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-success rounded-full flex items-center justify-center mt-0.5">
                      <CheckCircle className="w-3 h-3 text-success-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">KEPI Schedule</h4>
                      <p className="text-sm text-muted-foreground">View Kenya's official vaccination timeline</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-success rounded-full flex items-center justify-center mt-0.5">
                      <CheckCircle className="w-3 h-3 text-success-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Manual Date Entry</h4>
                      <p className="text-sm text-muted-foreground">Record vaccination dates manually</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-success rounded-full flex items-center justify-center mt-0.5">
                      <CheckCircle className="w-3 h-3 text-success-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Single Child Profile</h4>
                      <p className="text-sm text-muted-foreground">Track one child's vaccination history</p>
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={handleGetStarted}
                  className="w-full mt-8 bg-success text-success-foreground hover:bg-success/90"
                  data-testid="button-start-free-card"
                >
                  Start Free
                </Button>
              </CardContent>
            </Card>

            {/* Premium Features */}
            <Card className="feature-card bg-background border-2 border-primary relative">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="premium-badge text-primary-foreground px-4 py-2 rounded-full text-sm font-semibold">
                  Most Popular
                </span>
              </div>
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
                    <Zap className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">Premium</h3>
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <span className="text-3xl font-bold text-primary">50 KES</span>
                    <span className="text-muted-foreground">one-time</span>
                  </div>
                  <p className="text-muted-foreground">Unlock automated features and multi-child support</p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center mt-0.5">
                      <CheckCircle className="w-3 h-3 text-primary-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Smart Notifications</h4>
                      <p className="text-sm text-muted-foreground">SMS and push reminders before appointments</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center mt-0.5">
                      <CheckCircle className="w-3 h-3 text-primary-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Auto Date Generation</h4>
                      <p className="text-sm text-muted-foreground">Automatic scheduling based on birth date</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center mt-0.5">
                      <CheckCircle className="w-3 h-3 text-primary-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Multiple Children</h4>
                      <p className="text-sm text-muted-foreground">Track all your children in one account</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center mt-0.5">
                      <CheckCircle className="w-3 h-3 text-primary-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">Priority Support</h4>
                      <p className="text-sm text-muted-foreground">Get help faster when you need it</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center mt-0.5">
                      <CheckCircle className="w-3 h-3 text-primary-foreground" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">All Free Features</h4>
                      <p className="text-sm text-muted-foreground">Plus everything from the free plan</p>
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={handleGetStarted}
                  className="w-full mt-8 bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-upgrade-premium"
                >
                  Upgrade to Premium
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Community Preview Section */}
      <section id="community" className="py-16 lg:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <img 
                src="https://images.unsplash.com/photo-1554151228-14d9def656e4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Mother reading with child" 
                className="rounded-2xl shadow-lg w-full object-cover"
                data-testid="img-community-mother"
              />
            </div>
            <div className="space-y-6">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
                Join a Supportive 
                <span className="text-primary"> Community</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Connect with other mothers across Kenya. Share experiences, ask questions, 
                and get support from experienced moms who understand your journey.
              </p>
              
              <div className="space-y-4">
                <Card className="bg-card border border-border">
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-accent rounded-full"></div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">Sarah M.</h4>
                        <p className="text-sm text-muted-foreground">
                          "Just took my baby for the 6-month vaccines. The nurses at Kenyatta were so helpful! 
                          Any tips for soothing after shots?"
                        </p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                          <span>2 hours ago</span>
                          <span>5 replies</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-card border border-border">
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-success rounded-full"></div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">Grace K.</h4>
                        <p className="text-sm text-muted-foreground">
                          "First-time mom here! When should I book the BCG vaccine appointment? 
                          The app says birth, but is there a grace period?"
                        </p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                          <span>5 hours ago</span>
                          <span>12 replies</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <Button 
                onClick={handleGetStarted}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-join-community"
              >
                Join the Community - It's Free!
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* App Preview Section */}
      <section className="py-16 lg:py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Available on Web and Mobile
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Access ImmuniTrack anywhere, anytime. Use our web app on your computer or download 
              our mobile app for on-the-go access.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 items-center">
            <div className="text-center md:text-right">
              <h3 className="text-xl font-bold text-foreground mb-3">Web Application</h3>
              <p className="text-muted-foreground mb-4">
                Full-featured web interface accessible from any browser
              </p>
              <Button 
                onClick={handleGetStarted}
                className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
                data-testid="button-web-app"
              >
                Open Web App
              </Button>
            </div>
            
            <div className="text-center">
              <img 
                src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=600" 
                alt="Mobile app interface" 
                className="rounded-3xl shadow-2xl max-w-xs mx-auto object-cover"
                data-testid="img-mobile-app"
              />
            </div>
            
            <div className="text-center md:text-left">
              <h3 className="text-xl font-bold text-foreground mb-3">Mobile App</h3>
              <p className="text-muted-foreground mb-4">
                Download for iOS and Android with push notifications
              </p>
              <div className="space-y-2">
                <Button 
                  className="w-full bg-foreground text-background hover:bg-foreground/90"
                  data-testid="button-download-android"
                >
                  Download for Android
                </Button>
                <Button 
                  variant="outline"
                  className="w-full border-border text-foreground hover:bg-muted"
                  data-testid="button-download-ios"
                >
                  Download for iOS
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 lg:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Trusted by Mothers Across Kenya
            </h2>
            <p className="text-lg text-muted-foreground">
              See what other mothers are saying about ImmuniTrack
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="bg-card border border-border">
              <CardContent className="p-6">
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4">
                  "ImmuniTrack saved me from missing my daughter's 9-month vaccines. The premium reminders 
                  are worth every shilling. As a working mom, I needed this!"
                </p>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-accent rounded-full"></div>
                  <div>
                    <h4 className="font-semibold text-foreground">Mary Wanjiku</h4>
                    <p className="text-sm text-muted-foreground">Nairobi</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="p-6">
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4">
                  "Managing three kids' vaccinations was overwhelming. With ImmuniTrack premium, 
                  I never miss an appointment. The auto-scheduling is a lifesaver!"
                </p>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary rounded-full"></div>
                  <div>
                    <h4 className="font-semibold text-foreground">Faith Kiprotich</h4>
                    <p className="text-sm text-muted-foreground">Mombasa</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Ready to Keep Your Child's Health on Track?
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Join thousands of Kenyan mothers who trust ImmuniTrack. Start with our free features today 
            and upgrade to premium for just 50 KES when you're ready.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={handleGetStarted}
              size="lg"
              className="bg-card text-primary hover:bg-card/90 text-lg px-8"
              data-testid="button-final-signup"
            >
              Start Free Today
            </Button>
            <Button 
              variant="outline"
              size="lg"
              onClick={handleLearnMore}
              className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 text-lg px-8"
              data-testid="button-learn-more-cta"
            >
              Learn More
            </Button>
          </div>
          <p className="text-sm text-primary-foreground/75 mt-6">
            No credit card required for free features • Upgrade anytime • Secure Paystack payments
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <Shield className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold">ImmuniTrack</span>
              </div>
              <p className="text-background/75 mb-4 max-w-md">
                Helping Kenyan mothers keep their children's vaccinations on track with community support 
                and smart reminders based on KEPI guidelines.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-background/75">
                <li><a href="#features" className="hover:text-background transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-background transition-colors">Pricing</a></li>
                <li><a href="#community" className="hover:text-background transition-colors">Community</a></li>
                <li><a href="#" className="hover:text-background transition-colors">KEPI Schedule</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-background/75">
                <li><a href="#" className="hover:text-background transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-background transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-background transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-background transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-background/20 mt-8 pt-8 text-center text-background/60">
            <p>&copy; 2024 ImmuniTrack. Made with ❤️ for Kenyan families.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
