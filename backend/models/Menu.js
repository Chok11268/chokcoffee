const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'กรุณากรอกชื่อเมนู'],
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    price: {
        type: Number,
        required: [true, 'กรุณากรอกราคา'],
        min: [0, 'ราคาต้องมากกว่า 0']
    },
    image: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        enum: ['hot', 'cold', 'frappe', 'tea', 'bakery', 'other'],
        default: 'hot'
    },
    available: {
        type: Boolean,
        default: true
    },
    recommend: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Menu', menuSchema);
