const express = require('express');
const Menu = require('../models/Menu');
const { protect, admin } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// @route   GET /api/menu
// @desc    Get all menu items
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { category, available } = req.query;
        let query = {};

        if (category) {
            if (category === 'recommended') {
                query.recommend = true;
            } else {
                query.category = category;
            }
        }
        if (available !== undefined) {
            query.available = available === 'true';
        }

        const menus = await Menu.find(query).sort({ createdAt: -1 });
        res.json(menus);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/menu/:id
// @desc    Get single menu item
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const menu = await Menu.findById(req.params.id);
        if (!menu) {
            return res.status(404).json({ message: 'ไม่พบเมนูนี้' });
        }
        res.json(menu);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/menu
// @desc    Create new menu item
// @access  Private/Admin
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
    try {
        const { name, description, price, category, available } = req.body;

        const menu = await Menu.create({
            name,
            description,
            price,
            category,
            available,
            image: req.file ? `/uploads/${req.file.filename}` : ''
        });

        res.status(201).json(menu);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   PUT /api/menu/:id
// @desc    Update menu item
// @access  Private/Admin
router.put('/:id', protect, admin, upload.single('image'), async (req, res) => {
    try {
        const menu = await Menu.findById(req.params.id);

        if (!menu) {
            return res.status(404).json({ message: 'ไม่พบเมนูนี้' });
        }

        menu.name = req.body.name || menu.name;
        menu.description = req.body.description || menu.description;
        menu.price = req.body.price || menu.price;
        menu.category = req.body.category || menu.category;
        menu.available = req.body.available !== undefined ? req.body.available : menu.available;

        if (req.file) {
            menu.image = `/uploads/${req.file.filename}`;
        }

        const updatedMenu = await menu.save();
        res.json(updatedMenu);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @route   DELETE /api/menu/:id
// @desc    Delete menu item
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
    try {
        const menu = await Menu.findById(req.params.id);

        if (!menu) {
            return res.status(404).json({ message: 'ไม่พบเมนูนี้' });
        }

        await menu.deleteOne();
        res.json({ message: 'ลบเมนูเรียบร้อยแล้ว' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
