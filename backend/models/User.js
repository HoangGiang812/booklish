// models/User.js
const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const AddressSchema = new Schema({
  label: String,
  receiver: String,
  phone: String,
  province: String,
  district: String,
  ward: String,
  detail: String,
  isDefault: Boolean
}, { _id: false });

const UserSchema = new Schema({
  email:         { type: String, required: true, unique: true, index: true, trim: true },
  passwordHash:  { type: String, required: true },
  name:          { type: String, trim: true },
  phone:         { type: String, default: '' },
  avatarUrl:     { type: String, default: '' },

  role:          { type: String, enum: ['admin','staff','customer'], default: 'customer', index: true },
  provider:      { type: String, default: 'local' },
  isActive:      { type: Boolean, default: true },
  emailVerified: { type: Boolean, default: false },

  emailVerifyToken:    { type: String },
  resetPasswordToken:  { type: String },
  resetPasswordExpires:{ type: Date },

  addresses:     [AddressSchema],
  wishlist:      [{ type: Schema.Types.ObjectId, ref: 'Book' }],
  refreshTokens: [String]
}, { timestamps: true, collection: 'users' });

module.exports = model('User', UserSchema);
