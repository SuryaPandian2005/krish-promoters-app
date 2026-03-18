import React, { useState, useEffect, FormEvent, useRef, useMemo } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Home, Info, Phone, LogIn, User, LogOut, LayoutDashboard, X, Filter, Search, MapPin, Bed, Bath, IndianRupee, Edit, Upload, Image as ImageIcon, Trash2, Star, ChevronDown, Heart, Facebook, Instagram, Linkedin, CheckCircle, XCircle, Mail, MessageCircle, Maximize2, ZoomIn, ArrowLeft, ArrowRight, BarChart3, Users, Home as HomeIcon, MessageSquare, TrendingUp, Layers } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area 
} from 'recharts';

// Types
import { Property, User as UserType, Visitor } from "./types";

// Helper for tailwind classes
function cn(...inputs: ClassValue[]) {
 return twMerge(clsx(inputs));
}

// Comparison Context
interface ComparisonContextType {
  compareList: Property[];
  addToCompare: (property: Property) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
}

const ComparisonContext = React.createContext<ComparisonContextType | undefined>(undefined);

const ComparisonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [compareList, setCompareList] = useState<Property[]>([]);

  const addToCompare = (property: Property) => {
    if (compareList.length >= 3) {
      alert("You can only compare up to 3 properties.");
      return;
    }
    if (compareList.find(p => p.id === property.id)) return;
    setCompareList([...compareList, property]);
  };

  const removeFromCompare = (id: string) => {
    setCompareList(compareList.filter(p => p.id !== id));
  };

  const clearCompare = () => setCompareList([]);

  return (
    <ComparisonContext.Provider value={{ compareList, addToCompare, removeFromCompare, clearCompare }}>
      {children}
    </ComparisonContext.Provider>
  );
};

const useComparison = () => {
  const context = React.useContext(ComparisonContext);
  if (!context) throw new Error("useComparison must be used within a ComparisonProvider");
  return context;
};

// --- Theme Context ---

type Theme = 'dark' | 'light';
interface ThemeContextType {
 theme: Theme;
 toggleTheme: () => void;
}

const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined);

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
 const [theme, setTheme] = useState<Theme>('dark');

 const toggleTheme = () => {
 setTheme(prev => prev === 'dark' ? 'light' : 'dark');
 };

 return (
 <ThemeContext.Provider value={{ theme, toggleTheme }}>
 <div className={theme === 'dark' ? 'dark' : ''}>
 <div className="min-h-screen bg-white text-gray-900 ">
 {children}
 </div>
 </div>
 </ThemeContext.Provider>
 );
};

const useTheme = () => {
 const context = React.useContext(ThemeContext);
 if (!context) throw new Error("useTheme must be used within a ThemeProvider");
 return context;
};

const ThemeToggle = () => {
 const { theme, toggleTheme } = useTheme();
 return (
 <button onClick={toggleTheme} className="p-2 rounded-full bg-gray-100 text-yellow-600">
 {theme === 'dark' ? '☀️' : '🌙'}
 </button>
 );
};

// --- Components ---

const Skeleton = ({ className }: { className?: string }) => (
 <div className={cn("animate-pulse bg-gray-200 rounded-lg", className)} />
);

const PropertyCardSkeleton = () => (
  <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 h-full">
    <Skeleton className="h-48 rounded-none" />
    <div className="p-5 space-y-4">
      <Skeleton className="h-3 w-1/4" />
      <Skeleton className="h-6 w-3/4" />
      <div className="flex gap-4">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-16" />
      </div>
      <div className="pt-4 border-t border-gray-100 flex justify-between items-center">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-8 w-24 rounded-xl" />
      </div>
    </div>
  </div>
);

const PropertyDetailSkeleton = () => (
 <div className="max-w-5xl mx-auto px-4 py-12">
 <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-blue-50">
 <Skeleton className="h-[400px] rounded-none" />
 <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
 <div className="md:col-span-2 space-y-8">
 <div className="grid grid-cols-3 gap-4">
 <Skeleton className="h-24 rounded-2xl" />
 <Skeleton className="h-24 rounded-2xl" />
 <Skeleton className="h-24 rounded-2xl" />
 </div>
 <div className="space-y-4">
 <Skeleton className="h-8 w-1/4" />
 <Skeleton className="h-4 w-full" />
 <Skeleton className="h-4 w-full" />
 <Skeleton className="h-4 w-3/4" />
 </div>
 </div>
 <div className="space-y-6">
 <Skeleton className="h-64 rounded-3xl" />
 <Skeleton className="h-32 rounded-3xl" />
 </div>
 </div>
 </div>
 </div>
);

// --- Context & Components ---

type NotificationType = 'success' | 'error';

interface NotificationContextType {
 showNotification: (message: string, type: NotificationType) => void;
}

const NotificationContext = React.createContext<NotificationContextType | undefined>(undefined);

const useNotification = () => {
 const context = React.useContext(NotificationContext);
 if (!context) throw new Error("useNotification must be used within a NotificationProvider");
 return context;
};

const NotificationProvider = ({ children }: { children: React.ReactNode }) => {
 const [notification, setNotification] = useState<{ message: string, type: NotificationType } | null>(null);

 const showNotification = (message: string, type: NotificationType) => {
 setNotification({ message, type });
 setTimeout(() => setNotification(null), 3000);
 };

 return (
 <NotificationContext.Provider value={{ showNotification }}>
 {children}
 {notification && (
 <div className={cn(
 "fixed top-4 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 rounded-xl shadow-lg text-gray-900 font-bold",
 notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'
 )}>
 {notification.message}
 </div>
 )}
 </NotificationContext.Provider>
 );
};

const PasswordStrengthMeter = ({ password }: { password: string }) => {
 const getStrength = (pass: string) => {
 let score = 0;
 if (!pass) return score;
 if (pass.length > 6) score += 1;
 if (pass.length > 10) score += 1;
 if (/[A-Z]/.test(pass)) score += 1;
 if (/[0-9]/.test(pass)) score += 1;
 if (/[^A-Za-z0-9]/.test(pass)) score += 1;
 return score;
 };

 const score = getStrength(password);
 const labels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
 const colors = ["bg-red-500", "bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-green-500"];

 if (!password) return null;

 return (
 <div className="mt-2 space-y-1">
 <div className="flex space-x-1 h-1">
 {[...Array(5)].map((_, i) => (
 <div
 key={i}
 className={cn(
 "flex-1 rounded-full transition-colors duration-300",
 i < score ? colors[score - 1] : "bg-gray-200"
 )}
 />
 ))}
 </div>
 <p className={cn("text-[10px] font-bold uppercase tracking-wider", 
 score <= 2 ? "text-red-500" : score <= 3 ? "text-orange-500" : "text-green-600"
 )}>
 Strength: {labels[score - 1] || labels[0]}
 </p>
 </div>
 );
};

const SaveButton = ({ propertyId, user }: { propertyId: string, user: UserType | null }) => {
  const [isSaved, setIsSaved] = useState(false);
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token && user) {
      fetch("/api/saved-properties/ids", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(ids => {
        if (Array.isArray(ids)) {
          setIsSaved(ids.includes(propertyId));
        }
      })
      .catch(err => console.error("Error fetching saved IDs:", err));
    }
  }, [propertyId, user]);

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate("/login");
      return;
    }
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/saved-properties/toggle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ property_id: propertyId })
      });
      if (res.ok) {
        const data = await res.json();
        setIsSaved(data.saved);
        showNotification(data.saved ? "Property saved to favorites" : "Property removed from favorites", "success");
      } else {
        showNotification("Failed to update favorites", "error");
      }
    } catch (error) {
      showNotification("An error occurred", "error");
    }
  };

  return (
    <button 
      onClick={handleSave}
      className={cn(
        "p-2 rounded-full transition-all shadow-md", 
        isSaved ? "bg-red-500 text-white" : "bg-white/80 backdrop-blur-sm text-gray-400 hover:text-red-500 hover:bg-white"
      )}
      title={isSaved ? "Remove from saved" : "Save property"}
    >
      <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
    </button>
  );
};

const Navbar = ({ user, onLogout }: { user: UserType | null; onLogout: () => void }) => {
 const [isMenuOpen, setIsMenuOpen] = useState(false);
 const menuRef = useRef<HTMLDivElement>(null);

 useEffect(() => {
 const handleClickOutside = (event: MouseEvent) => {
 if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
 setIsMenuOpen(false);
 }
 };
 document.addEventListener("mousedown", handleClickOutside);
 return () => document.removeEventListener("mousedown", handleClickOutside);
 }, []);

 return (
 <nav className="bg-gray-50 border-b border-gray-200 sticky top-0 z-50 shadow-sm">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="flex justify-between h-16 items-center">
 <div className="relative" ref={menuRef}>
 <button 
 onClick={() => setIsMenuOpen(!isMenuOpen)}
 className="flex items-center space-x-2 hover:opacity-80 transition-opacity focus:outline-none group"
 >
 <img src="/logo.png" alt="Krish Promoters Logo" className="h-12 md:h-16 object-contain" referrerPolicy="no-referrer" />
 <div className="flex items-center">
 <ChevronDown size={16} className={cn("ml-1 text-gray-500 transition-transform duration-300", isMenuOpen && "rotate-180")} />
 </div>
 </button>

 <AnimatePresence>
 {isMenuOpen && (
 <motion.div
 initial={{ opacity: 0, y: 10, scale: 0.95 }}
 animate={{ opacity: 1, y: 0, scale: 1 }}
 exit={{ opacity: 0, y: 10, scale: 0.95 }}
 className="absolute top-full left-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-200 py-2 z-50 overflow-hidden"
 >
 <Link 
 to="/" 
 onClick={() => setIsMenuOpen(false)}
 className="flex items-center px-4 py-3 text-gray-900 hover:bg-gray-100 font-medium transition-colors"
 >
 <Home size={18} className="mr-3 text-yellow-600" />
 Home
 </Link>
 <Link 
 to="/about" 
 onClick={() => setIsMenuOpen(false)}
 className="flex items-center px-4 py-3 text-gray-900 hover:bg-gray-100 font-medium transition-colors"
 >
 <Info size={18} className="mr-3 text-yellow-600" />
 About
 </Link>
 <Link 
 to="/contact" 
 onClick={() => setIsMenuOpen(false)}
 className="flex items-center px-4 py-3 text-gray-900 hover:bg-gray-100 font-medium transition-colors"
 >
 <Phone size={18} className="mr-3 text-yellow-600" />
 Contact
 </Link>
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 
 <div className="flex items-center space-x-4 md:space-x-8">
 {user ? (
 <div className="flex items-center space-x-2 md:space-x-4">
 {user.role === 'admin' && (
 <Link to="/admin" className="flex items-center space-x-1 text-yellow-600 hover:text-yellow-700 font-semibold">
 <LayoutDashboard size={18} />
 <span className="hidden sm:inline">Dashboard</span>
 </Link>
 )}
 <Link to="/profile" className="text-gray-900 hover:text-yellow-600 font-semibold">Profile</Link>
 <Link to="/profile" className="flex items-center space-x-2 bg-white px-3 py-1 rounded-full hover:bg-gray-100 transition-colors">
 <User size={16} className="text-yellow-600" />
 <span className="text-sm font-medium text-gray-900 max-w-[80px] truncate">{user.name}</span>
 </Link>
 <button 
 onClick={onLogout}
 className="text-red-500 hover:text-red-600 transition-colors"
 title="Logout"
 >
 <LogOut size={20} />
 </button>
 </div>
 ) : (
 <Link to="/login" className="bg-yellow-600 text-white px-4 md:px-6 py-2 rounded-lg font-semibold hover:bg-yellow-700 transition-all shadow-md hover:shadow-lg flex items-center space-x-2">
 <LogIn size={18} />
 <span>Login</span>
 </Link>
 )}
 </div>
 </div>
 </div>
 </nav>
 );
};

const Footer = () => (
 <footer className="bg-gray-100 text-gray-900 py-12">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
 <div className="col-span-1 md:col-span-2">
 <div className="flex items-center space-x-2 mb-4">
 
 </div>
 <p className="text-gray-500 max-w-md mb-6">
 Premium real estate solutions by Krish promoters. We connect you with the finest properties across Tamil Nadu.
 </p>
 <div className="flex items-center space-x-4">
 <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-500 hover:bg-yellow-600 hover:text-black transition-colors">
 <Facebook size={20} />
 </a>
 <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-500 hover:bg-yellow-600 hover:text-black transition-colors">
 <Instagram size={20} />
 </a>
 <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-500 hover:bg-yellow-600 hover:text-black transition-colors">
 <Linkedin size={20} />
 </a>
 </div>
 </div>
 <div>
 <h3 className="text-lg font-bold mb-4">Quick Links</h3>
 <ul className="space-y-2 text-gray-600">
 <li><Link to="/" className="hover:text-gray-900">Home</Link></li>
 <li><Link to="/about" className="hover:text-gray-900">About Us</Link></li>
 <li><Link to="/contact" className="hover:text-gray-900">Contact</Link></li>
 </ul>
 </div>
 <div>
 <h3 className="text-lg font-bold mb-4">Contact Us</h3>
 <p className="text-gray-600">123 Blue Street, Chennai</p>
 <p className="text-gray-600">Tamil Nadu, India</p>
 <p className="text-gray-600">Email: info@casablue.com</p>
 </div>
 </div>
 <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-gray-200 text-center text-gray-400 text-sm">
 &copy; {new Date().getFullYear()} Krish promoters. All rights reserved.
 </div>
 </footer>
);

const Avatar = ({ name, imageUrl }: { name: string, imageUrl?: string }) => {
  if (imageUrl) {
    return <img src={imageUrl} alt={name} className="w-20 h-20 rounded-2xl object-cover shadow-lg" referrerPolicy="no-referrer" />;
  }
  
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  
  return (
    <div className="w-20 h-20 bg-black/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg">
      {initials}
    </div>
  );
};

const ProfilePage = ({ user }: { user: UserType | null }) => {
  const [interests, setInterests] = useState<any[]>([]);
  const [savedProperties, setSavedProperties] = useState<Property[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSaved, setLoadingSaved] = useState(true);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [message, setMessage] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [error, setError] = useState("");
  const [contactError, setContactError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // Fetch Interests
      fetch("/api/user/interests", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        setInterests(data);
        setLoading(false);
      });

      // Fetch Saved Properties
      fetch("/api/saved-properties", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        setSavedProperties(data);
        setLoadingSaved(false);
      });

      // Fetch Recently Viewed
      fetch("/api/user/recently-viewed", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        setRecentlyViewed(data);
        setLoadingRecent(false);
      });
    }
  }, []);

  const handleUpdateContact = async (e: FormEvent) => {
    e.preventDefault();
    setContactError("");
    setContactMessage("");

    const token = localStorage.getItem("token");
    const response = await fetch("/api/user/update-contact", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
      },
      body: JSON.stringify({ phone, address })
    });

    if (response.ok) {
      setContactMessage("Contact information updated successfully");
    } else {
      const data = await response.json();
      setContactError(data.error || "Failed to update contact information");
    }
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword !== confirmNewPassword) {
      setError("New password and confirm password do not match");
      return;
    }

    const token = localStorage.getItem("token");
    const response = await fetch("/api/user/update-password", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
      },
      body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword })
    });

    if (response.ok) {
      setMessage("Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } else {
      const data = await response.json();
      setError(data.error || "Failed to update password");
    }
  };

  if (!user) return <Navigate to="/login" />;

  return (
  <div className="max-w-4xl mx-auto px-4 py-12">
  <div className="bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden mb-8">
  <div className="bg-yellow-600 p-8 text-black">
  <div className="flex items-center space-x-4">
  <Avatar name={user.name} />
  <div>
  <h1 className="text-3xl font-bold">{user.name}</h1>
  <p className="text-white/90">{user.email}</p>
  {user.phone && <p className="text-white/90 text-sm mt-1">{user.phone}</p>}
  </div>
  </div>
  </div>
  <div className="p-8">
  <h2 className="text-2xl font-bold text-gray-900 mb-6">Update Contact Information</h2>
  <form onSubmit={handleUpdateContact} className="space-y-4 mb-12">
    <input type="tel" placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} className="w-full p-3 rounded-xl border border-gray-300" />
    <input type="text" placeholder="Address" value={address} onChange={e => setAddress(e.target.value)} className="w-full p-3 rounded-xl border border-gray-300" />
    <button type="submit" className="bg-yellow-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-yellow-700">Save Contact Info</button>
    {contactMessage && <p className="text-green-600 font-bold">{contactMessage}</p>}
    {contactError && <p className="text-red-600 font-bold">{contactError}</p>}
  </form>

  <h2 className="text-2xl font-bold text-gray-900 mb-6">Update Password</h2>
  <form onSubmit={handleUpdatePassword} className="space-y-4 mb-12">
  <input type="password" placeholder="Current Password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full p-3 rounded-xl border border-gray-300" required />
  <input type="password" placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full p-3 rounded-xl border border-gray-300" required />
  <input type="password" placeholder="Confirm New Password" value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)} className="w-full p-3 rounded-xl border border-gray-300" required />
  <button type="submit" className="bg-yellow-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-yellow-700">Update Password</button>
  {message && <p className="text-green-600 font-bold">{message}</p>}
  {error && <p className="text-red-600 font-bold">{error}</p>}
  </form>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <Heart className="text-red-500" size={24} fill="currentColor" />
        Saved Properties
      </h2>
      
      {loadingSaved ? (
        <div className="space-y-4">
          {[1, 2].map(n => <div key={n} className="h-24 bg-gray-100 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : savedProperties.length > 0 ? (
        <div className="space-y-4">
          {savedProperties.map(property => (
            <Link key={property.id} to={`/property/${property.id}`}>
              <motion.div 
                whileHover={{ x: 8, scale: 1.01 }}
                className="flex items-center space-x-4 p-4 bg-gray-100 rounded-2xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-300 group"
              >
                <img 
                  src={property.image_url} 
                  alt={property.title} 
                  className="w-16 h-16 object-cover rounded-xl shadow-sm"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 truncate group-hover:text-yellow-600 transition-colors">{property.title}</h3>
                  <p className="text-yellow-600 font-bold text-sm">₹{property.price.toLocaleString('en-IN')}</p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          <p className="text-gray-400 text-sm">No saved properties yet.</p>
        </div>
      )}
    </div>

    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
        <CheckCircle className="text-green-500" size={24} />
        Interested Properties
      </h2>
      
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(n => <div key={n} className="h-24 bg-gray-100 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : interests.length > 0 ? (
        <div className="space-y-4">
          {interests.map(interest => (
            <Link key={interest.id} to={`/property/${interest.property_id}`}>
              <motion.div 
                whileHover={{ x: 8, scale: 1.01 }}
                className="flex items-center space-x-4 p-4 bg-gray-100 rounded-2xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-300 group"
              >
                <img 
                  src={interest.property_image} 
                  alt={interest.property_title} 
                  className="w-16 h-16 object-cover rounded-xl shadow-sm"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 truncate group-hover:text-yellow-600 transition-colors">{interest.property_title}</h3>
                  <p className="text-yellow-600 font-bold text-sm">₹{interest.property_price.toLocaleString('en-IN')}</p>
                </div>
              </motion.div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
          <p className="text-gray-400 text-sm">No interests yet.</p>
        </div>
      )}
    </div>
  </div>

  <div className="mt-12 border-t border-gray-100 pt-12">
    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
      <TrendingUp className="text-blue-500" size={24} />
      Recently Viewed
    </h2>
    
    {loadingRecent ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(n => <div key={n} className="h-24 bg-gray-100 animate-pulse rounded-2xl"></div>)}
      </div>
    ) : recentlyViewed.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {recentlyViewed.map(property => (
          <Link key={property.id} to={`/property/${property.id}`}>
            <motion.div 
              whileHover={{ y: -4, scale: 1.02 }}
              className="flex items-center space-x-4 p-4 bg-gray-100 rounded-2xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-300 group"
            >
              <img 
                src={property.image_url} 
                alt={property.title} 
                className="w-16 h-16 object-cover rounded-xl shadow-sm"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 truncate group-hover:text-yellow-600 transition-colors">{property.title}</h3>
                <p className="text-yellow-600 font-bold text-sm">₹{property.price.toLocaleString('en-IN')}</p>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>
    ) : (
      <div className="text-center py-8 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
        <p className="text-gray-400 text-sm">No recently viewed properties yet.</p>
      </div>
    )}
  </div>
  </div>
  </div>
  </div>
  );
};

const VisitorPopup = ({ onSubmit }: { onSubmit: (data: any) => Promise<void> }) => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    district: "",
    address: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  const validateField = (name: string, value: string) => {
    let error = "";
    if (name === "name") {
      if (!value.trim()) error = "Full name is required";
    } else if (name === "phone") {
      if (!value.trim()) {
        error = "Phone number is required";
      } else if (!/^\+?[\d\s-]{10,}$/.test(value)) {
        error = "Please enter a valid phone number";
      }
    } else if (name === "email") {
      if (!value.trim()) {
        error = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(value)) {
        error = "Please enter a valid email address";
      }
    } else if (name === "district") {
      if (!value) error = "Please select a district";
    } else if (name === "address") {
      if (!value.trim()) error = "Address is required";
    } else if (name === "password") {
      if (!value) {
        error = "Password is required";
      } else if (value.length < 6) {
        error = "Password must be at least 6 characters";
      }
    } else if (name === "confirmPassword") {
      if (value !== formData.password) {
        error = "Passwords do not match";
      }
    }
    return error;
  };

  const handleBlur = (field: string) => {
    setTouched({ ...touched, [field]: true });
    const error = validateField(field, (formData as any)[field]);
    setErrors({ ...errors, [field]: error });
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, (formData as any)[key]);
      if (error) newErrors[key] = error;
    });

    setErrors(newErrors);
    const allTouched = Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {});
    setTouched(allTouched);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    
    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (err: any) {
      setErrors({ submit: err.message || "An error occurred" });
    } finally {
      setLoading(false);
    }
  };

 return (
 <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
 <motion.div 
 initial={{ scale: 0.9, opacity: 0 }}
 animate={{ scale: 1, opacity: 1 }}
 className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-200"
 >
 <div className="bg-yellow-600 p-6 text-black flex items-center space-x-4">
 
 <div>
 <h2 className="text-2xl font-bold">Welcome to Krish promoters</h2>
 <p className="text-white/90 mt-1">Please provide your details to browse our exclusive properties.</p>
 </div>
 </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-4 max-h-[80vh] overflow-y-auto" noValidate>
          {errors.submit && (
            <div className="bg-red-100 text-red-600 p-3 rounded-lg text-sm font-medium">
              {errors.submit}
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Full Name</label>
              <input 
                type="text"
                className={cn(
                  "w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all",
                  touched.name && errors.name ? "border-red-500 ring-1 ring-red-500" : "border-gray-300"
                )}
                placeholder="John Doe"
                value={formData.name}
                onBlur={() => handleBlur("name")}
                onChange={e => {
                  setFormData({...formData, name: e.target.value});
                  if (touched.name) {
                    const error = validateField("name", e.target.value);
                    setErrors({...errors, name: error});
                  }
                }}
              />
              {touched.name && errors.name && <p className="text-red-500 text-[10px] mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Phone Number</label>
              <input 
                type="tel"
                className={cn(
                  "w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all",
                  touched.phone && errors.phone ? "border-red-500 ring-1 ring-red-500" : "border-gray-300"
                )}
                placeholder="+91 98765 43210"
                value={formData.phone}
                onBlur={() => handleBlur("phone")}
                onChange={e => {
                  setFormData({...formData, phone: e.target.value});
                  if (touched.phone) {
                    const error = validateField("phone", e.target.value);
                    setErrors({...errors, phone: error});
                  }
                }}
              />
              {touched.phone && errors.phone && <p className="text-red-500 text-[10px] mt-1">{errors.phone}</p>}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1">Email Address</label>
            <input 
              type="email"
              className={cn(
                "w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all",
                touched.email && errors.email ? "border-red-500 ring-1 ring-red-500" : "border-gray-300"
              )}
              placeholder="john@example.com"
              value={formData.email}
              onBlur={() => handleBlur("email")}
              onChange={e => {
                setFormData({...formData, email: e.target.value});
                if (touched.email) {
                  const error = validateField("email", e.target.value);
                  setErrors({...errors, email: error});
                }
              }}
            />
            {touched.email && errors.email && <p className="text-red-500 text-[10px] mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1">District</label>
            <select 
              className={cn(
                "w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all",
                touched.district && errors.district ? "border-red-500 ring-1 ring-red-500" : "border-gray-300"
              )}
              value={formData.district}
              onBlur={() => handleBlur("district")}
              onChange={e => {
                setFormData({...formData, district: e.target.value});
                if (touched.district) {
                  const error = validateField("district", e.target.value);
                  setErrors({...errors, district: error});
                }
              }}
            >
              <option value="">Select District</option>
              <option value="Chennai">Chennai</option>
              <option value="Coimbatore">Coimbatore</option>
              <option value="Madurai">Madurai</option>
              <option value="Trichy">Trichy</option>
              <option value="Salem">Salem</option>
            </select>
            {touched.district && errors.district && <p className="text-red-500 text-[10px] mt-1">{errors.district}</p>}
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1">Address</label>
            <textarea 
              rows={3}
              className={cn(
                "w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none resize-none transition-all",
                touched.address && errors.address ? "border-red-500 ring-1 ring-red-500" : "border-gray-300"
              )}
              placeholder="Your full address..."
              value={formData.address}
              onBlur={() => handleBlur("address")}
              onChange={e => {
                setFormData({...formData, address: e.target.value});
                if (touched.address) {
                  const error = validateField("address", e.target.value);
                  setErrors({...errors, address: error});
                }
              }}
            ></textarea>
            {touched.address && errors.address && <p className="text-red-500 text-[10px] mt-1">{errors.address}</p>}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Create Password</label>
              <input 
                type="password"
                className={cn(
                  "w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all",
                  touched.password && errors.password ? "border-red-500 ring-1 ring-red-500" : "border-gray-300"
                )}
                placeholder="••••••••"
                value={formData.password}
                onBlur={() => handleBlur("password")}
                onChange={e => {
                  setFormData({...formData, password: e.target.value});
                  if (touched.password) {
                    const error = validateField("password", e.target.value);
                    setErrors({...errors, password: error});
                  }
                }}
              />
              {touched.password && errors.password && <p className="text-red-500 text-[10px] mt-1">{errors.password}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Confirm Password</label>
              <input 
                type="password"
                className={cn(
                  "w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all",
                  touched.confirmPassword && errors.confirmPassword ? "border-red-500 ring-1 ring-red-500" : "border-gray-300"
                )}
                placeholder="••••••••"
                value={formData.confirmPassword}
                onBlur={() => handleBlur("confirmPassword")}
                onChange={e => {
                  setFormData({...formData, confirmPassword: e.target.value});
                  if (touched.confirmPassword) {
                    const error = validateField("confirmPassword", e.target.value);
                    setErrors({...errors, confirmPassword: error});
                  }
                }}
              />
              {touched.confirmPassword && errors.confirmPassword && <p className="text-red-500 text-[10px] mt-1">{errors.confirmPassword}</p>}
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-yellow-600 text-white py-3 rounded-xl font-bold hover:bg-yellow-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                Processing...
              </>
            ) : "Start Browsing Properties"}
          </button>
 </form>
 </motion.div>
 </div>
 );
};

// --- Pages ---

interface PropertyCardProps {
  property: Property;
  user: UserType | null;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, user }) => {
  const { addToCompare, compareList, removeFromCompare } = useComparison();
  const isComparing = compareList.some(p => p.id === property.id);

  return (
    <motion.div 
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:shadow-gray-200/50 transition-all border border-gray-200 group h-full flex flex-col"
    >
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HomeAndHouse",
          "name": property.title,
          "description": property.description,
          "url": `${window.location.origin}/property/${property.id}`,
          "image": property.image_url,
          "offers": {
            "@type": "Offer",
            "price": property.price,
            "priceCurrency": "INR",
            "availability": property.status === 'Available' ? "https://schema.org/InStock" : "https://schema.org/SoldOut"
          },
          "address": {
            "@type": "PostalAddress",
            "addressLocality": property.location,
            "addressRegion": property.district,
            "addressCountry": "IN"
          }
        })}
      </script>
      <Link to={`/property/${property.id}`} className="relative h-32 md:h-48 overflow-hidden block">
        <img 
          src={property.image_url} 
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-2 right-2 md:top-4 md:right-4 bg-white/90 backdrop-blur-sm px-2 py-0.5 md:px-3 md:py-1 rounded-full text-yellow-600 font-bold text-[10px] md:text-sm shadow-sm z-10">
          {property.propertyType}
        </div>
        <div className="absolute top-2 left-2 md:top-4 md:left-4 z-10">
          <SaveButton propertyId={property.id} user={user} />
        </div>
      </Link>
      <div className="p-2 md:p-5 flex-1 flex flex-col">
        <Link to={`/property/${property.id}`} className="block flex-1">
          <div className="flex items-center text-yellow-600 text-xs font-bold uppercase tracking-wider mb-2">
            <MapPin className="w-3 h-3 mr-1" />
            <span className="truncate">{property.location}, {property.district}</span>
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2 truncate group-hover:text-yellow-600 transition-colors">{property.title}</h3>
          
          <div className="flex items-center gap-4 mb-4 text-gray-500 text-sm">
            {property.bedrooms && (
              <div className="flex items-center gap-1">
                <Bed className="w-4 h-4" />
                <span>{property.bedrooms} Beds</span>
              </div>
            )}
            {property.bathrooms && (
              <div className="flex items-center gap-1">
                <Bath className="w-4 h-4" />
                <span>{property.bathrooms} Baths</span>
              </div>
            )}
          </div>
        </Link>

        <div className="mt-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-2 md:mt-4 pt-2 md:pt-4 border-t border-gray-200 gap-1 md:gap-2">
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 gap-4">
            <span className="text-yellow-600 font-bold text-lg">₹{property.price.toLocaleString('en-IN')}</span>
            <Link 
              to={`/property/${property.id}`}
              className="px-4 py-2 bg-gray-900 text-white rounded-xl font-semibold hover:bg-yellow-600 transition-colors"
            >
              View Details
            </Link>
          </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const HomePage = ({ user }: { user: UserType | null }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null);
  const [filters, setFilters] = useState({
    district: "",
    propertyType: "",
    minPrice: "",
    maxPrice: "",
    search: "",
    sortBy: "newest"
  });
  const [loading, setLoading] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const fetchProperties = () => {
    setLoading(true);
    let url = "/api/properties?";
    if (filters.minPrice) url += `minPrice=${filters.minPrice}&`;
    if (filters.maxPrice) url += `maxPrice=${filters.maxPrice}&`;
    
    fetch(url)
      .then(res => res.json())
      .then(data => {
        setProperties(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchProperties();
  }, [filters.minPrice, filters.maxPrice]);

  // Derive filtered and sorted properties during render for better consistency
  const filteredProperties = useMemo(() => {
    let result = [...properties];
    
    // Filtering
    if (filters.district) result = result.filter(p => p.district === filters.district);
    if (filters.propertyType) result = result.filter(p => p.propertyType === filters.propertyType);
    if (filters.minPrice) result = result.filter(p => p.price >= Number(filters.minPrice));
    if (filters.maxPrice) result = result.filter(p => p.price <= Number(filters.maxPrice));
    if (filters.search) {
      const query = filters.search.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query)
      );
    }

    // Sorting
    result.sort((a, b) => {
      switch (filters.sortBy) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating':
          return (b.avgRating || 0) - (a.avgRating || 0);
        case 'newest':
        default:
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
    });

    return result;
  }, [properties, filters.district, filters.propertyType, filters.minPrice, filters.maxPrice, filters.search, filters.sortBy]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters({ ...filters, [key]: value });
    if (window.innerWidth < 768) {
      setIsFilterOpen(false);
    }
  };

  const [isCategoryPanelOpen, setIsCategoryPanelOpen] = useState(false);
  const categoryPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (categoryPanelRef.current && !categoryPanelRef.current.contains(event.target as Node)) {
        setIsCategoryPanelOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Bar & Filter */}
      <div className="max-w-3xl mx-auto mb-8 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search properties by location, type, or title..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-full shadow-lg outline-none focus:ring-2 focus:ring-yellow-600 transition-all"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>
        <button 
          onClick={() => setIsCategoryPanelOpen(!isCategoryPanelOpen)}
          className="px-6 py-4 bg-white border border-gray-200 rounded-full font-medium text-gray-700 hover:border-yellow-600 hover:text-yellow-600 transition-all shadow-lg"
        >
          <Filter size={20} />
        </button>
      </div>

      {/* Category Bar */}
      <div className="relative mb-8" ref={categoryPanelRef}>
        <div className="flex overflow-x-auto pb-4 gap-3 scrollbar-hide">
          {[
            { id: '', label: 'All' },
            { id: 'Apartment', label: 'Apartments' },
            { id: 'Villa', label: 'Villas' },
            { id: 'House', label: 'Houses' },
            { id: 'Commercial', label: 'Commercial' },
            { id: 'Plot', label: 'Plots' },
            { id: 'newest', label: 'Newest Listings', isSort: true }
          ].map((category) => {
            const isActive = category.isSort 
              ? filters.sortBy === category.id 
              : (category.id === '' ? filters.propertyType === '' : filters.propertyType === category.id);
            return (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                key={category.id}
                onClick={() => {
                  if (category.isSort) {
                    handleFilterChange('sortBy', category.id);
                  } else {
                    handleFilterChange('propertyType', category.id);
                  }
                }}
                className={`flex-shrink-0 px-6 py-2 rounded-full font-medium transition-colors ${
                  isActive
                    ? 'bg-yellow-600 text-white shadow-md'
                    : 'bg-white border border-gray-200 text-gray-700 hover:border-yellow-600 hover:text-yellow-600'
                }`}
              >
                {category.label}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {isCategoryPanelOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute top-full left-0 mt-2 w-full md:w-96 bg-white rounded-2xl shadow-xl border border-gray-200 p-6 z-40"
            >
              <h3 className="font-bold text-lg mb-4">Filter Properties</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
                  <select 
                    className="w-full p-2 border border-gray-300 rounded-lg"
                    value={filters.propertyType}
                    onChange={(e) => handleFilterChange('propertyType', e.target.value)}
                  >
                    <option value="">All Types</option>
                    <option value="Plot">Plots</option>
                    <option value="Apartment">Apartments</option>
                    <option value="Villa">Villas</option>
                    <option value="House">Houses</option>
                    <option value="Commercial">Commercial</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price Range (Min - Max)</label>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Min" className="w-full p-2 border border-gray-300 rounded-lg" onChange={(e) => handleFilterChange('minPrice', e.target.value)} />
                    <input type="number" placeholder="Max" className="w-full p-2 border border-gray-300 rounded-lg" onChange={(e) => handleFilterChange('maxPrice', e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date Added</label>
                  <select 
                    className="w-full p-2 border border-gray-300 rounded-lg"
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  >
                    <option value="newest">Newest Listings</option>
                    <option value="recently-added">Recently Added</option>
                    <option value="older">Older Listings</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Ad Banner */}
      <div className="bg-gray-200 h-40 rounded-3xl flex items-center justify-center mb-12">
        <span className="text-gray-500 font-bold">Large Banner Ad</span>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filter Panel */}
        <AnimatePresence>
          {isFilterOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-[90] md:hidden"
                onClick={() => setIsFilterOpen(false)}
              />
              <motion.aside 
                initial={{ x: -300, opacity: 0, width: 0 }}
                animate={{ x: 0, opacity: 1, width: "auto" }}
                exit={{ x: -300, opacity: 0, width: 0 }}
                className={cn(
                  "fixed inset-y-0 left-0 z-[100] w-4/5 max-w-sm bg-white shadow-2xl overflow-y-auto",
                  "md:relative md:inset-auto md:z-auto md:w-64 md:flex-shrink-0 md:bg-transparent md:shadow-none md:overflow-visible"
                )}
              >
                <div className="bg-white p-6 rounded-2xl md:shadow-sm md:border md:border-gray-200 md:sticky md:top-24 min-h-full md:min-h-0">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-2">
                      <Filter size={20} className="text-yellow-600" />
                      <h2 className="text-xl font-bold text-gray-900">Filters</h2>
                    </div>
                    <button onClick={() => setIsFilterOpen(false)} className="md:hidden text-gray-500">
                      <X size={20} />
                    </button>
                  </div>
                  
                  <div className="space-y-6">
                    {/* Search and Sort moved to Filter Drawer for mobile cleanness */}
                    <div className="md:hidden space-y-4 border-b border-gray-100 pb-6">
                      <div>
                        <label className="block text-sm font-semibold text-gray-500 mb-2">Search</label>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input 
                            type="text"
                            placeholder="Search properties..."
                            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg outline-none focus:ring-2 focus:ring-yellow-600"
                            value={filters.search}
                            onChange={e => setFilters({...filters, search: e.target.value})}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-500 mb-2">Sort By</label>
                        <div className="relative">
                          <select 
                            className="w-full pl-3 pr-10 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg outline-none focus:ring-2 focus:ring-yellow-600 appearance-none"
                            value={filters.sortBy}
                            onChange={e => handleFilterChange('sortBy', e.target.value)}
                          >
                            <option value="newest">Newest First</option>
                            <option value="price-asc">Price: Low to High</option>
                            <option value="price-desc">Price: High to Low</option>
                            <option value="rating">Highest Rated</option>
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-500 mb-2">District</label>
                      <select 
                        className="w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg outline-none focus:ring-2 focus:ring-yellow-600"
                        value={filters.district}
                        onChange={e => handleFilterChange('district', e.target.value)}
                      >
                        <option value="">All Districts</option>
                        <option value="Chennai">Chennai</option>
                        <option value="Coimbatore">Coimbatore</option>
                        <option value="Madurai">Madurai</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-500 mb-2">Property Type</label>
                      <select 
                        className="w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg outline-none focus:ring-2 focus:ring-yellow-600"
                        value={filters.propertyType}
                        onChange={e => handleFilterChange('propertyType', e.target.value)}
                      >
                        <option value="">All Types</option>
                        <option value="Plot">Plot</option>
                        <option value="Villa">Villa</option>
                        <option value="Apartment">Apartment</option>
                        <option value="Commercial">Commercial</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-gray-500 mb-2">Price Range (₹)</label>
                      <div className="flex items-center space-x-2 mb-2">
                        <input 
                          type="number"
                          className="w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg outline-none focus:ring-2 focus:ring-yellow-600 text-sm"
                          placeholder="Min"
                          value={filters.minPrice}
                          onChange={e => handleFilterChange('minPrice', e.target.value)}
                        />
                        <span className="text-gray-400">-</span>
                        <input 
                          type="number"
                          className="w-full px-3 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg outline-none focus:ring-2 focus:ring-yellow-600 text-sm"
                          placeholder="Max"
                          value={filters.maxPrice}
                          onChange={e => handleFilterChange('maxPrice', e.target.value)}
                        />
                      </div>
                      <div className="relative h-2 bg-gray-100 rounded-full">
                        <input 
                          type="range"
                          min="0"
                          max="50000000"
                          step="100000"
                          value={filters.minPrice || 0}
                          onChange={e => handleFilterChange('minPrice', e.target.value)}
                          className="absolute w-full h-2 bg-transparent appearance-none pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-yellow-600"
                        />
                        <input 
                          type="range"
                          min="0"
                          max="50000000"
                          step="100000"
                          value={filters.maxPrice || 50000000}
                          onChange={e => handleFilterChange('maxPrice', e.target.value)}
                          className="absolute w-full h-2 bg-transparent appearance-none pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-yellow-600"
                        />
                      </div>
                    </div>

                    <button 
                      onClick={() => setIsFilterOpen(false)}
                      className="w-full bg-yellow-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-yellow-700 transition-colors mb-2"
                    >
                      Apply Filters
                    </button>
                    <button 
                      onClick={() => {
                        setFilters({ district: "", propertyType: "", minPrice: "", maxPrice: "", search: "", sortBy: "newest" });
                        setIsFilterOpen(false);
                      }}
                      className="w-full text-yellow-600 text-sm font-medium hover:underline"
                    >
                      Clear All Filters
                    </button>
                  </div>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Property Grid */}
        <main className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <PropertyCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredProperties.length > 0 ? (
            <section>
              <div className="flex items-center justify-between mb-8 border-b border-gray-100 pb-4">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <span className="w-2 h-8 bg-yellow-600 rounded-full"></span>
                  {[
                    { id: '', label: 'All Properties' },
                    { id: 'Apartment', label: 'Apartments' },
                    { id: 'Villa', label: 'Villas' },
                    { id: 'House', label: 'Houses' },
                    { id: 'Commercial', label: 'Commercial Properties' },
                    { id: 'Plot', label: 'Plots' }
                  ].find(c => c.id === filters.propertyType)?.label || 'Properties'}
                  <span className="text-sm font-normal text-gray-400 ml-2">({filteredProperties.length})</span>
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredProperties.map(property => (
                  <PropertyCard key={property.id} property={property} user={user} />
                ))}
              </div>
            </section>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
              <Search size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-xl font-bold text-gray-500">No properties found</h3>
              <p className="text-gray-300">Try adjusting your filters to find more results.</p>
            </div>
          )}

          {/* Recently Added Section - Only show when no category filter is active */}
          {!loading && properties.length > 0 && !filters.propertyType && !filters.search && !filters.district && (
            <div className="mt-16 pt-16 border-t border-gray-200">
              <div className="flex items-center justify-between mb-8 pb-4">
                <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                  <span className="w-2 h-8 bg-yellow-600 rounded-full"></span>
                  Recently Added
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-6">
                {[...properties]
                  .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
                  .slice(0, 5)
                  .map(property => (
                    <PropertyCard key={`recent-${property.id}`} property={property} user={user} />
                  ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

const ComparisonBar = () => {
  const { compareList, removeFromCompare, clearCompare } = useComparison();
  const [isOpen, setIsOpen] = useState(false);

  if (compareList.length === 0) return null;

  return (
    <>
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[80] w-[90%] max-w-2xl">
        <motion.div 
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4 overflow-x-auto pb-1 scrollbar-hide">
            {compareList.map(p => (
              <div key={p.id} className="relative flex-shrink-0">
                <img src={p.image_url} alt={p.title} className="w-12 h-12 rounded-lg object-cover border border-gray-100" referrerPolicy="no-referrer" />
                <button 
                  onClick={() => removeFromCompare(p.id)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow-sm hover:bg-red-600"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            {compareList.length < 3 && (
              <div className="w-12 h-12 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-300">
                <Layers size={20} />
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={clearCompare}
              className="text-gray-500 text-sm font-medium hover:text-red-500"
            >
              Clear
            </button>
            <button 
              onClick={() => setIsOpen(true)}
              disabled={compareList.length < 2}
              className="bg-yellow-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-yellow-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
            >
              Compare ({compareList.length})
            </button>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Property Comparison</h2>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>
              <div className="flex-1 overflow-auto p-6">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr>
                      <th className="p-4 border-b border-gray-100 bg-gray-50 font-bold text-gray-500 uppercase text-xs tracking-wider">Feature</th>
                      {compareList.map(p => (
                        <th key={p.id} className="p-4 border-b border-gray-100 min-w-[200px]">
                          <img src={p.image_url} alt={p.title} className="w-full h-32 object-cover rounded-xl mb-3" referrerPolicy="no-referrer" />
                          <div className="font-bold text-gray-900 line-clamp-1">{p.title}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    <tr>
                      <td className="p-4 font-semibold text-gray-600">Price</td>
                      {compareList.map(p => (
                        <td key={p.id} className="p-4 font-bold text-yellow-600">₹{p.price.toLocaleString('en-IN')}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-gray-600">Location</td>
                      {compareList.map(p => (
                        <td key={p.id} className="p-4 text-gray-700">{p.location}, {p.district}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-gray-600">Type</td>
                      {compareList.map(p => (
                        <td key={p.id} className="p-4 text-gray-700">{p.propertyType}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-4 font-semibold text-gray-600">Amenities</td>
                      {compareList.map(p => (
                        <td key={p.id} className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {p.amenities?.map(a => (
                              <span key={a} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{a}</span>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

const CollapsibleSection = ({ title, children, defaultOpen = false }: { title: string, children: React.ReactNode, defaultOpen?: boolean }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen || window.innerWidth >= 768);
  
  return (
    <div className="border-b border-gray-200 py-4 md:border-none md:py-0 md:mb-8">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full md:cursor-default md:pointer-events-none group"
      >
        <h2 className="text-xl md:text-2xl font-bold text-gray-900">{title}</h2>
        <ChevronDown 
          size={20} 
          className={cn(
            "md:hidden text-gray-500 transition-transform duration-300",
            isOpen && "rotate-180"
          )} 
        />
      </button>
      <AnimatePresence initial={false}>
        {(isOpen || window.innerWidth >= 768) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden md:!h-auto md:!opacity-100"
          >
            <div className="pt-4 md:pt-4">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const PropertyDetailPage = ({ user }: { user: UserType | null }) => {
 const { id } = useParams();
 const [property, setProperty] = useState<Property | null>(null);
 const [loading, setLoading] = useState(true);
 const [interested, setInterested] = useState(false);
 const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
 const [submittingReview, setSubmittingReview] = useState(false);
 const [activeImageIndex, setActiveImageIndex] = useState(0);
 const [showFullScreen, setShowFullScreen] = useState(false);
 const navigate = useNavigate();

 const fetchProperty = () => {
 fetch(`/api/properties/${id}`)
 .then(res => res.json())
 .then(data => {
 setProperty(data);
 setLoading(false);
 });
 };

  useEffect(() => {
    fetchProperty();
    
    // Track view
    const trackView = async () => {
      const token = localStorage.getItem("token");
      if (token && id) {
        try {
          await fetch(`/api/properties/${id}/view`, {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${token}`
            }
          });
        } catch (error) {
          console.error("Failed to track view:", error);
        }
      }
    };
    trackView();
  }, [id]);

 const handleInterest = async () => {
 const token = localStorage.getItem("token");
 if (!token) {
 navigate("/login");
 return;
 }

 const res = await fetch("/api/interests", {
 method: "POST",
 headers: {
 "Content-Type": "application/json",
 "Authorization": `Bearer ${token}`
 },
 body: JSON.stringify({ property_id: property?.id })
 });

 if (res.ok) {
 setInterested(true);
 }
 };

 const handleReviewSubmit = async (e: FormEvent) => {
 e.preventDefault();
 const token = localStorage.getItem("token");
 if (!token) {
 navigate("/login");
 return;
 }

 setSubmittingReview(true);
 const res = await fetch("/api/reviews", {
 method: "POST",
 headers: {
 "Content-Type": "application/json",
 "Authorization": `Bearer ${token}`
 },
 body: JSON.stringify({
 property_id: property?.id,
 rating: reviewForm.rating,
 comment: reviewForm.comment
 })
 });

 if (res.ok) {
 setReviewForm({ rating: 5, comment: "" });
 fetchProperty();
 }
 setSubmittingReview(false);
 };

 if (loading) return <PropertyDetailSkeleton />;
 if (!property) return <div className="max-w-7xl mx-auto px-4 py-20 text-center">Property not found</div>;

 const allImages = [property.image_url, ...(property.images || [])];

 return (
 <div className="max-w-6xl mx-auto px-4 py-12">
 <script type="application/ld+json">
   {JSON.stringify({
     "@context": "https://schema.org",
     "@type": "RealEstateListing",
     "name": property.title,
     "description": property.description,
     "image": property.image_url,
     "url": `${window.location.origin}/property/${property.id}`,
     "about": {
       "@type": "HomeAndHouse",
       "name": property.title,
       "description": property.description,
       "numberOfRooms": property.bedrooms,
       "numberOfBathroomsTotal": property.bathrooms,
       "floorSize": {
         "@type": "QuantitativeValue",
         "value": property.area,
         "unitCode": "SQF"
       },
       "address": {
         "@type": "PostalAddress",
         "addressLocality": property.location,
         "addressRegion": property.district,
         "addressCountry": "IN"
       }
     },
     "offers": {
       "@type": "Offer",
       "price": property.price,
       "priceCurrency": "INR",
       "availability": property.status === 'Available' ? "https://schema.org/InStock" : "https://schema.org/SoldOut"
     },
     "provider": {
       "@type": "RealEstateAgent",
       "name": "Suryapandian Real Estate",
       "image": "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1073&q=80",
       "telephone": "+91 98765 43210"
     }
   })}
 </script>
 <motion.div 
 initial={{ opacity: 0, y: 20 }}
 animate={{ opacity: 1, y: 0 }}
 className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-200"
 >
 {/* Image Gallery */}
 <div className="relative h-[500px] group">
 <AnimatePresence mode="wait">
 <motion.img 
 key={activeImageIndex}
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 src={allImages[activeImageIndex]} 
 alt={property.title}
 className="w-full h-full object-cover cursor-zoom-in"
 onClick={() => setShowFullScreen(true)}
 referrerPolicy="no-referrer"
 />
 </AnimatePresence>
 
 <div className="absolute top-4 left-4 z-10">
 <SaveButton propertyId={property.id} user={user} />
 </div>

 <div className="absolute top-4 right-4 z-10 flex gap-2">
 <button 
 onClick={() => setShowFullScreen(true)}
 className="bg-white/90 backdrop-blur-sm p-2 rounded-full text-gray-700 shadow-md hover:bg-white transition-all"
 >
 <Maximize2 size={20} />
 </button>
 </div>

 {allImages.length > 1 && (
 <>
 <button 
 onClick={() => setActiveImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1))}
 className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm p-3 rounded-full text-gray-800 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
 >
 <ArrowLeft size={24} />
 </button>
 <button 
 onClick={() => setActiveImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1))}
 className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm p-3 rounded-full text-gray-800 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
 >
 <ArrowRight size={24} />
 </button>
 </>
 )}

 <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 bg-black/20 backdrop-blur-sm p-2 rounded-full">
 {allImages.map((_, i) => (
 <button 
 key={i}
 onClick={() => setActiveImageIndex(i)}
 className={cn(
 "w-2.5 h-2.5 rounded-full transition-all",
 i === activeImageIndex ? "bg-white w-6" : "bg-white/50 hover:bg-white/80"
 )}
 />
 ))}
 </div>
 </div>

 {/* Thumbnails */}
 {allImages.length > 1 && (
 <div className="flex gap-4 p-4 bg-gray-50 border-b border-gray-100 overflow-x-auto">
 {allImages.map((img, i) => (
 <button 
 key={i}
 onClick={() => setActiveImageIndex(i)}
 className={cn(
 "relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all",
 i === activeImageIndex ? "border-yellow-600 scale-105 shadow-md" : "border-transparent opacity-70 hover:opacity-100"
 )}
 >
 <img src={img} alt={`Property image ${i + 1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
 </button>
 ))}
 </div>
 )}
 
 <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
 <div className="lg:col-span-2 space-y-10">
 <div>
 <div className="flex items-center gap-2 text-yellow-600 font-bold text-sm uppercase tracking-widest mb-2">
 <MapPin size={16} />
 {property.location}, {property.district}
 </div>
 <h1 className="text-4xl font-bold text-gray-900 mb-4">{property.title}</h1>
 <div className="flex items-center gap-6 text-gray-500">
 <div className="flex items-center gap-2">
 <TrendingUp size={18} className="text-yellow-600" />
 <span className="font-medium">{property.views || 0} Views</span>
 </div>
 <div className="flex items-center gap-2">
 <Layers size={18} className="text-yellow-600" />
 <span className="font-medium">{property.propertyType}</span>
 </div>
 </div>
 </div>

 <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
 <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center">
 <IndianRupee className="mx-auto text-yellow-600 mb-2" size={24} />
 <div className="text-xs text-gray-400 uppercase font-bold">Price</div>
 <div className="text-lg font-bold text-gray-900">₹{(property.price / 100000).toFixed(1)}L</div>
 </div>
 <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center">
 <MapPin className="mx-auto text-yellow-600 mb-2" size={24} />
 <div className="text-xs text-gray-400 uppercase font-bold">District</div>
 <div className="text-lg font-bold text-gray-900">{property.district}</div>
 </div>
 <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center">
 <Info className="mx-auto text-yellow-600 mb-2" size={24} />
 <div className="text-xs text-gray-400 uppercase font-bold">Status</div>
 <div className="text-lg font-bold text-gray-900 capitalize">{property.status}</div>
 </div>
 </div>

 <div>
 <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
 <p className="text-gray-600 leading-relaxed text-lg">
 {property.description}
 </p>
 </div>

 {property.amenities && property.amenities.length > 0 && (
 <div>
 <h2 className="text-2xl font-bold text-gray-900 mb-4">Amenities</h2>
 <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
 {property.amenities.map(amenity => (
 <div key={amenity} className="flex items-center gap-3 text-gray-700 bg-gray-50 p-3 rounded-xl border border-gray-100">
 <div className="w-2 h-2 bg-yellow-600 rounded-full" />
 <span className="font-medium">{amenity}</span>
 </div>
 ))}
 </div>
 </div>
 )}

 {/* Location Map */}
 <div>
 <h2 className="text-2xl font-bold text-gray-900 mb-4">Location Map</h2>
 <div className="h-[400px] rounded-3xl overflow-hidden border border-gray-200 shadow-inner relative">
 <iframe 
 title="Property Location Map"
 width="100%" 
 height="100%" 
 frameBorder="0" 
 style={{ border: 0 }}
 src={`https://www.google.com/maps/embed/v1/place?key=YOUR_API_KEY&q=${property.coordinates?.lat},${property.coordinates?.lng}&zoom=15`}
 allowFullScreen
 ></iframe>
 <div className="absolute bottom-4 right-4 flex gap-2">
 <a 
 href={`https://www.google.com/maps/dir/?api=1&destination=${property.coordinates?.lat},${property.coordinates?.lng}`}
 target="_blank"
 rel="noopener noreferrer"
 className="bg-white text-gray-900 px-4 py-2 rounded-xl font-bold shadow-lg flex items-center gap-2 hover:bg-gray-50 transition-all border border-gray-200"
 >
 <MapPin size={18} className="text-yellow-600" />
 Get Directions
 </a>
 </div>
 </div>
 <p className="mt-3 text-sm text-gray-400 italic flex items-center gap-2">
 <Info size={14} />
 Exact location will be shared after verification.
 </p>
 </div>

 <div className="pt-8 border-t border-gray-200">
 <div className="flex items-center justify-between mb-6">
 <h2 className="text-2xl font-bold text-gray-900">Reviews ({property.reviewCount})</h2>
 {property.avgRating !== undefined && property.avgRating > 0 && (
 <div className="flex items-center bg-yellow-900/30 px-3 py-1 rounded-full">
 <Star size={18} className="text-yellow-600 mr-1" fill="currentColor" />
 <span className="text-yellow-600 font-bold">{property.avgRating.toFixed(1)}</span>
 </div>
 )}
 </div>

 {user ? (
 <form onSubmit={handleReviewSubmit} className="bg-gray-50 p-8 rounded-3xl mb-10 border border-gray-100">
 <h3 className="text-xl font-bold text-gray-900 mb-6">Share your experience</h3>
 <div className="flex items-center space-x-3 mb-6">
 {[1, 2, 3, 4, 5].map((star) => (
 <button
 key={star}
 type="button"
 onClick={() => setReviewForm({ ...reviewForm, rating: star })}
 className={cn(
 "transition-all hover:scale-110",
 star <= reviewForm.rating ? "text-yellow-600" : "text-gray-300"
 )}
 >
 <Star size={32} fill={star <= reviewForm.rating ? "currentColor" : "none"} />
 </button>
 ))}
 </div>
 <textarea
 required
 value={reviewForm.comment}
 onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
 placeholder="What did you like about this property?"
 className="w-full px-5 py-4 bg-white border border-gray-200 text-gray-900 rounded-2xl focus:ring-2 focus:ring-yellow-600 outline-none resize-none mb-6 shadow-sm"
 rows={4}
 ></textarea>
 <button
 disabled={submittingReview}
 type="submit"
 className="bg-yellow-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-yellow-700 transition-all disabled:opacity-50 shadow-lg"
 >
 {submittingReview ? "Submitting..." : "Post Review"}
 </button>
 </form>
 ) : (
 <div className="bg-gray-50 p-8 rounded-3xl mb-10 text-center border border-gray-100">
 <p className="text-gray-600 font-medium mb-4">Want to leave a review?</p>
 <Link to="/login" className="inline-block bg-white text-yellow-600 border border-yellow-600 px-6 py-2 rounded-xl font-bold hover:bg-yellow-600 hover:text-white transition-all">Log in to share your experience</Link>
 </div>
 )}

 <div className="space-y-8">
 {property.reviews && property.reviews.length > 0 ? (
 property.reviews.map((review) => (
 <div key={review.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
 <div className="flex justify-between items-start mb-4">
 <div className="flex items-center gap-3">
 <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-700 font-bold">
 {review.user_name.charAt(0)}
 </div>
 <div>
 <span className="font-bold text-gray-900">{review.user_name}</span>
 <div className="flex items-center mt-0.5">
 {[1, 2, 3, 4, 5].map((star) => (
 <Star
 key={star}
 size={12}
 className={star <= review.rating ? "text-yellow-600" : "text-gray-300"}
 fill={star <= review.rating ? "currentColor" : "none"}
 />
 ))}
 </div>
 </div>
 </div>
 <span className="text-xs text-gray-400 font-medium">
 {new Date(review.created_at).toLocaleDateString()}
 </span>
 </div>
 <p className="text-gray-600 leading-relaxed">{review.comment}</p>
 </div>
 ))
 ) : (
 <div className="text-center py-12 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
 <MessageSquare size={40} className="mx-auto text-gray-300 mb-3" />
 <p className="text-gray-400">No reviews yet. Be the first to review!</p>
 </div>
 )}
 </div>
 </div>
 </div>

 <div className="space-y-8">
 {/* Contact Card */}
 <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 sticky top-24">
 <h3 className="text-2xl font-bold text-gray-900 mb-6">Contact Owner</h3>
 <div className="space-y-4 mb-8">
 <a 
 href={`tel:${property.owner_phone}`}
 className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-yellow-600 transition-all group"
 >
 <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600 group-hover:bg-yellow-600 group-hover:text-white transition-all">
 <Phone size={20} />
 </div>
 <div>
 <div className="text-xs text-gray-400 font-bold uppercase">Call Now</div>
 <div className="text-gray-900 font-bold">{property.owner_phone}</div>
 </div>
 </a>
 <a 
 href={`mailto:${property.owner_email}`}
 className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-yellow-600 transition-all group"
 >
 <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center text-yellow-600 group-hover:bg-yellow-600 group-hover:text-white transition-all">
 <Mail size={20} />
 </div>
 <div>
 <div className="text-xs text-gray-400 font-bold uppercase">Email Owner</div>
 <div className="text-gray-900 font-bold truncate max-w-[150px]">{property.owner_email}</div>
 </div>
 </a>
 <a 
 href={`https://wa.me/${property.owner_phone?.replace(/\D/g, '')}?text=Hi, I'm interested in your property: ${property.title}`}
 target="_blank"
 rel="noopener noreferrer"
 className="flex items-center gap-4 p-4 bg-green-50 rounded-2xl border border-green-100 hover:border-green-500 transition-all group"
 >
 <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600 group-hover:bg-green-600 group-hover:text-white transition-all">
 <MessageCircle size={20} />
 </div>
 <div>
 <div className="text-xs text-green-400 font-bold uppercase">WhatsApp</div>
 <div className="text-green-900 font-bold">Chat with Owner</div>
 </div>
 </a>
 </div>

 <div className="pt-6 border-t border-gray-100">
 <h4 className="font-bold text-gray-900 mb-4">Register Interest</h4>
 {interested ? (
 <div className="bg-green-50 text-green-700 p-4 rounded-2xl text-center font-bold flex items-center justify-center gap-2">
 <CheckCircle size={20} />
 Interest Registered!
 </div>
 ) : (
 <button 
 onClick={handleInterest}
 className="w-full bg-yellow-600 text-white py-4 rounded-2xl font-bold hover:bg-yellow-700 transition-all shadow-lg hover:shadow-yellow-600/20"
 >
 Express Interest
 </button>
 )}
 <p className="mt-4 text-xs text-gray-400 text-center">
 By clicking, you agree to share your contact details with the owner.
 </p>
 </div>
 </div>
 </div>
 </div>
 </motion.div>

 {/* Full Screen Preview */}
 <AnimatePresence>
 {showFullScreen && (
 <motion.div 
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 className="fixed inset-0 z-[300] bg-black flex items-center justify-center p-4"
 >
 <button 
 onClick={() => setShowFullScreen(false)}
 className="absolute top-8 right-8 text-white/70 hover:text-white p-2 bg-white/10 rounded-full backdrop-blur-md transition-all"
 >
 <X size={32} />
 </button>
 <div className="relative w-full max-w-6xl h-full flex items-center justify-center">
 <motion.img 
 key={activeImageIndex}
 initial={{ scale: 0.9, opacity: 0 }}
 animate={{ scale: 1, opacity: 1 }}
 src={allImages[activeImageIndex]} 
 className="max-w-full max-h-full object-contain"
 />
 
 {allImages.length > 1 && (
 <>
 <button 
 onClick={() => setActiveImageIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1))}
 className="absolute left-0 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 backdrop-blur-md p-4 rounded-full text-white transition-all"
 >
 <ArrowLeft size={32} />
 </button>
 <button 
 onClick={() => setActiveImageIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1))}
 className="absolute right-0 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/20 backdrop-blur-md p-4 rounded-full text-white transition-all"
 >
 <ArrowRight size={32} />
 </button>
 </>
 )}
 </div>
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 );
};

const AboutPage = () => (
 <div className="max-w-4xl mx-auto px-4 py-20">
 <h1 className="text-4xl font-bold text-gray-900 mb-8">About CasaBlue</h1>
 <div className="prose prose-invert max-w-none space-y-6 text-lg text-gray-600">
 <p>
 CasaBlue Real Estate is a premier property management and sales firm dedicated to providing exceptional real estate experiences across Tamil Nadu. Inspired by modern architecture and customer-centric values, we strive to make dream homes accessible to everyone.
 </p>
 <p>
 With over a decade of experience in the industry, our team of experts understands the nuances of the local market, ensuring that our clients get the best value for their investment. Whether you are looking for a luxury villa in Chennai or a cozy apartment in Coimbatore, CasaBlue is your trusted partner.
 </p>
 <h2 className="text-2xl font-bold text-yellow-600 pt-4">Our Services</h2>
 <ul className="list-disc pl-6 space-y-2">
 <li>Residential Property Sales</li>
 <li>Luxury Villa Developments</li>
 <li>Property Consultation & Valuation</li>
 <li>Legal & Documentation Support</li>
 </ul>
 </div>
 </div>
);

const SuccessPage = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl border border-gray-100 text-center"
      >
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Message Sent!</h1>
        <p className="text-gray-500 mb-8 leading-relaxed">
          Thank you for reaching out to CasaBlue. We have received your inquiry and our team will get back to you within 24 hours.
        </p>
        <div className="space-y-3">
          <button 
            onClick={() => navigate("/")}
            className="w-full py-3 bg-yellow-600 text-white font-bold rounded-xl hover:bg-yellow-700 transition-colors shadow-lg shadow-yellow-600/20"
          >
            Back to Home
          </button>
          <button 
            onClick={() => navigate("/properties")}
            className="w-full py-3 bg-white text-gray-900 font-bold rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            Browse Properties
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const ContactPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({ name: "", email: "", message: "" });
  const [touched, setTouched] = useState({ name: false, email: false, message: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showNotification } = useNotification();

  const validateField = (name: string, value: string) => {
    let error = "";
    if (name === "name") {
      if (!value.trim()) error = "Name is required";
    } else if (name === "email") {
      if (!value.trim()) {
        error = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(value)) {
        error = "Please enter a valid email address";
      }
    } else if (name === "message") {
      if (!value.trim()) {
        error = "Message is required";
      } else if (value.trim().length < 10) {
        error = "Message must be at least 10 characters long";
      }
    }
    return error;
  };

  const handleBlur = (field: string) => {
    setTouched({ ...touched, [field]: true });
    const error = validateField(field, (formData as any)[field]);
    setErrors({ ...errors, [field]: error });
  };

  const validate = () => {
    const newErrors = {
      name: validateField("name", formData.name),
      email: validateField("email", formData.email),
      message: validateField("message", formData.message),
    };
    setErrors(newErrors);
    setTouched({ name: true, email: true, message: true });
    return !newErrors.name && !newErrors.email && !newErrors.message;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      try {
        const res = await fetch("/api/inquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData)
        });
        
        if (res.ok) {
          showNotification("Message sent successfully!", "success");
          navigate("/success");
        } else {
          const data = await res.json();
          showNotification(data.error || "Failed to send message", "error");
        }
      } catch (error) {
        showNotification("An error occurred. Please try again.", "error");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 grid grid-cols-1 md:grid-cols-2 gap-12">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-6">Get in Touch</h1>
        <p className="text-gray-500 text-lg mb-8">
          Have questions about a property or want to list your own? Our team is here to help you 24/7.
        </p>
        
        <div className="space-y-6">
          <div className="flex items-start space-x-4">
            <div className="bg-yellow-900/30 p-3 rounded-xl text-yellow-600">
              <MapPin size={24} />
            </div>
            <div>
              <h4 className="font-bold text-gray-900">Our Office</h4>
              <p className="text-gray-400">123 Blue Street, Adyar, Chennai - 600020</p>
            </div>
          </div>
          <div className="flex items-start space-x-4">
            <div className="bg-yellow-900/30 p-3 rounded-xl text-yellow-600">
              <Phone size={24} />
            </div>
            <div>
              <h4 className="font-bold text-gray-900">Call Us</h4>
              <p className="text-gray-400">+91 44 1234 5678</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-200">
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Name</label>
              <input 
                type="text" 
                className={cn(
                  "w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all",
                  touched.name && errors.name ? "border-red-500 ring-1 ring-red-500" : "border-gray-300"
                )}
                placeholder="Your Name"
                value={formData.name}
                onBlur={() => handleBlur("name")}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (touched.name) {
                    const error = validateField("name", e.target.value);
                    setErrors({ ...errors, name: error });
                  }
                }}
              />
              {touched.name && errors.name && <p className="text-red-500 text-xs mt-1 font-medium">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Email</label>
              <input 
                type="email" 
                className={cn(
                  "w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all",
                  touched.email && errors.email ? "border-red-500 ring-1 ring-red-500" : "border-gray-300"
                )}
                placeholder="your@email.com"
                value={formData.email}
                onBlur={() => handleBlur("email")}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  if (touched.email) {
                    const error = validateField("email", e.target.value);
                    setErrors({ ...errors, email: error });
                  }
                }}
              />
              {touched.email && errors.email && <p className="text-red-500 text-xs mt-1 font-medium">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">Message</label>
              <textarea 
                rows={4} 
                className={cn(
                  "w-full px-4 py-2 bg-white border rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none resize-none transition-all",
                  touched.message && errors.message ? "border-red-500 ring-1 ring-red-500" : "border-gray-300"
                )}
                placeholder="How can we help?"
                value={formData.message}
                onBlur={() => handleBlur("message")}
                onChange={(e) => {
                  setFormData({ ...formData, message: e.target.value });
                  if (touched.message) {
                    const error = validateField("message", e.target.value);
                    setErrors({ ...errors, message: error });
                  }
                }}
              ></textarea>
              {touched.message && errors.message && <p className="text-red-500 text-xs mt-1 font-medium">{errors.message}</p>}
            </div>
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-yellow-600 text-white py-3 rounded-xl font-bold hover:bg-yellow-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                  Sending...
                </>
              ) : "Send Message"}
            </button>
          </form>
      </div>
    </div>
  );
};

const LoginPage = ({ onLogin }: { onLogin: (user: UserType, token: string) => void }) => {
 const [email, setEmail] = useState("");
 const [password, setPassword] = useState("");
 const [error, setError] = useState("");
 const navigate = useNavigate();
 const { showNotification } = useNotification();

 const handleSubmit = async (e: FormEvent) => {
 e.preventDefault();
 const res = await fetch("/api/login", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ email, password })
 });
 const data = await res.json();
 if (res.ok) {
 onLogin(data.user, data.token);
 showNotification("Login successful", "success");
 navigate(data.user.role === 'admin' ? "/admin" : "/");
 } else {
 setError(data.error);
 showNotification(data.error || "Login failed", "error");
 }
 };

 return (
 <div className="max-w-md mx-auto px-4 py-20">
 <div className="bg-white p-8 rounded-3xl shadow-xl border border-zinc-200 ">
 <div className="flex justify-center mb-6">
 
 </div>
 <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Login</h1>
 {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium">{error}</div>}
 <form onSubmit={handleSubmit} className="space-y-4">
 <div>
 <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
 <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none" />
 </div>
 <div>
 <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
 <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none" />
 </div>
 <div className="flex justify-end">
 <Link to="/forgot-password" size="sm" className="text-sm text-yellow-600 hover:underline font-medium">
 Forgot Password?
 </Link>
 </div>
 <button type="submit" className="w-full bg-yellow-600 text-white py-3 rounded-xl font-bold hover:bg-yellow-700 transition-all shadow-lg">Sign In</button>
 </form>
 <p className="mt-6 text-center text-gray-500 ">
 Don't have an account? <Link to="/register" className="text-yellow-600 font-bold hover:underline">Register here</Link>
 </p>
 </div>
 </div>
 );
};

const RegisterPage = () => {
 const [formData, setFormData] = useState({ name: "", email: "", password: "", phone: "" });
 const [error, setError] = useState("");
 const navigate = useNavigate();
 const { showNotification } = useNotification();

 const handleSubmit = async (e: FormEvent) => {
 e.preventDefault();
 const res = await fetch("/api/register", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify(formData)
 });
 if (res.ok) {
 showNotification("Registration successful", "success");
 navigate("/login");
 } else {
 const data = await res.json();
 setError(data.error);
 showNotification(data.error || "Registration failed", "error");
 }
 };

 return (
 <div className="max-w-md mx-auto px-4 py-20">
 <div className="bg-white p-8 rounded-3xl shadow-xl border border-zinc-200 ">
 <div className="flex justify-center mb-6">
 
 </div>
 <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Register</h1>
 {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium">{error}</div>}
 <form onSubmit={handleSubmit} className="space-y-4">
 <div>
 <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
 <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none" />
 </div>
 <div>
 <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
 <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none" />
 </div>
 <div>
 <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
 <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none" placeholder="+91 98765 43210" />
 </div>
 <div>
 <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
 <input required type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none" />
 <PasswordStrengthMeter password={formData.password} />
 </div>
 <button type="submit" className="w-full bg-yellow-600 text-white py-3 rounded-xl font-bold hover:bg-yellow-700 transition-all shadow-lg">Register</button>
 </form>
 <p className="mt-6 text-center text-gray-500 ">
 Already have an account? <Link to="/login" className="text-yellow-600 font-bold hover:underline">Login here</Link>
 </p>
 </div>
 </div>
 );
};

const ForgotPasswordPage = () => {
 const [email, setEmail] = useState("");
 const [message, setMessage] = useState("");
 const [debugLink, setDebugLink] = useState("");
 const [loading, setLoading] = useState(false);

 const handleSubmit = async (e: FormEvent) => {
 e.preventDefault();
 setLoading(true);
 const res = await fetch("/api/forgot-password", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ email })
 });
 const data = await res.json();
 setMessage(data.message);
 if (data.debugLink) setDebugLink(data.debugLink);
 setLoading(false);
 };

 return (
 <div className="max-w-md mx-auto px-4 py-20">
 <div className="bg-white p-8 rounded-3xl shadow-xl border border-zinc-200 ">
 <div className="flex justify-center mb-6">
 
 </div>
 <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Forgot Password</h1>
 <p className="text-gray-500 text-center mb-6">Enter your email address and we'll send you a link to reset your password.</p>
 
 {message ? (
 <div className="space-y-4">
 <div className="bg-green-50 text-green-700 p-4 rounded-xl text-center font-medium">
 {message}
 </div>
 {debugLink && (
 <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
 <p className="text-xs font-bold text-yellow-800 uppercase mb-2">Debug Link (Development Only):</p>
 <Link to={debugLink.replace(window.location.origin, '')} className="text-yellow-600 break-all hover:underline text-sm">
 {debugLink}
 </Link>
 </div>
 )}
 <Link to="/login" className="block w-full text-center text-yellow-600 font-bold hover:underline mt-4">
 Back to Login
 </Link>
 </div>
 ) : (
 <form onSubmit={handleSubmit} className="space-y-4">
 <div>
 <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
 <input 
 required 
 type="email" 
 value={email} 
 onChange={e => setEmail(e.target.value)} 
 className="w-full px-4 py-2 bg-gray-50 border border-gray-200 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none" 
 placeholder="your@email.com"
 />
 </div>
 <button 
 disabled={loading}
 type="submit" 
 className="w-full bg-yellow-600 text-white py-3 rounded-xl font-bold hover:bg-yellow-700 transition-all shadow-lg disabled:opacity-50"
 >
 {loading ? "Sending..." : "Send Reset Link"}
 </button>
 <Link to="/login" className="block text-center text-gray-500 font-medium hover:text-yellow-600 mt-4">
 Cancel
 </Link>
 </form>
 )}
 </div>
 </div>
 );
};

const ResetPasswordPage = () => {
 const [searchParams] = useSearchParams();
 const token = searchParams.get("token");
 const [password, setPassword] = useState("");
 const [confirmPassword, setConfirmPassword] = useState("");
 const [message, setMessage] = useState("");
 const [error, setError] = useState("");
 const [loading, setLoading] = useState(false);
 const navigate = useNavigate();

 const handleSubmit = async (e: FormEvent) => {
 e.preventDefault();
 if (password !== confirmPassword) {
 setError("Passwords do not match");
 return;
 }
 
 setLoading(true);
 const res = await fetch("/api/reset-password", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ token, password })
 });
 const data = await res.json();
 
 if (res.ok) {
 setMessage(data.message);
 setTimeout(() => navigate("/login"), 3000);
 } else {
 setError(data.error);
 }
 setLoading(false);
 };

 if (!token) {
 return (
 <div className="max-w-md mx-auto px-4 py-20 text-center">
 <div className="bg-white p-8 rounded-3xl shadow-xl border border-zinc-200 ">
 <div className="flex justify-center mb-6">
 
 </div>
 <h1 className="text-2xl font-bold text-red-600 mb-4">Invalid Link</h1>
 <p className="text-gray-500 mb-6">The password reset link is invalid or has expired.</p>
 <Link to="/forgot-password" title="Forgot Password" className="text-yellow-600 font-bold hover:underline">Request a new link</Link>
 </div>
 </div>
 );
 }

 return (
 <div className="max-w-md mx-auto px-4 py-20">
 <div className="bg-white p-8 rounded-3xl shadow-xl border border-zinc-200 ">
 <div className="flex justify-center mb-6">
 
 </div>
 <h1 className="text-3xl font-bold text-gray-900 mb-6 text-center">Reset Password</h1>
 
 {message ? (
 <div className="text-center">
 <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-4 font-medium">
 {message}
 </div>
 <p className="text-gray-500 ">Redirecting to login...</p>
 </div>
 ) : (
 <form onSubmit={handleSubmit} className="space-y-4">
 {error && <div className="bg-red-100 text-red-600 p-3 rounded-lg text-sm font-medium">{error}</div>}
 <div>
 <label className="block text-sm font-semibold text-gray-700 mb-1">New Password</label>
 <input 
 required 
 type="password" 
 value={password} 
 onChange={e => setPassword(e.target.value)} 
 className="w-full px-4 py-2 bg-gray-50 border border-gray-200 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none" 
 />
 <PasswordStrengthMeter password={password} />
 </div>
 <div>
 <label className="block text-sm font-semibold text-gray-700 mb-1">Confirm New Password</label>
 <input 
 required 
 type="password" 
 value={confirmPassword} 
 onChange={e => setConfirmPassword(e.target.value)} 
 className="w-full px-4 py-2 bg-gray-50 border border-gray-200 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none" 
 />
 </div>
 <button 
 disabled={loading}
 type="submit" 
 className="w-full bg-yellow-600 text-white py-3 rounded-xl font-bold hover:bg-yellow-700 transition-all shadow-lg disabled:opacity-50"
 >
 {loading ? "Updating..." : "Reset Password"}
 </button>
 </form>
 )}
 </div>
 </div>
 );
};

const AdminAnalytics = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("/api/admin/analytics", { headers: { "Authorization": `Bearer ${token}` } })
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="h-96 flex items-center justify-center"><div className="w-12 h-12 border-4 border-yellow-600/20 border-t-yellow-600 rounded-full animate-spin"></div></div>;

  const COLORS = ['#D97706', '#059669', '#2563EB', '#7C3AED', '#DB2777'];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Users', value: data.stats.totalUsers, icon: Users, color: 'bg-blue-50 text-blue-600' },
          { label: 'Total Properties', value: data.stats.totalProperties, icon: HomeIcon, color: 'bg-yellow-50 text-yellow-600' },
          { label: 'Total Inquiries', value: data.stats.totalInquiries, icon: MessageSquare, color: 'bg-green-50 text-green-600' },
          { label: 'Total Interests', value: data.stats.totalInterests, icon: Heart, color: 'bg-red-50 text-red-600' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4"
          >
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center", stat.color)}>
              <stat.icon size={28} />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-500">{stat.label}</div>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Most Viewed Properties */}
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <TrendingUp className="text-yellow-600" />
            Most Viewed Properties
          </h3>
          <div className="h-[300px] w-full">
            {data.mostViewedProperties && data.mostViewedProperties.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.mostViewedProperties}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="title" hide />
                  <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    cursor={{ fill: '#f9fafb' }}
                  />
                  <Bar dataKey="views" fill="#D97706" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">No data available</div>
            )}
          </div>
          <div className="mt-4 space-y-3">
            {data.mostViewedProperties && data.mostViewedProperties.map((p: any, i: number) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-600 font-medium truncate max-w-[200px]">{p.title}</span>
                <span className="text-yellow-600 font-bold">{p.views} views</span>
              </div>
            ))}
          </div>
        </div>

        {/* Property Type Distribution */}
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Layers className="text-yellow-600" />
            Property Types
          </h3>
          <div className="h-[300px] w-full">
            {data.propertyTypeStats && data.propertyTypeStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.propertyTypeStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="_id"
                  >
                    {data.propertyTypeStats.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">No data available</div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Inquiries */}
      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <MessageSquare className="text-yellow-600" />
          Recent Inquiries
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                <th className="pb-4 px-4">Name</th>
                <th className="pb-4 px-4">Email</th>
                <th className="pb-4 px-4">Message</th>
                <th className="pb-4 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.recentInquiries.map((inquiry: any) => (
                <tr key={inquiry._id} className="text-sm hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4 font-bold text-gray-900">{inquiry.name}</td>
                  <td className="py-4 px-4 text-gray-500">{inquiry.email}</td>
                  <td className="py-4 px-4 text-gray-500 line-clamp-1 max-w-xs">{inquiry.message}</td>
                  <td className="py-4 px-4 text-gray-400">{new Date(inquiry.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const ConfirmationModal = ({ isOpen, message, onConfirm, onCancel }: { isOpen: boolean, message: string, onConfirm: () => void, onCancel: () => void }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 text-center"
      >
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trash2 size={32} />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Confirm Deletion</h3>
        <p className="text-gray-500 mb-8">{message}</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <button 
            onClick={onCancel} 
            className="flex-1 px-6 py-3 rounded-xl text-gray-600 bg-gray-100 hover:bg-gray-200 font-bold transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm} 
            className="flex-1 px-6 py-3 rounded-xl bg-red-600 text-white hover:bg-red-700 font-bold transition-all shadow-lg hover:shadow-red-600/20"
          >
            Confirm
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const Pagination = ({ currentPage, totalPages, onPageChange }: { currentPage: number, totalPages: number, onPageChange: (page: number) => void }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t border-gray-200">
      <div className="text-sm text-gray-500">
        Page <span className="font-medium text-gray-900">{currentPage}</span> of <span className="font-medium text-gray-900">{totalPages}</span>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
        >
          Previous
        </button>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
        >
          Next
        </button>
      </div>
    </div>
  );
};

const AdminDashboard = () => {
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [interests, setInterests] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  
  const ITEMS_PER_PAGE = 10;
  const [visitorsPage, setVisitorsPage] = useState(1);
  const [interestsPage, setInterestsPage] = useState(1);
  const [inquiriesPage, setInquiriesPage] = useState(1);
 const [propertyToDelete, setPropertyToDelete] = useState<string | null>(null);
 const { showNotification } = useNotification();
 
 const activeTab = (searchParams.get('tab') as 'analytics' | 'visitors' | 'interests' | 'inquiries' | 'properties' | 'add') || 'analytics';
 
 const setActiveTab = (tab: string) => {
 setSearchParams({ tab });
 };

 const [editingProperty, setEditingProperty] = useState<Property | null>(null);
 const [formData, setFormData] = useState({
 title: "", price: "", location: "", propertyType: "Land", district: "", description: "", image_url: "", status: "Available", owner_phone: "", owner_email: ""
 });

 const fetchProperties = () => {
 fetch("/api/properties")
 .then(res => res.json())
 .then(setProperties);
 };

 useEffect(() => {
 const token = localStorage.getItem("token");
 fetch("/api/admin/visitors", { headers: { "Authorization": `Bearer ${token}` } })
 .then(res => res.json())
 .then(setVisitors);
 fetch("/api/admin/interests", { headers: { "Authorization": `Bearer ${token}` } })
 .then(res => res.json())
 .then(setInterests);
 fetch("/api/admin/inquiries", { headers: { "Authorization": `Bearer ${token}` } })
 .then(res => res.json())
 .then(setInquiries);
 fetchProperties();
 }, []);

 // Pre-fill form when editingProperty changes
 useEffect(() => {
 if (editingProperty) {
 setFormData({
 title: editingProperty.title,
 price: editingProperty.price.toString(),
 location: editingProperty.location,
 propertyType: editingProperty.propertyType,
 district: editingProperty.district,
 description: editingProperty.description,
 image_url: editingProperty.image_url,
 status: editingProperty.status || "Available",
 owner_phone: editingProperty.owner_phone || "",
 owner_email: editingProperty.owner_email || ""
 });
 } else {
 setFormData({
 title: "", price: "", location: "", propertyType: "Land", district: "", description: "", image_url: "", status: "Available", owner_phone: "", owner_email: ""
 });
 }
 }, [editingProperty]);

 const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (file) {
 const reader = new FileReader();
 reader.onloadend = () => {
 setFormData({ ...formData, image_url: reader.result as string });
 };
 reader.readAsDataURL(file);
 }
 };

 const handleAddProperty = async (e: FormEvent) => {
 e.preventDefault();
 const token = localStorage.getItem("token");
 const res = await fetch("/api/admin/properties", {
 method: "POST",
 headers: { 
 "Content-Type": "application/json",
 "Authorization": `Bearer ${token}`
 },
 body: JSON.stringify({
 ...formData,
 price: parseInt(formData.price)
 })
 });
 if (res.ok) {
 alert("Property added successfully!");
 setFormData({ title: "", price: "", location: "", propertyType: "Land", district: "", description: "", image_url: "", status: "Available", owner_phone: "", owner_email: "" });
 fetchProperties();
 setActiveTab('properties');
 }
 };

 const handleUpdateProperty = async (e: FormEvent) => {
 e.preventDefault();
 if (!editingProperty) return;
 const token = localStorage.getItem("token");
 const res = await fetch(`/api/admin/properties/${editingProperty.id}`, {
 method: "PUT",
 headers: { 
 "Content-Type": "application/json",
 "Authorization": `Bearer ${token}`
 },
 body: JSON.stringify({
 ...formData,
 price: parseInt(formData.price)
 })
 });
 if (res.ok) {
 alert("Property updated successfully!");
 setEditingProperty(null);
 fetchProperties();
 setActiveTab('properties');
 }
 };

 const togglePropertyStatus = async (p: Property) => {
 const token = localStorage.getItem("token");
 const newStatus = p.status === 'Available' ? 'Sold' : 'Available';
 const res = await fetch(`/api/admin/properties/${p.id}`, {
 method: "PUT",
 headers: { 
 "Content-Type": "application/json",
 "Authorization": `Bearer ${token}`
 },
 body: JSON.stringify({
 ...p,
 status: newStatus
 })
 });
 if (res.ok) {
 fetchProperties();
 }
 };

 const handleDeleteProperty = async (id: string) => {
 try {
 const token = localStorage.getItem("token");
 const res = await fetch(`/api/admin/properties/${id}`, {
 method: "DELETE",
 headers: { "Authorization": `Bearer ${token}` }
 });
 if (res.ok) {
 showNotification("Property deleted successfully!", "success");
 fetchProperties();
 setPropertyToDelete(null);
 } else {
 const data = await res.json();
 showNotification(data.error || "Failed to delete property", "error");
 }
 } catch (error) {
 showNotification("An error occurred while deleting", "error");
 }
 };

  return (
  <div className="max-w-7xl mx-auto px-4 py-12">
  <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
  <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
  <div className="flex bg-white p-1 rounded-xl overflow-x-auto whitespace-nowrap">
  <button 
  onClick={() => setActiveTab('analytics')}
  className={cn("px-4 py-2 rounded-lg font-semibold transition-all", activeTab === 'analytics' ? "bg-gray-50 text-yellow-600 shadow-sm" : "text-gray-500 hover:text-yellow-600")}
  >
  Analytics
  </button>
  <button 
  onClick={() => setActiveTab('visitors')}
  className={cn("px-4 py-2 rounded-lg font-semibold transition-all", activeTab === 'visitors' ? "bg-gray-50 text-yellow-600 shadow-sm" : "text-gray-500 hover:text-yellow-600")}
  >
  Visitors
  </button>
  <button 
  onClick={() => setActiveTab('interests')}
  className={cn("px-4 py-2 rounded-lg font-semibold transition-all", activeTab === 'interests' ? "bg-gray-50 text-yellow-600 shadow-sm" : "text-gray-500 hover:text-yellow-600")}
  >
  Interests
  </button>
  <button 
  onClick={() => setActiveTab('inquiries')}
  className={cn("px-4 py-2 rounded-lg font-semibold transition-all", activeTab === 'inquiries' ? "bg-gray-50 text-yellow-600 shadow-sm" : "text-gray-500 hover:text-yellow-600")}
  >
  Inquiries
  </button>
  <button 
  onClick={() => setActiveTab('properties')}
  className={cn("px-4 py-2 rounded-lg font-semibold transition-all", activeTab === 'properties' ? "bg-gray-50 text-yellow-600 shadow-sm" : "text-gray-500 hover:text-yellow-600")}
  >
  Properties
  </button>
  <button 
  onClick={() => setActiveTab('add')}
  className={cn("px-4 py-2 rounded-lg font-semibold transition-all", activeTab === 'add' ? "bg-gray-50 text-yellow-600 shadow-sm" : "text-gray-500 hover:text-yellow-600")}
  >
  Add New
  </button>
  </div>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
  <div className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-1">Total Visitors</div>
  <div className="text-3xl font-bold text-gray-900">{visitors.length}</div>
  </div>
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
  <div className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-1">Total Interests</div>
  <div className="text-3xl font-bold text-gray-900">{interests.length}</div>
  </div>
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
  <div className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-1">Total Inquiries</div>
  <div className="text-3xl font-bold text-gray-900">{inquiries.length}</div>
  </div>
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
  <div className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-1">Total Properties</div>
  <div className="text-3xl font-bold text-gray-900">{properties.length}</div>
  </div>
  </div>

  {activeTab === 'analytics' && <AdminAnalytics />}
  {activeTab === 'visitors' && (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead className="bg-gray-100 text-gray-900 font-bold">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Contact</th>
              <th className="px-6 py-4">Location</th>
              <th className="px-6 py-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {visitors.slice((visitorsPage - 1) * ITEMS_PER_PAGE, visitorsPage * ITEMS_PER_PAGE).map(v => (
              <tr key={v.id} className="hover:bg-gray-100/50 transition-colors">
                <td className="px-6 py-4 font-semibold text-gray-900">{v.name}</td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    (v as any).type === 'Registered' ? "bg-green-900 text-green-100" : "bg-yellow-900 text-yellow-100"
                  )}>
                    {(v as any).type || 'Visitor'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-600">{v.email}</div>
                  <div className="text-sm text-gray-400">{v.phone}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-600 font-medium">{v.district}</div>
                  <div className="text-xs text-gray-400 line-clamp-1">{v.address}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(v.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination 
        currentPage={visitorsPage} 
        totalPages={Math.ceil(visitors.length / ITEMS_PER_PAGE)} 
        onPageChange={setVisitorsPage} 
      />
    </div>
  )}

  {activeTab === 'interests' && (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead className="bg-gray-100 text-gray-900 font-bold">
            <tr>
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Property</th>
              <th className="px-6 py-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {interests.slice((interestsPage - 1) * ITEMS_PER_PAGE, interestsPage * ITEMS_PER_PAGE).map(i => (
              <tr key={i.id} className="hover:bg-gray-100/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-semibold text-gray-900">{i.user_name}</div>
                  <div className="text-xs text-gray-400">{i.user_email}</div>
                </td>
                <td className="px-6 py-4 text-yellow-600 font-medium">{i.property_title}</td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(i.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination 
        currentPage={interestsPage} 
        totalPages={Math.ceil(interests.length / ITEMS_PER_PAGE)} 
        onPageChange={setInterestsPage} 
      />
    </div>
  )}

  {activeTab === 'inquiries' && (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead className="bg-gray-100 text-gray-900 font-bold">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Message</th>
              <th className="px-6 py-4">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {inquiries.slice((inquiriesPage - 1) * ITEMS_PER_PAGE, inquiriesPage * ITEMS_PER_PAGE).map(i => (
              <tr key={i.id} className="hover:bg-gray-100/50 transition-colors">
                <td className="px-6 py-4 font-semibold text-gray-900">{i.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{i.email}</td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate" title={i.message}>{i.message}</td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(i.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination 
        currentPage={inquiriesPage} 
        totalPages={Math.ceil(inquiries.length / ITEMS_PER_PAGE)} 
        onPageChange={setInquiriesPage} 
      />
    </div>
  )}

 {activeTab === 'properties' && (
 <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden overflow-x-auto">
 <table className="w-full text-left min-w-[600px]">
 <thead className="bg-gray-100 text-gray-900 font-bold">
 <tr>
 <th className="px-6 py-4">Property</th>
 <th className="px-6 py-4">Details</th>
 <th className="px-6 py-4">Price</th>
 <th className="px-6 py-4">Status</th>
 <th className="px-6 py-4">Actions</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-gray-200">
 {properties.map(p => (
 <tr key={p.id} className="hover:bg-gray-100/50 transition-colors">
 <td className="px-6 py-4">
 <div className="flex items-center space-x-3">
 <img src={p.image_url} alt={p.title} className="w-12 h-12 rounded-lg object-cover" referrerPolicy="no-referrer" />
 <div className="font-semibold text-gray-900">{p.title}</div>
 </div>
 </td>
 <td className="px-6 py-4">
 <div className="text-sm text-gray-600">{p.propertyType} • {p.location}</div>
 <div className="text-xs text-gray-400">{p.district}</div>
 </td>
 <td className="px-6 py-4 font-bold text-yellow-600">₹{p.price.toLocaleString('en-IN')}</td>
 <td className="px-6 py-4">
 <button 
 onClick={() => togglePropertyStatus(p)}
 className={cn(
 "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-colors",
 p.status === 'Available' ? "bg-green-900 text-green-100 hover:bg-green-800" : "bg-red-900 text-red-100 hover:bg-red-800"
 )}
 >
 {p.status || 'Available'}
 </button>
 </td>
 <td className="px-6 py-4">
 <div className="flex items-center space-x-2">
 <button 
 onClick={() => togglePropertyStatus(p)}
 className={cn(
 "p-2 rounded-lg transition-colors",
 p.status === 'Available' ? "text-green-500 hover:bg-green-900/20" : "text-gray-400 hover:bg-gray-100"
 )}
 title={p.status === 'Available' ? "Mark as Sold" : "Mark as Available"}
 >
 {p.status === 'Available' ? <CheckCircle size={18} /> : <XCircle size={18} />}
 </button>
 <button 
 onClick={() => {
 setEditingProperty(p);
 setActiveTab('add'); // Reuse the form tab for editing
 }}
 className="flex items-center space-x-1 p-2 text-sm font-medium text-yellow-600 hover:bg-gray-100 rounded-lg transition-colors"
 title="Edit Property"
 >
 <Edit size={16} />
 <span>Edit</span>
 </button>
 <button 
 onClick={() => setPropertyToDelete(p.id)}
 className="p-2 text-red-500 hover:bg-red-900/20 rounded-lg transition-colors"
 title="Delete Property"
 >
 <Trash2 size={18} />
 </button>
 </div>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 )}

 {activeTab === 'add' && (
 <div className="bg-white p-8 rounded-2xl shadow-xl border border-yellow-600/30 max-w-2xl mx-auto">
 <div className="flex items-center justify-between mb-6">
 <h2 className="text-2xl font-bold text-gray-900">
 {editingProperty ? "Edit Property" : "Add New Property"}
 </h2>
 {editingProperty && (
 <button 
 onClick={() => {
 setEditingProperty(null);
 setActiveTab('properties');
 }} 
 className="text-gray-500 hover:text-red-500 transition-colors"
 >
 <X size={24} />
 </button>
 )}
 </div>
 <form onSubmit={editingProperty ? handleUpdateProperty : handleAddProperty} className="space-y-6">
 <div>
 <label className="block text-sm font-semibold text-gray-600 mb-1">Property Title</label>
 <input 
 required 
 type="text" 
 value={formData.title} 
 onChange={e => setFormData({...formData, title: e.target.value})} 
 className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all" 
 />
 </div>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 <div>
 <label className="block text-sm font-semibold text-gray-600 mb-1">Price (₹)</label>
 <input 
 required 
 type="number" 
 value={formData.price} 
 onChange={e => setFormData({...formData, price: e.target.value})} 
 className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all" 
 />
 </div>
 <div>
 <label className="block text-sm font-semibold text-gray-600 mb-1">Property Type</label>
 <select 
 required 
 value={formData.propertyType} 
 onChange={e => setFormData({...formData, propertyType: e.target.value})} 
 className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all" 
 >
 <option value="Land">Land</option>
 <option value="House">House</option>
 <option value="Villa">Villa</option>
 <option value="Apartment">Apartment</option>
 <option value="Commercial">Commercial</option>
 </select>
 </div>
 </div>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 <div>
 <label className="block text-sm font-semibold text-gray-600 mb-1">Location</label>
 <input 
 required 
 type="text" 
 value={formData.location} 
 onChange={e => setFormData({...formData, location: e.target.value})} 
 className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all" 
 />
 </div>
 <div>
 <label className="block text-sm font-semibold text-gray-600 mb-1">District</label>
 <input 
 required 
 type="text" 
 value={formData.district} 
 onChange={e => setFormData({...formData, district: e.target.value})} 
 className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all" 
 />
 </div>
 </div>
 <div>
 <label className="block text-sm font-semibold text-gray-600 mb-1">Status</label>
 <select 
 required 
 value={formData.status} 
 onChange={e => setFormData({...formData, status: e.target.value})} 
 className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all" 
 >
 <option value="Available">Available</option>
 <option value="Sold">Sold</option>
 </select>
 </div>
 
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 <div>
 <label className="block text-sm font-semibold text-gray-600 mb-1">Contact Number</label>
 <input 
 required 
 type="tel" 
 value={formData.owner_phone} 
 onChange={e => setFormData({...formData, owner_phone: e.target.value})} 
 className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all" 
 placeholder="+91..."
 />
 </div>
 <div>
 <label className="block text-sm font-semibold text-gray-600 mb-1">Email Address</label>
 <input 
 required 
 type="email" 
 value={formData.owner_email} 
 onChange={e => setFormData({...formData, owner_email: e.target.value})} 
 className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none transition-all" 
 placeholder="owner@example.com"
 />
 </div>
 </div>

 <div className="space-y-4">
 <label className="block text-sm font-semibold text-gray-600">Property Image</label>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
 <div className="space-y-4">
 <div>
 <label className="block text-xs font-medium text-gray-500 mb-1 uppercase tracking-wider">Image URL</label>
 <input 
 type="url" 
 value={formData.image_url} 
 onChange={e => setFormData({...formData, image_url: e.target.value})} 
 className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none text-sm transition-all" 
 placeholder="https://..." 
 />
 </div>
 <div className="relative">
 <div className="absolute inset-0 flex items-center" aria-hidden="true">
 <div className="w-full border-t border-gray-300"></div>
 </div>
 <div className="relative flex justify-center text-xs uppercase">
 <span className="bg-white px-2 text-gray-500">Or Upload</span>
 </div>
 </div>
 <div>
 <label className="flex items-center justify-center w-full px-4 py-3 bg-yellow-600/10 text-yellow-600 rounded-xl cursor-pointer hover:bg-yellow-600/20 transition-colors border-2 border-dashed border-yellow-600/30">
 <Upload size={20} className="mr-2" />
 <span className="font-semibold">Choose File</span>
 <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
 </label>
 </div>
 </div>
 
 <div className="border-2 border-gray-300 rounded-2xl overflow-hidden bg-gray-50 flex items-center justify-center relative min-h-[160px]">
 {formData.image_url ? (
 <>
 <img 
 src={formData.image_url} 
 alt="Preview" 
 className="w-full h-full object-cover"
 referrerPolicy="no-referrer"
 onError={(e) => {
 (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/18181b/eab308?text=Invalid+Image+URL';
 }}
 />
 <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm p-1 rounded-md text-[10px] font-bold text-gray-900 uppercase">Preview</div>
 </>
 ) : (
 <div className="text-center p-4">
 <ImageIcon size={40} className="text-gray-300 mx-auto mb-2" />
 <p className="text-xs text-gray-400">Image preview will appear here</p>
 </div>
 )}
 </div>
 </div>
 </div>

 <div>
 <label className="block text-sm font-semibold text-gray-600 mb-1">Description</label>
 <textarea 
 required 
 rows={4} 
 value={formData.description} 
 onChange={e => setFormData({...formData, description: e.target.value})} 
 className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-900 rounded-lg focus:ring-2 focus:ring-yellow-600 outline-none resize-none transition-all"
 ></textarea>
 </div>
 <button type="submit" className="w-full bg-yellow-600 text-white py-3 rounded-xl font-bold hover:bg-yellow-700 transition-all shadow-lg">
 {editingProperty ? "Update Property" : "Add Property"}
 </button>
 </form>
 </div>
 )}

 <ConfirmationModal 
 isOpen={!!propertyToDelete}
 message="Are you sure you want to delete this property?"
 onConfirm={() => propertyToDelete && handleDeleteProperty(propertyToDelete)}
 onCancel={() => setPropertyToDelete(null)}
 />
 </div>
 );
};

// --- Main App ---

import { useParams } from "react-router-dom";

export default function App() {
 const [user, setUser] = useState<UserType | null>(null);
 const [showVisitorPopup, setShowVisitorPopup] = useState(false);

 useEffect(() => {
 const savedUser = localStorage.getItem("user");
 const token = localStorage.getItem("token");
 if (savedUser && token) {
 setUser(JSON.parse(savedUser));
 }

 const visitorSubmitted = localStorage.getItem("visitor_submitted");
 if (!visitorSubmitted) {
 setShowVisitorPopup(true);
 }
 }, []);

 const handleLogin = (user: UserType, token: string) => {
 setUser(user);
 localStorage.setItem("user", JSON.stringify(user));
 localStorage.setItem("token", token);
 };

 const handleLogout = () => {
 setUser(null);
 localStorage.removeItem("user");
 localStorage.removeItem("token");
 };

 const handleVisitorSubmit = async (data: any) => {
    const res = await fetch("/api/visitors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result.error || "Failed to submit enquiry");
    }
    localStorage.setItem("visitor_submitted", "true");
    setShowVisitorPopup(false);
  };

 return (
 <ThemeProvider>
 <NotificationProvider>
 <ComparisonProvider>
 <Router>
 <div className="min-h-screen font-sans flex flex-col">
 <Navbar user={user} onLogout={handleLogout} />
 
 <div className="flex-1">
 <Routes>
 <Route path="/" element={<HomePage user={user} />} />
 <Route path="/property/:id" element={<PropertyDetailPage user={user} />} />
 <Route path="/about" element={<AboutPage />} />
 <Route path="/contact" element={<ContactPage />} />
 <Route path="/success" element={<SuccessPage />} />
 <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
 <Route path="/register" element={<RegisterPage />} />
 <Route path="/profile" element={<ProfilePage user={user} />} />
 <Route path="/forgot-password" element={<ForgotPasswordPage />} />
 <Route path="/reset-password" element={<ResetPasswordPage />} />
 <Route 
 path="/admin" 
 element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} 
 />
 </Routes>
 </div>

 <ComparisonBar />
 <Footer />

 <AnimatePresence>
 {showVisitorPopup && <VisitorPopup onSubmit={handleVisitorSubmit} />}
 </AnimatePresence>
 </div>
 </Router>
 </ComparisonProvider>
 </NotificationProvider>
 </ThemeProvider>
 );
}
