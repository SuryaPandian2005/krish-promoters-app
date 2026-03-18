import mongoose, { Schema, Document } from 'mongoose';

// User Model
export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: 'admin' | 'customer';
  resetToken?: string;
  resetTokenExpiry?: Date;
}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  role: { type: String, enum: ['admin', 'customer'], default: 'customer' },
  resetToken: { type: String },
  resetTokenExpiry: { type: Date },
}, { timestamps: true });

export const User = mongoose.model<IUser>('User', UserSchema);

// Visitor Model
export interface IVisitor extends Document {
  name: string;
  phone: string;
  email: string;
  district: string;
  address: string;
  createdAt: Date;
}

const VisitorSchema: Schema = new Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  district: { type: String, required: true },
  address: { type: String, required: true },
}, { timestamps: true });

export const Visitor = mongoose.model<IVisitor>('Visitor', VisitorSchema);

// Property Model
export interface IProperty extends Document {
  title: string;
  price: number;
  location: string;
  propertyType: string;
  district: string;
  description: string;
  image_url: string;
  images: string[];
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  amenities: string[];
  status: 'Available' | 'Sold';
  coordinates: { lat: number; lng: number };
  owner_phone: string;
  owner_email: string;
  views: number;
  createdAt: Date;
}

const PropertySchema: Schema = new Schema({
  title: { type: String, required: true },
  price: { type: Number, required: true },
  location: { type: String, required: true },
  propertyType: { type: String, required: true },
  district: { type: String, required: true },
  description: { type: String, required: true },
  image_url: { type: String, required: true },
  images: { type: [String], default: [] },
  bedrooms: { type: Number },
  bathrooms: { type: Number },
  area: { type: Number },
  amenities: { type: [String], default: [] },
  status: { type: String, enum: ['Available', 'Sold'], default: 'Available' },
  coordinates: {
    lat: { type: Number, default: 13.0827 },
    lng: { type: Number, default: 80.2707 }
  },
  owner_phone: { type: String, default: '+919876543210' },
  owner_email: { type: String, default: 'owner@example.com' },
  views: { type: Number, default: 0 },
}, { timestamps: true });

export const Property = mongoose.model<IProperty>('Property', PropertySchema);

// Interest Model
export interface IInterest extends Document {
  user_id: mongoose.Types.ObjectId;
  property_id: mongoose.Types.ObjectId;
  createdAt: Date;
}

const InterestSchema: Schema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  property_id: { type: Schema.Types.ObjectId, ref: 'Property', required: true },
}, { timestamps: true });

export const Interest = mongoose.model<IInterest>('Interest', InterestSchema);

// Review Model
export interface IReview extends Document {
  user_id: mongoose.Types.ObjectId;
  property_id: mongoose.Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
}

const ReviewSchema: Schema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  property_id: { type: Schema.Types.ObjectId, ref: 'Property', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
}, { timestamps: true });

export const Review = mongoose.model<IReview>('Review', ReviewSchema);

// Inquiry Model
export interface IInquiry extends Document {
  name: string;
  email: string;
  message: string;
  createdAt: Date;
}

const InquirySchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
}, { timestamps: true });

export const Inquiry = mongoose.model<IInquiry>('Inquiry', InquirySchema);

// SavedProperty Model
export interface ISavedProperty extends Document {
  user_id: mongoose.Types.ObjectId;
  property_id: mongoose.Types.ObjectId;
  createdAt: Date;
}

const SavedPropertySchema: Schema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  property_id: { type: Schema.Types.ObjectId, ref: 'Property', required: true },
}, { timestamps: true });

export const SavedProperty = mongoose.model<ISavedProperty>('SavedProperty', SavedPropertySchema);

// RecentlyViewed Model
export interface IRecentlyViewed extends Document {
  user_id: mongoose.Types.ObjectId;
  property_id: mongoose.Types.ObjectId;
  viewedAt: Date;
}

const RecentlyViewedSchema: Schema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  property_id: { type: Schema.Types.ObjectId, ref: 'Property', required: true },
  viewedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export const RecentlyViewed = mongoose.model<IRecentlyViewed>('RecentlyViewed', RecentlyViewedSchema);
