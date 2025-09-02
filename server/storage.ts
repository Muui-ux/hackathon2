import {
  users,
  children,
  vaccinations,
  communityPosts,
  communityReplies,
  notificationSettings,
  type User,
  type UpsertUser,
  type Child,
  type InsertChild,
  type Vaccination,
  type InsertVaccination,
  type CommunityPost,
  type InsertCommunityPost,
  type CommunityReply,
  type InsertCommunityReply,
  type NotificationSettings,
  type InsertNotificationSettings,
  type CommunityPostWithAuthor,
  type ChildWithVaccinations,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, or } from "drizzle-orm";

export interface IStorage {
  // User operations - required for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserPremiumStatus(userId: string, isPremium: boolean, paymentReference?: string): Promise<void>;
  
  // Children operations
  getUserChildren(userId: string): Promise<Child[]>;
  getChild(childId: string): Promise<ChildWithVaccinations | undefined>;
  createChild(child: InsertChild): Promise<Child>;
  updateChild(childId: string, updates: Partial<InsertChild>): Promise<Child | undefined>;
  deleteChild(childId: string): Promise<void>;
  
  // Vaccination operations
  getChildVaccinations(childId: string): Promise<Vaccination[]>;
  createVaccination(vaccination: InsertVaccination): Promise<Vaccination>;
  updateVaccination(vaccinationId: string, updates: Partial<InsertVaccination>): Promise<Vaccination | undefined>;
  deleteVaccination(vaccinationId: string): Promise<void>;
  
  // Community operations
  getCommunityPosts(limit?: number, offset?: number): Promise<CommunityPostWithAuthor[]>;
  getCommunityPost(postId: string): Promise<CommunityPostWithAuthor | undefined>;
  createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost>;
  createCommunityReply(reply: InsertCommunityReply): Promise<CommunityReply>;
  incrementReplyCount(postId: string): Promise<void>;
  
  // Notification settings
  getUserNotificationSettings(userId: string): Promise<NotificationSettings | undefined>;
  upsertNotificationSettings(settings: InsertNotificationSettings): Promise<NotificationSettings>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserPremiumStatus(userId: string, isPremium: boolean, paymentReference?: string): Promise<void> {
    await db
      .update(users)
      .set({
        isPremium,
        premiumExpiresAt: isPremium ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) : null, // 1 year
        paymentReference,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  // Children operations
  async getUserChildren(userId: string): Promise<Child[]> {
    return await db.select().from(children).where(eq(children.parentId, userId)).orderBy(asc(children.createdAt));
  }

  async getChild(childId: string): Promise<ChildWithVaccinations | undefined> {
    const [child] = await db.select().from(children).where(eq(children.id, childId));
    if (!child) return undefined;

    const childVaccinations = await db.select().from(vaccinations).where(eq(vaccinations.childId, childId)).orderBy(asc(vaccinations.scheduledDate));

    return {
      ...child,
      vaccinations: childVaccinations,
    };
  }

  async createChild(child: InsertChild): Promise<Child> {
    const [newChild] = await db.insert(children).values(child).returning();
    return newChild;
  }

  async updateChild(childId: string, updates: Partial<InsertChild>): Promise<Child | undefined> {
    const [child] = await db
      .update(children)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(children.id, childId))
      .returning();
    return child;
  }

  async deleteChild(childId: string): Promise<void> {
    await db.delete(children).where(eq(children.id, childId));
  }

  // Vaccination operations
  async getChildVaccinations(childId: string): Promise<Vaccination[]> {
    return await db.select().from(vaccinations).where(eq(vaccinations.childId, childId)).orderBy(asc(vaccinations.scheduledDate));
  }

  async createVaccination(vaccination: InsertVaccination): Promise<Vaccination> {
    const [newVaccination] = await db.insert(vaccinations).values(vaccination).returning();
    return newVaccination;
  }

  async updateVaccination(vaccinationId: string, updates: Partial<InsertVaccination>): Promise<Vaccination | undefined> {
    const [vaccination] = await db
      .update(vaccinations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(vaccinations.id, vaccinationId))
      .returning();
    return vaccination;
  }

  async deleteVaccination(vaccinationId: string): Promise<void> {
    await db.delete(vaccinations).where(eq(vaccinations.id, vaccinationId));
  }

  // Community operations
  async getCommunityPosts(limit: number = 20, offset: number = 0): Promise<CommunityPostWithAuthor[]> {
    const posts = await db
      .select({
        post: communityPosts,
        author: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(communityPosts)
      .leftJoin(users, eq(communityPosts.authorId, users.id))
      .orderBy(desc(communityPosts.createdAt))
      .limit(limit)
      .offset(offset);

    const postsWithReplies = await Promise.all(
      posts.map(async ({ post, author }) => {
        const replies = await db
          .select({
            reply: communityReplies,
            author: {
              firstName: users.firstName,
              lastName: users.lastName,
              profileImageUrl: users.profileImageUrl,
            },
          })
          .from(communityReplies)
          .leftJoin(users, eq(communityReplies.authorId, users.id))
          .where(eq(communityReplies.postId, post.id))
          .orderBy(asc(communityReplies.createdAt));

        return {
          ...post,
          author: author || { firstName: "Anonymous", lastName: "", profileImageUrl: null },
          replies: replies.map(({ reply, author }) => ({
            ...reply,
            author: author || { firstName: "Anonymous", lastName: "", profileImageUrl: null },
          })),
        };
      })
    );

    return postsWithReplies;
  }

  async getCommunityPost(postId: string): Promise<CommunityPostWithAuthor | undefined> {
    const [result] = await db
      .select({
        post: communityPosts,
        author: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(communityPosts)
      .leftJoin(users, eq(communityPosts.authorId, users.id))
      .where(eq(communityPosts.id, postId));

    if (!result) return undefined;

    const replies = await db
      .select({
        reply: communityReplies,
        author: {
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
        },
      })
      .from(communityReplies)
      .leftJoin(users, eq(communityReplies.authorId, users.id))
      .where(eq(communityReplies.postId, postId))
      .orderBy(asc(communityReplies.createdAt));

    return {
      ...result.post,
      author: result.author || { firstName: "Anonymous", lastName: "", profileImageUrl: null },
      replies: replies.map(({ reply, author }) => ({
        ...reply,
        author: author || { firstName: "Anonymous", lastName: "", profileImageUrl: null },
      })),
    };
  }

  async createCommunityPost(post: InsertCommunityPost): Promise<CommunityPost> {
    const [newPost] = await db.insert(communityPosts).values(post).returning();
    return newPost;
  }

  async createCommunityReply(reply: InsertCommunityReply): Promise<CommunityReply> {
    const [newReply] = await db.insert(communityReplies).values(reply).returning();
    await this.incrementReplyCount(reply.postId);
    return newReply;
  }

  async incrementReplyCount(postId: string): Promise<void> {
    await db
      .update(communityPosts)
      .set({
        replyCount: sql`${communityPosts.replyCount} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(communityPosts.id, postId));
  }

  // Notification settings
  async getUserNotificationSettings(userId: string): Promise<NotificationSettings | undefined> {
    const [settings] = await db.select().from(notificationSettings).where(eq(notificationSettings.userId, userId));
    return settings;
  }

  async upsertNotificationSettings(settings: InsertNotificationSettings): Promise<NotificationSettings> {
    const [result] = await db
      .insert(notificationSettings)
      .values(settings)
      .onConflictDoUpdate({
        target: notificationSettings.userId,
        set: {
          ...settings,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
