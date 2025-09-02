import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertChildSchema, insertVaccinationSchema, insertCommunityPostSchema, insertCommunityReplySchema, insertNotificationSettingsSchema } from "@shared/schema";
import { generateKEPISchedule } from "../client/src/lib/kepi-schedule";

export async function registerRoutes(app: Express): Promise<Server> {
  // Enable CORS for all origins
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });

  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Children routes
  app.get('/api/children', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Free users can only have one child
      if (!user?.isPremium) {
        const children = await storage.getUserChildren(userId);
        if (children.length > 1) {
          res.json([children[0]]); // Return only first child for free users
        } else {
          res.json(children);
        }
      } else {
        const children = await storage.getUserChildren(userId);
        res.json(children);
      }
    } catch (error) {
      console.error("Error fetching children:", error);
      res.status(500).json({ message: "Failed to fetch children" });
    }
  });

  app.get('/api/children/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const child = await storage.getChild(id);
      
      if (!child) {
        return res.status(404).json({ message: "Child not found" });
      }

      // Verify ownership
      if (child.parentId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(child);
    } catch (error) {
      console.error("Error fetching child:", error);
      res.status(500).json({ message: "Failed to fetch child" });
    }
  });

  app.post('/api/children', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if free user already has a child
      if (!user?.isPremium) {
        const existingChildren = await storage.getUserChildren(userId);
        if (existingChildren.length >= 1) {
          return res.status(403).json({ message: "Free users can only have one child. Upgrade to premium for multiple children." });
        }
      }

      const childData = insertChildSchema.parse({ ...req.body, parentId: userId });
      const child = await storage.createChild(childData);

      // Auto-generate vaccination schedule if premium user
      if (user?.isPremium) {
        const schedule = generateKEPISchedule(new Date(child.birthDate));
        for (const vaccine of schedule) {
          await storage.createVaccination({
            childId: child.id,
            vaccineType: vaccine.name,
            scheduledDate: vaccine.date.toISOString().split('T')[0],
          });
        }
      }

      res.json(child);
    } catch (error) {
      console.error("Error creating child:", error);
      res.status(500).json({ message: "Failed to create child" });
    }
  });

  app.put('/api/children/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = insertChildSchema.partial().parse(req.body);
      
      // Verify ownership first
      const existingChild = await storage.getChild(id);
      if (!existingChild || existingChild.parentId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      const child = await storage.updateChild(id, updates);
      res.json(child);
    } catch (error) {
      console.error("Error updating child:", error);
      res.status(500).json({ message: "Failed to update child" });
    }
  });

  // Vaccination routes
  app.post('/api/vaccinations', isAuthenticated, async (req: any, res) => {
    try {
      const vaccinationData = insertVaccinationSchema.parse(req.body);
      
      // Verify child ownership
      const child = await storage.getChild(vaccinationData.childId);
      if (!child || child.parentId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      const vaccination = await storage.createVaccination(vaccinationData);
      res.json(vaccination);
    } catch (error) {
      console.error("Error creating vaccination:", error);
      res.status(500).json({ message: "Failed to create vaccination record" });
    }
  });

  app.put('/api/vaccinations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = insertVaccinationSchema.partial().parse(req.body);
      
      // Verify ownership through child
      const [existingVaccination] = await db
        .select({ vaccination: vaccinations, child: children })
        .from(vaccinations)
        .leftJoin(children, eq(vaccinations.childId, children.id))
        .where(eq(vaccinations.id, id));

      if (!existingVaccination?.child || existingVaccination.child.parentId !== req.user.claims.sub) {
        return res.status(403).json({ message: "Access denied" });
      }

      const vaccination = await storage.updateVaccination(id, updates);
      res.json(vaccination);
    } catch (error) {
      console.error("Error updating vaccination:", error);
      res.status(500).json({ message: "Failed to update vaccination record" });
    }
  });

  // Community routes
  app.get('/api/community/posts', async (req, res) => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 50);
      const offset = parseInt(req.query.offset as string) || 0;
      
      const posts = await storage.getCommunityPosts(limit, offset);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching community posts:", error);
      res.status(500).json({ message: "Failed to fetch community posts" });
    }
  });

  app.get('/api/community/posts/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const post = await storage.getCommunityPost(id);
      
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      res.json(post);
    } catch (error) {
      console.error("Error fetching community post:", error);
      res.status(500).json({ message: "Failed to fetch community post" });
    }
  });

  app.post('/api/community/posts', isAuthenticated, async (req: any, res) => {
    try {
      const postData = insertCommunityPostSchema.parse({ ...req.body, authorId: req.user.claims.sub });
      const post = await storage.createCommunityPost(postData);
      res.json(post);
    } catch (error) {
      console.error("Error creating community post:", error);
      res.status(500).json({ message: "Failed to create community post" });
    }
  });

  app.post('/api/community/posts/:id/replies', isAuthenticated, async (req: any, res) => {
    try {
      const { id: postId } = req.params;
      const replyData = insertCommunityReplySchema.parse({ 
        ...req.body, 
        postId, 
        authorId: req.user.claims.sub 
      });
      
      const reply = await storage.createCommunityReply(replyData);
      res.json(reply);
    } catch (error) {
      console.error("Error creating community reply:", error);
      res.status(500).json({ message: "Failed to create reply" });
    }
  });

  // KEPI schedule route
  app.get('/api/kepi-schedule', async (req, res) => {
    try {
      const birthDate = req.query.birthDate as string;
      if (!birthDate) {
        return res.status(400).json({ message: "Birth date is required" });
      }

      const schedule = generateKEPISchedule(new Date(birthDate));
      res.json(schedule);
    } catch (error) {
      console.error("Error generating KEPI schedule:", error);
      res.status(500).json({ message: "Failed to generate vaccination schedule" });
    }
  });

  // Premium upgrade route
  app.post('/api/premium/upgrade', isAuthenticated, async (req: any, res) => {
    try {
      const { paymentReference } = req.body;
      
      if (!paymentReference) {
        return res.status(400).json({ message: "Payment reference is required" });
      }

      // In production, verify payment with Paystack here
      // For now, we'll trust the frontend payment verification
      
      await storage.updateUserPremiumStatus(req.user.claims.sub, true, paymentReference);
      
      res.json({ message: "Premium upgrade successful" });
    } catch (error) {
      console.error("Error upgrading to premium:", error);
      res.status(500).json({ message: "Failed to upgrade to premium" });
    }
  });

  // Notification settings routes
  app.get('/api/notifications/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const settings = await storage.getUserNotificationSettings(userId);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching notification settings:", error);
      res.status(500).json({ message: "Failed to fetch notification settings" });
    }
  });

  app.post('/api/notifications/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const settingsData = insertNotificationSettingsSchema.parse({ ...req.body, userId });
      const settings = await storage.upsertNotificationSettings(settingsData);
      res.json(settings);
    } catch (error) {
      console.error("Error updating notification settings:", error);
      res.status(500).json({ message: "Failed to update notification settings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
