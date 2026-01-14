const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Menu = require('./models/Menu');

dotenv.config();

const menus = [
    // HOT COFFEE
    {
        name: 'อเมริกาโน่ (Americano)',
        description: 'กาแฟดำเข้มข้น หอมกรุ่นจากเมล็ดกาแฟอาราบิก้าแท้ 100%',
        price: 50,
        category: 'hot',
        available: true,
        image: '/uploads/americano.jpg'
    },
    {
        name: 'เอสเพรสโซ่ (Espresso)',
        description: 'กาแฟช็อตเข้มข้น หอมแรง เต็มรสชาติกาแฟ',
        price: 45,
        category: 'hot',
        available: true,
        image: '/uploads/espresso.jpg'
    },
    {
        name: 'คาปูชิโน่ (Cappuccino)',
        description: 'กาแฟผสมนมสด ฟองนมเนียนนุ่ม โรยผงซินนามอน',
        price: 60,
        category: 'hot',
        available: true,
        recommend: true,
        image: '/uploads/cappuccino.jpg'
    },
    {
        name: 'ลาเต้ (Latte)',
        description: 'กาแฟนมร้อนรสชาตินุ่มนวล หอมมัน',
        price: 55,
        category: 'hot',
        available: true,
        image: '/uploads/latte.jpg'
    },
    {
        name: 'มอคค่า (Mocha)',
        description: 'กาแฟผสมโกโก้เข้มข้น และนมสดอุ่นๆ',
        price: 60,
        category: 'hot',
        available: true,
        image: '/uploads/mocha.jpg'
    },
    {
        name: 'คาราเมลมัคคิอาโต้ (Caramel Macchiato)',
        description: 'กาแฟนมผสมคาราเมล หอมหวานชื่นใจ',
        price: 65,
        category: 'hot',
        available: true,
        image: '/uploads/caramel_macchiato.jpg'
    },

    // COLD COFFEE / DRINKS
    {
        name: 'อเมริกาโน่เย็น (Iced Americano)',
        description: 'กาแฟดำเย็น สดชื่น ตื่นเต็มตา',
        price: 55,
        category: 'cold',
        available: true,
        recommend: true,
        image: '/uploads/iced_americano.jpg'
    },
    {
        name: 'ลาเต้เย็น (Iced Latte)',
        description: 'กาแฟนมเย็น รสชาตินุ่มนวล หวานมันกำลังดี',
        price: 65,
        category: 'cold',
        available: true,
        image: '/uploads/iced_latte.jpg'
    },
    {
        name: 'เอสเพรสโซ่เย็น (Iced Espresso)',
        description: 'กาแฟเข้มข้นแบบไทยๆ หวานมันสะใจ',
        price: 65,
        category: 'cold',
        available: true,
        image: '/uploads/iced_espresso.jpg'
    },
    {
        name: 'คาปูชิโน่เย็น (Iced Cappuccino)',
        description: 'กาแฟเย็นท็อปด้วยฟองนมนุ่มๆ',
        price: 65,
        category: 'cold',
        available: true,
        image: '/uploads/iced_cappuccino.jpg'
    },
    {
        name: 'มอคค่าเย็น (Iced Mocha)',
        description: 'กาแฟเย็นผสมโกโก้ รสชาติกลมกล่อม',
        price: 70,
        category: 'cold',
        available: true,
        image: '/uploads/iced_mocha.jpg'
    },
    {
        name: 'คาราเมลมัคคิอาโต้เย็น (Iced Caramel Macchiato)',
        description: 'กาแฟนมเย็นราดซอสคาราเมลหอมหวาน',
        price: 75,
        category: 'cold',
        available: true,
        image: '/uploads/iced_caramel_macchiato.jpg'
    },
    {
        name: 'ชาไทยเย็น (Iced Thai Tea)',
        description: 'ชาไทยสีส้ม หอมหวานมัน แบบต้นตำรับ',
        price: 50,
        category: 'cold',
        available: true,
        image: '/uploads/iced_thai_tea.jpg'
    },
    {
        name: 'โกโก้เย็น (Iced Cocoa)',
        description: 'โกโก้เย็นเข้มข้น หวานมัน',
        price: 55,
        category: 'cold',
        available: true,
        image: '/uploads/iced_cocoa.jpg'
    },

    // FRAPPE
    {
        name: 'กาแฟปั่น (Coffee Frappe)',
        description: 'กาแฟปั่นเนื้อเนียน หอมเย็นชื่อนใจ',
        price: 75,
        category: 'frappe',
        available: true,
        image: '/uploads/coffee_frappe.jpg'
    },
    {
        name: 'มอคค่าปั่น (Mocha Frappe)',
        description: 'กาแฟผสมโกโก้ปั่น ท็อปวิปครีม',
        price: 80,
        category: 'frappe',
        available: true,
        image: '/uploads/mocha_frappe.jpg'
    },
    {
        name: 'ชาเขียวปั่น (Green Tea Frappe)',
        description: 'ชาเขียวมัทฉะแท้ปั่นนมสด หอมหวานชื่นใจ',
        price: 75,
        category: 'frappe',
        available: true,
        image: '/uploads/greentea_frappe.jpg'
    },
    {
        name: 'สตรอว์เบอร์รี่สมูทตี้ (Strawberry Smoothie)',
        description: 'สมูทตี้โยเกิร์ตสตรอว์เบอร์รี่ เปรี้ยวหวานลงตัว',
        price: 75,
        category: 'frappe',
        available: true,
        recommend: true,
        image: '/uploads/strawberry_smoothie.jpg'
    },
    {
        name: 'โอรีโอ้ปั่น (Oreo Frappe)',
        description: 'นมสดปั่นผสมโอรีโอ้ กรุบกรอบอร่อย',
        price: 80,
        category: 'frappe',
        available: true,
        image: '/uploads/oreo_frappe.jpg'
    },

    // TEA
    {
        name: 'ชานมไข่มุก (Bubble Milk Tea)',
        description: 'ชานมไต้หวัน พร้อมไข่มุกหนึบหนับ',
        price: 55,
        category: 'tea',
        available: true,
        image: '/uploads/bubble_tea.jpg'
    },
    {
        name: 'ชาเขียวร้อน (Hot Green Tea)',
        description: 'ชาเขียวร้อน หอมกลิ่นมะลิ',
        price: 45,
        category: 'tea',
        available: true,
        image: '/uploads/hot_greentea.jpg'
    },
    {
        name: 'ชาเอิร์ลเกรย์ (Earl Grey Tea)',
        description: 'ชาฝรั่งหอมกลิ่นเบอร์กาม็อท',
        price: 50,
        category: 'tea',
        available: true,
        image: '/uploads/earlgrey.jpg'
    },
    {
        name: 'ชาพีช (Peach Tea)',
        description: 'ชาดำกลิ่นพีช หอมหวานสดชื่น',
        price: 55,
        category: 'tea',
        available: true,
        image: '/uploads/peachtea.jpg'
    },
    {
        name: 'ชามะนาว (Lemon Tea)',
        description: 'ชาดำผสมมะนาวแท้ เปรี้ยวจี๊ดโดนใจ',
        price: 55,
        category: 'tea',
        available: true,
        image: '/uploads/lemontea.jpg'
    },

    // BAKERY
    {
        name: 'ครัวซองต์เนยสด (Butter Croissant)',
        description: 'ครัวซองต์อบใหม่ หอมเนยแท้จากฝรั่งเศส',
        price: 45,
        category: 'bakery',
        available: true,
        image: '/uploads/croissant.jpg'
    },
    {
        name: 'ชีสเค้กหน้าไหม้ (Basque Burnt Cheesecake)',
        description: 'ชีสเค้กเนื้อเนียนนุ่ม หน้าไหม้หอมคาราเมล',
        price: 85,
        category: 'bakery',
        available: true,
        image: '/uploads/cheesecake.jpg'
    },
    {
        name: 'เค้กช็อกโกแลตหน้านิ่ม (Chocolate Cake)',
        description: 'เค้กช็อกโกแลตเนื้อนุ่ม ราดหน้านิ่มเข้มข้น',
        price: 75,
        category: 'bakery',
        available: true,
        image: '/uploads/chococake.jpg'
    },
    {
        name: 'บลูเบอร์รี่ชีสพาย (Blueberry Cheese Pie)',
        description: 'ชีสพายกรุบกรอบ ท็อปด้วยซอสบลูเบอร์รี่',
        price: 85,
        category: 'bakery',
        available: true,
        image: '/uploads/blueberry_pie.jpg'
    },
    {
        name: 'บราวนี่ (Brownie)',
        description: 'บราวนี่เนื้อหนึบ เข้มข้นช็อกโกแลต',
        price: 45,
        category: 'bakery',
        available: true,
        image: '/uploads/brownie.jpg'
    },
    {
        name: 'วาฟเฟิล (Waffle)',
        description: 'วาฟเฟิลอบร้อน หอมกรุ่น ทานคู่กับกาแฟ',
        price: 35,
        category: 'bakery',
        available: true,
        image: '/uploads/waffle.jpg'
    }
];

const seedMenus = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            dbName: 'chokcoffee'
        });
        console.log('MongoDB Connected');

        // Clear existing menus
        await Menu.deleteMany({});
        console.log('Cleared existing menus');

        // Insert new menus
        await Menu.insertMany(menus);
        console.log('Added default menu items');

        console.log('-----------------------------------');
        console.log('Menu Seeding Completed!');
        console.log('Total Items: ' + menus.length);
        console.log('-----------------------------------');

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedMenus();
