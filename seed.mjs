import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

const conn = await mysql.createConnection(process.env.DATABASE_URL);

// Seed categories
await conn.execute(`INSERT IGNORE INTO categories (nameAr, nameEn) VALUES
  ('المقبلات', 'Appetizers'),
  ('الأطباق الرئيسية', 'Main Dishes'),
  ('المشويات', 'Grills'),
  ('السلطات', 'Salads'),
  ('الحلويات', 'Desserts'),
  ('المشروبات', 'Beverages')`);

// Get category IDs
const [cats] = await conn.execute('SELECT id, nameEn FROM categories');
const catMap = {};
for (const c of cats) catMap[c.nameEn] = c.id;

// Seed dishes
await conn.execute(`INSERT IGNORE INTO dishes (nameAr, nameEn, descriptionAr, descriptionEn, price, categoryId, preparationTime, isAvailable) VALUES
  ('حمص بالطحينة', 'Hummus with Tahini', 'حمص كريمي مع طحينة وزيت زيتون', 'Creamy hummus with tahini and olive oil', '18.00', ${catMap['Appetizers']}, 10, 1),
  ('فتوش', 'Fattoush Salad', 'سلطة خضار طازجة مع خبز مقرمش', 'Fresh vegetable salad with crispy bread', '22.00', ${catMap['Salads']}, 8, 1),
  ('كباب مشوي', 'Grilled Kebab', 'كباب لحم مشوي على الفحم مع الخضار', 'Charcoal grilled meat kebab with vegetables', '65.00', ${catMap['Grills']}, 25, 1),
  ('دجاج مشوي', 'Grilled Chicken', 'دجاج كامل مشوي مع التوابل', 'Whole grilled chicken with spices', '55.00', ${catMap['Grills']}, 30, 1),
  ('برياني لحم', 'Meat Biryani', 'أرز برياني مع لحم الضأن والتوابل الهندية', 'Basmati rice with lamb and Indian spices', '75.00', ${catMap['Main Dishes']}, 35, 1),
  ('مندي دجاج', 'Chicken Mandi', 'دجاج مندي مطبوخ على الطريقة اليمنية', 'Yemeni style slow-cooked chicken mandi', '70.00', ${catMap['Main Dishes']}, 40, 1),
  ('كنافة', 'Kunafa', 'كنافة بالجبن مع القطر والفستق', 'Cheese kunafa with syrup and pistachios', '35.00', ${catMap['Desserts']}, 15, 1),
  ('أم علي', 'Om Ali', 'حلوى مصرية بالمكسرات والقشطة', 'Egyptian dessert with nuts and cream', '30.00', ${catMap['Desserts']}, 20, 1),
  ('عصير برتقال', 'Orange Juice', 'عصير برتقال طازج', 'Fresh squeezed orange juice', '15.00', ${catMap['Beverages']}, 5, 1),
  ('شاي عربي', 'Arabic Tea', 'شاي بالنعناع والهيل', 'Tea with mint and cardamom', '10.00', ${catMap['Beverages']}, 5, 1)`);

// Seed tables
await conn.execute(`INSERT IGNORE INTO restaurant_tables (tableNumber, capacity, status, location) VALUES
  (1, 2, 'available', 'Indoor'),
  (2, 4, 'available', 'Indoor'),
  (3, 4, 'available', 'Indoor'),
  (4, 6, 'available', 'Indoor'),
  (5, 8, 'available', 'Indoor'),
  (6, 2, 'available', 'Outdoor'),
  (7, 4, 'available', 'Outdoor'),
  (8, 4, 'available', 'Outdoor'),
  (9, 6, 'available', 'VIP'),
  (10, 10, 'available', 'VIP')`);

// Seed employees
await conn.execute(`INSERT IGNORE INTO employees (name, email, phone, position, role, salary, isActive) VALUES
  ('أحمد محمد', 'ahmed@savoria.com', '0501234567', 'مدير المطعم', 'manager', '8000.00', 1),
  ('سارة علي', 'sara@savoria.com', '0507654321', 'مشرف', 'supervisor', '5500.00', 1),
  ('محمد حسن', 'mhasan@savoria.com', '0509876543', 'كاشير', 'cashier', '3500.00', 1),
  ('فاطمة عمر', 'fatima@savoria.com', '0502345678', 'كاشير', 'cashier', '3500.00', 1),
  ('خالد يوسف', 'khalid@savoria.com', '0503456789', 'طاهي', 'chef', '4500.00', 1),
  ('نور أحمد', 'nour@savoria.com', '0504567890', 'نادل', 'waiter', '3000.00', 1),
  ('عمر سعيد', 'omar@savoria.com', '0505678901', 'نادل', 'waiter', '3000.00', 1),
  ('ليلى محمود', 'layla@savoria.com', '0506789012', 'نادلة', 'waiter', '3000.00', 1)`);

console.log('✅ Seed data inserted successfully');
await conn.end();
