import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import nodemailer from "nodemailer";
import { connectDB } from "./db.js";
import { User, Visitor, Property, Interest, Review, Inquiry, SavedProperty, RecentlyViewed } from "./models.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "casablue-secret-key";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.example.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Connect to MongoDB
connectDB();

// Seed Admin and Properties if empty
const seedDatabase = async () => {
  try {
    const adminEmail = "admin@casablue.com";
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const hashedPassword = bcrypt.hashSync("admin123", 10);
      await User.create({
        name: "Admin User",
        email: adminEmail,
        password: hashedPassword,
        role: "admin"
      });
      console.log("Admin user seeded");
    }

    const propertyCount = await Property.countDocuments();
    if (propertyCount === 0) {
      const sampleProperties = [
        { 
          title: "Luxury Villa in Chennai", 
          price: 15000000, 
          location: "Adyar", 
          propertyType: "Villa", 
          district: "Chennai", 
          description: "Spacious villa with modern amenities, private garden, and high-end finishes. Perfect for families looking for luxury and comfort in a prime location.", 
          image_url: "https://picsum.photos/seed/villa1/800/600",
          images: [
            "https://picsum.photos/seed/villa1a/800/600",
            "https://picsum.photos/seed/villa1b/800/600",
            "https://picsum.photos/seed/villa1c/800/600"
          ],
          bedrooms: 4,
          bathrooms: 4,
          area: 3200,
          amenities: ["Swimming Pool", "Gym", "Garden", "Security"],
          coordinates: { lat: 13.0033, lng: 80.2550 },
          owner_phone: "+919840012345",
          owner_email: "chennaivilla@example.com"
        },
        { 
          title: "Modern Apartment in Coimbatore", 
          price: 7500000, 
          location: "RS Puram", 
          propertyType: "Apartment", 
          district: "Coimbatore", 
          description: "Modern apartment in the heart of the city with great connectivity. Features a modular kitchen, balcony with city view, and 24/7 water supply.", 
          image_url: "https://picsum.photos/seed/apt1/800/600",
          images: [
            "https://picsum.photos/seed/apt1a/800/600",
            "https://picsum.photos/seed/apt1b/800/600"
          ],
          bedrooms: 3,
          bathrooms: 2,
          area: 1450,
          amenities: ["Elevator", "Parking", "Power Backup"],
          coordinates: { lat: 11.0168, lng: 76.9558 },
          owner_phone: "+919443312345",
          owner_email: "coimbatoreapt@example.com"
        },
        { 
          title: "Residential Land in Madurai", 
          price: 4500000, 
          location: "Anna Nagar", 
          propertyType: "Plot", 
          district: "Madurai", 
          description: "Perfect residential plot for your dream home in a well-developed neighborhood. Clear titles and ready for immediate construction.", 
          image_url: "https://picsum.photos/seed/land1/800/600",
          images: [
            "https://picsum.photos/seed/land1a/800/600"
          ],
          area: 2400,
          amenities: ["Gated Community", "Water Connection"],
          coordinates: { lat: 9.9252, lng: 78.1198 },
          owner_phone: "+919894412345",
          owner_email: "madurailand@example.com"
        },
        { 
          title: "Commercial Space in ECR", 
          price: 25000000, 
          location: "ECR", 
          propertyType: "Commercial", 
          district: "Chennai", 
          description: "Exclusive commercial space with sea view, ideal for showrooms or corporate offices. High visibility and ample parking space.", 
          image_url: "https://picsum.photos/seed/condo1/800/600",
          images: [
            "https://picsum.photos/seed/condo1a/800/600",
            "https://picsum.photos/seed/condo1b/800/600"
          ],
          area: 5000,
          amenities: ["Sea View", "Parking", "Security"],
          coordinates: { lat: 12.8500, lng: 80.2500 },
          owner_phone: "+919840054321",
          owner_email: "ecrcommercial@example.com"
        },
      ];
      await Property.insertMany(sampleProperties);
      console.log("Sample properties seeded");
    }
  } catch (err) {
    console.error("Seeding error:", err);
  }
};

seedDatabase();

const app = express();
app.use(express.json());

// Middleware for auth
interface AuthRequest extends express.Request {
  user?: any;
}

const authenticateToken = (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const isAdmin = (req: AuthRequest, res: express.Response, next: express.NextFunction) => {
  if (!req.user || req.user.role !== 'admin') return res.status(403).json({ error: "Admin access required" });
  next();
};

app.post("/api/user/update-password", authenticateToken, async (req: AuthRequest, res) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;
  
  if (newPassword !== confirmNewPassword) {
    return res.status(400).json({ error: "New password and confirm password do not match" });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user || !bcrypt.compareSync(currentPassword, user.password)) {
      return res.status(401).json({ error: "Invalid current password" });
    }

    user.password = bcrypt.hashSync(newPassword, 10);
    await user.save();
    res.json({ message: "Password updated successfully" });
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

// Auth Routes
app.post("/api/register", async (req, res) => {
  const { name, email, password, phone } = req.body;
  try {
    const hashedPassword = bcrypt.hashSync(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, phone });
    res.json({ id: user._id });
  } catch (e) {
    res.status(400).json({ error: "Email already exists" });
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign({ id: user._id, email: user.email, role: user.role, name: user.name, phone: user.phone }, JWT_SECRET);
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone } });
});

app.post("/api/forgot-password", async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  
  if (!user) {
    return res.json({ message: "If an account exists with that email, a reset link has been sent." });
  }

  const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  const expiry = new Date(Date.now() + 3600000); // 1 hour from now

  user.resetToken = resetToken;
  user.resetTokenExpiry = expiry;
  await user.save();

  const resetLink = `${req.headers.origin}/reset-password?token=${resetToken}`;
  console.log(`Password reset link for ${email}: ${resetLink}`);

  res.json({ 
    message: "If an account exists with that email, a reset link has been sent.",
    debugLink: process.env.NODE_ENV !== 'production' ? resetLink : undefined 
  });
});

app.post("/api/reset-password", async (req, res) => {
  const { token, password } = req.body;
  const user = await User.findOne({ 
    resetToken: token, 
    resetTokenExpiry: { $gt: new Date() } 
  });

  if (!user) {
    return res.status(400).json({ error: "Invalid or expired reset token" });
  }

  user.password = bcrypt.hashSync(password, 10);
  user.resetToken = undefined;
  user.resetTokenExpiry = undefined;
  await user.save();

  res.json({ success: true, message: "Password has been reset successfully" });
});

// Visitor Routes
app.post("/api/visitors", async (req, res) => {
  const { name, phone, email, district, address, password } = req.body;
  
  try {
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already exists. Please use a different email or login." });
    }

    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    // Create User account
    await User.create({ name, email, password: hashedPassword, phone, role: 'customer' });
    
    // Create Visitor (Enquiry) record
    await Visitor.create({ name, phone, email, district, address });
    
    res.json({ success: true });
  } catch (e) {
    console.error("Visitor submission error:", e);
    res.status(500).json({ error: "Failed to submit enquiry" });
  }
});

app.get("/api/admin/visitors", authenticateToken, isAdmin, async (req: AuthRequest, res) => {
  const visitors = await Visitor.find().sort({ createdAt: -1 });
  const registeredUsers = await User.find({ role: 'customer' }).sort({ createdAt: -1 });
  
  const combined = [
    ...visitors.map(v => ({ 
      ...v.toObject(), 
      id: v._id, 
      type: 'Visitor',
      created_at: v.createdAt 
    })),
    ...registeredUsers.map(u => ({ 
      id: u._id, 
      name: u.name, 
      email: u.email, 
      phone: u.phone || 'N/A', 
      district: 'Registered', 
      address: 'User Account', 
      created_at: (u as any).createdAt,
      type: 'Registered' 
    }))
  ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  res.json(combined);
});

// Property Routes
app.get("/api/properties", async (req, res) => {
  const { minPrice, maxPrice } = req.query;
  const filter: any = {};
  if (minPrice) filter.price = { ...filter.price, $gte: Number(minPrice) };
  if (maxPrice) filter.price = { ...filter.price, $lte: Number(maxPrice) };

  const properties = await Property.find(filter);
  const propertiesWithRatings = await Promise.all(properties.map(async (p) => {
    const reviews = await Review.find({ property_id: p._id });
    const avgRating = reviews.length > 0 
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length 
      : 0;
    return { 
      ...p.toObject(), 
      id: p._id,
      avgRating,
      reviewCount: reviews.length
    };
  }));
  res.json(propertiesWithRatings);
});

app.get("/api/properties/:id", async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id, 
      { $inc: { views: 1 } }, 
      { new: true }
    );
    if (!property) return res.status(404).json({ error: "Property not found" });
    
    const reviews = await Review.find({ property_id: property._id })
      .populate('user_id', 'name')
      .sort({ createdAt: -1 });
      
    const avgRating = reviews.length > 0 
      ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length 
      : 0;

    res.json({ 
      ...property.toObject(), 
      id: property._id,
      avgRating,
      reviewCount: reviews.length,
      reviews: reviews.map(r => ({
        id: r._id,
        user_name: (r.user_id as any)?.name,
        rating: r.rating,
        comment: r.comment,
        created_at: r.createdAt
      }))
    });
  } catch (err) {
    res.status(400).json({ error: "Invalid property ID" });
  }
});

app.post("/api/admin/properties", authenticateToken, isAdmin, async (req: AuthRequest, res) => {
  const { title, price, location, propertyType, district, description, image_url, owner_phone, owner_email } = req.body;
  const property = await Property.create({ title, price, location, propertyType, district, description, image_url, owner_phone, owner_email });
  res.json({ id: property._id });
});

app.put("/api/admin/properties/:id", authenticateToken, isAdmin, async (req: AuthRequest, res) => {
  const { title, price, location, propertyType, district, description, image_url, status, owner_phone, owner_email } = req.body;
  try {
    await Property.findByIdAndUpdate(req.params.id, { title, price, location, propertyType, district, description, image_url, status, owner_phone, owner_email });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to update property" });
  }
});

app.delete("/api/admin/properties/:id", authenticateToken, isAdmin, async (req: AuthRequest, res) => {
  try {
    await Property.findByIdAndDelete(req.params.id);
    // Also cleanup interests and reviews for this property
    await Interest.deleteMany({ property_id: req.params.id });
    await Review.deleteMany({ property_id: req.params.id });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to delete property" });
  }
});


// Inquiry Routes
app.post("/api/inquiries", async (req, res) => {
  const { name, email, message } = req.body;
  try {
    const inquiry = await Inquiry.create({ name, email, message });
    res.json({ success: true, id: inquiry._id });
  } catch (e) {
    res.status(500).json({ error: "Failed to submit inquiry" });
  }
});

app.get("/api/admin/inquiries", authenticateToken, isAdmin, async (req: AuthRequest, res) => {
  const inquiries = await Inquiry.find().sort({ createdAt: -1 });
  res.json(inquiries.map(i => ({
    id: i._id,
    name: i.name,
    email: i.email,
    message: i.message,
    created_at: i.createdAt
  })));
});

// Review Routes
app.post("/api/reviews", authenticateToken, async (req: AuthRequest, res) => {
  const { property_id, rating, comment } = req.body;
  try {
    const review = await Review.create({
      user_id: req.user.id,
      property_id,
      rating,
      comment
    });
    res.json({ success: true, id: review._id });
  } catch (e) {
    res.status(500).json({ error: "Failed to submit review" });
  }
});

// Interest Routes
app.post("/api/interests", authenticateToken, async (req: AuthRequest, res) => {
  const { property_id } = req.body;
  await Interest.create({ user_id: req.user.id, property_id });
  res.json({ success: true });
});

app.get("/api/admin/interests", authenticateToken, isAdmin, async (req: AuthRequest, res) => {
  const interests = await Interest.find()
    .populate('user_id', 'name email')
    .populate('property_id', 'title')
    .sort({ createdAt: -1 });
  
  res.json(interests.map(i => ({
    id: i._id,
    user_name: (i.user_id as any)?.name,
    user_email: (i.user_id as any)?.email,
    property_title: (i.property_id as any)?.title,
    created_at: i.createdAt
  })));
});

app.get("/api/admin/analytics", authenticateToken, isAdmin, async (req: AuthRequest, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalProperties = await Property.countDocuments();
    const totalInquiries = await Inquiry.countDocuments();
    const totalInterests = await Interest.countDocuments();
    
    const mostViewedProperties = await Property.find()
      .sort({ views: -1 })
      .limit(5)
      .select('title views price location');

    const propertyTypeStats = await Property.aggregate([
      { $group: { _id: "$propertyType", count: { $sum: 1 } } }
    ]);

    const recentInquiries = await Inquiry.find().sort({ createdAt: -1 }).limit(10);

    res.json({
      stats: {
        totalUsers,
        totalProperties,
        totalInquiries,
        totalInterests
      },
      mostViewedProperties,
      propertyTypeStats,
      recentInquiries
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

app.get("/api/user/interests", authenticateToken, async (req: AuthRequest, res) => {
  const interests = await Interest.find({ user_id: req.user.id })
    .populate('property_id')
    .sort({ createdAt: -1 });
  
  res.json(interests.map(i => ({
    id: i._id,
    property_id: (i.property_id as any)?._id,
    property_title: (i.property_id as any)?.title,
    property_price: (i.property_id as any)?.price,
    property_location: (i.property_id as any)?.location,
    property_image: (i.property_id as any)?.image_url,
    created_at: i.createdAt
  })));
});

// Saved Properties Routes
app.post("/api/saved-properties/toggle", authenticateToken, async (req: AuthRequest, res) => {
  const { property_id } = req.body;
  try {
    const existing = await SavedProperty.findOne({ user_id: req.user.id, property_id });
    if (existing) {
      await SavedProperty.findByIdAndDelete(existing._id);
      return res.json({ saved: false });
    } else {
      await SavedProperty.create({ user_id: req.user.id, property_id });
      return res.json({ saved: true });
    }
  } catch (e) {
    res.status(500).json({ error: "Failed to toggle save status" });
  }
});

app.get("/api/saved-properties", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const saved = await SavedProperty.find({ user_id: req.user.id })
      .populate('property_id')
      .sort({ createdAt: -1 });
    
    const properties = saved
      .filter(s => s.property_id) // Filter out if property was deleted
      .map(s => {
        const p = s.property_id as any;
        return {
          ...p.toObject(),
          id: p._id
        };
      });
    res.json(properties);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch saved properties" });
  }
});

app.get("/api/saved-properties/ids", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const saved = await SavedProperty.find({ user_id: req.user.id }).select('property_id');
    res.json(saved.map(s => s.property_id));
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch saved property IDs" });
  }
});

// Recently Viewed Routes
app.post("/api/properties/:id/view", authenticateToken, async (req: AuthRequest, res) => {
  const propertyId = req.params.id;
  const userId = req.user.id;

  try {
    // Update property total views
    await Property.findByIdAndUpdate(propertyId, { $inc: { views: 1 } });

    // Record user specific view
await RecentlyViewed.findOneAndUpdate(
  { user_id: userId, property_id: propertyId },
  { viewedAt: new Date() },
  { upsert: true, returnDocument: "after" }
);

    // Limit to last 10 views per user
    const views = await RecentlyViewed.find({ user_id: userId }).sort({ viewedAt: -1 });
    if (views.length > 10) {
      const idsToDelete = views.slice(10).map(v => v._id);
      await RecentlyViewed.deleteMany({ _id: { $in: idsToDelete } });
    }

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/user/recently-viewed", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const views = await RecentlyViewed.find({ user_id: req.user.id })
      .sort({ viewedAt: -1 })
      .populate("property_id")
      .limit(10);
    
    const properties = views
      .filter(v => v.property_id)
      .map(v => {
        const p = v.property_id as any;
        return {
          ...p.toObject(),
          id: p._id
        };
      });
    res.json(properties);
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

// Vite Integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
