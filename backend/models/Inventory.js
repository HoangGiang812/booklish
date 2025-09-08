const mongoose_inventory = require('mongoose');
const InventorySchema = new mongoose_inventory.Schema({
bookId: { type: mongoose_inventory.Schema.Types.ObjectId, ref: 'Book', index: true },
sku: { type: String, unique: true, index: true },
variant: { coverType: String, format: String },
price: Number,
stock: Number,
reserved: { type: Number, default: 0 }
}, { timestamps: true, collection: 'inventories' });
module.exports = mongoose_inventory.model('Inventory', InventorySchema);