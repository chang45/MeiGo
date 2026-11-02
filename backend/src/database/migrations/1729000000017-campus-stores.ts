import { MigrationInterface, QueryRunner } from 'typeorm';

interface DemoProduct {
  name: string;
  price: number;
  category: string;
  description: string;
}

interface CampusStore {
  name: string;
  contactName: string;
  phone: string;
  address: string;
  description: string;
  latitude: number;
  longitude: number;
  category: string;
  score: number;
  tags: string;
  emoji: string;
  deliveryMinutes: number;
  minOrderAmount: number;
  deliveryFee: number;
  products: DemoProduct[];
}

/** 之前按城市口径种下的演示商家，校园版里不再需要。 */
const OLD_STORE_NAMES = [
  '老北京炸酱面馆',
  '美味饺子',
  '沙县小吃',
  '胡同铜锅涮肉',
  '三里屯轻食沙拉',
  '弄堂小馄饨',
  '外滩咖啡',
  '静安便利店',
  '早茶点心楼',
  '煲仔饭老铺',
  '老广糖水铺',
  '潮汕牛肉火锅',
  '猪脚饭快餐',
  '南山轻食沙拉',
  '科技园便利店',
  '北京同仁堂大药房',
  '上海华氏大药房',
  '广州健民药店',
  '春城大冷面',
  '长白烧烤',
  '关东炖菜馆',
  '净月便利店',
  '北国大药房',
];

const campusStores: CampusStore[] = [
  {
    name: '一食堂麻辣香锅',
    contactName: '王阿姨',
    phone: '13700000101',
    address: '长春理工大学一食堂二楼',
    description: '食堂现炒香锅，下课即取',
    latitude: 43.8362,
    longitude: 125.2955,
    category: '外卖',
    score: 4.7,
    tags: '食堂,香锅',
    emoji: '🍲',
    deliveryMinutes: 15,
    minOrderAmount: 10,
    deliveryFee: 1,
    products: [
      { name: '麻辣香锅单人餐', price: 15, category: '香锅', description: '任选五种配菜' },
      { name: '麻辣香锅双人餐', price: 28, category: '香锅', description: '任选十种配菜' },
      { name: '米饭', price: 2, category: '主食', description: '一份' },
    ],
  },
  {
    name: '二食堂黄焖鸡',
    contactName: '刘叔',
    phone: '13700000102',
    address: '长春理工大学二食堂一楼',
    description: '招牌黄焖鸡，米饭管饱',
    latitude: 43.8348,
    longitude: 125.2968,
    category: '外卖',
    score: 4.8,
    tags: '食堂,快餐',
    emoji: '🍚',
    deliveryMinutes: 15,
    minOrderAmount: 10,
    deliveryFee: 1,
    products: [
      { name: '黄焖鸡米饭', price: 16, category: '主食', description: '鸡肉、土豆与米饭' },
      { name: '卤蛋', price: 3, category: '小吃', description: '卤汁入味' },
      { name: '酸梅汤', price: 4, category: '饮品', description: '冰镇' },
    ],
  },
  {
    name: '校园超市',
    contactName: '张店长',
    phone: '13700000103',
    address: '长春理工大学一食堂旁',
    description: '课间补给，零食饮料应有尽有',
    latitude: 43.836,
    longitude: 125.2958,
    category: '超市便利',
    score: 4.5,
    tags: '便利店,零食',
    emoji: '🏪',
    deliveryMinutes: 10,
    minOrderAmount: 8,
    deliveryFee: 1,
    products: [
      { name: '矿泉水', price: 2, category: '饮品', description: '550ml' },
      { name: '泡面', price: 5, category: '速食', description: '桶装' },
      { name: '薯片', price: 6, category: '零食', description: '原味大包装' },
    ],
  },
  {
    name: '南门炸鸡店',
    contactName: '李老板',
    phone: '13700000104',
    address: '长春理工大学南门东侧',
    description: '现炸脆皮鸡，夜宵首选',
    latitude: 43.8328,
    longitude: 125.295,
    category: '外卖',
    score: 4.6,
    tags: '炸鸡,小吃',
    emoji: '🍗',
    deliveryMinutes: 20,
    minOrderAmount: 15,
    deliveryFee: 2,
    products: [
      { name: '炸鸡套餐', price: 22, category: '套餐', description: '炸鸡块、薯条与可乐' },
      { name: '鸡米花', price: 12, category: '小吃', description: '现炸一份' },
      { name: '可乐', price: 5, category: '饮品', description: '冰镇 500ml' },
    ],
  },
  {
    name: '图书馆咖啡',
    contactName: '陈同学',
    phone: '13700000105',
    address: '长春理工大学图书馆一楼',
    description: '自习续命咖啡与手作甜品',
    latitude: 43.8358,
    longitude: 125.2948,
    category: '到店美食',
    score: 4.7,
    tags: '咖啡,甜品',
    emoji: '☕',
    deliveryMinutes: 12,
    minOrderAmount: 10,
    deliveryFee: 1,
    products: [
      { name: '美式咖啡', price: 15, category: '咖啡', description: '双份浓缩' },
      { name: '榛果拿铁', price: 18, category: '咖啡', description: '中杯' },
      { name: '提拉米苏', price: 22, category: '甜品', description: '每日现做' },
    ],
  },
  {
    name: '校园水果店',
    contactName: '周姐',
    phone: '13700000106',
    address: '长春理工大学一食堂西门',
    description: '鲜切水果，低卡健康',
    latitude: 43.8365,
    longitude: 125.296,
    category: '果蔬生鲜',
    score: 4.6,
    tags: '水果,健康',
    emoji: '🍎',
    deliveryMinutes: 12,
    minOrderAmount: 8,
    deliveryFee: 1,
    products: [
      { name: '鲜切水果盒', price: 12, category: '水果', description: '时令水果拼盒' },
      { name: '香蕉', price: 8, category: '水果', description: '一把' },
      { name: '酸奶', price: 6, category: '乳品', description: '原味 250ml' },
    ],
  },
  {
    name: '校医院药店',
    contactName: '赵药师',
    phone: '13700000107',
    address: '长春理工大学校医院旁',
    description: '常用药品，应急配送',
    latitude: 43.8338,
    longitude: 125.294,
    category: '买药',
    score: 4.7,
    tags: '药品,应急',
    emoji: '💊',
    deliveryMinutes: 15,
    minOrderAmount: 10,
    deliveryFee: 1,
    products: [
      { name: '创可贴', price: 8, category: '外用', description: '防水透气，20 片' },
      { name: '感冒灵颗粒', price: 18, category: '常用药', description: '一盒 9 袋' },
      { name: '医用口罩', price: 10, category: '防护', description: '一包 20 只' },
    ],
  },
  {
    name: '南区奶茶店',
    contactName: '林同学',
    phone: '13700000108',
    address: '长春理工大学南区商业街',
    description: '现做奶茶，自习好搭档',
    latitude: 43.833,
    longitude: 125.2975,
    category: '到店美食',
    score: 4.8,
    tags: '奶茶,饮品',
    emoji: '🧋',
    deliveryMinutes: 15,
    minOrderAmount: 10,
    deliveryFee: 1,
    products: [
      { name: '珍珠奶茶', price: 12, category: '奶茶', description: '中杯，可选糖度' },
      { name: '柠檬水', price: 8, category: '饮品', description: '冰镇' },
      { name: '烧仙草', price: 14, category: '甜品', description: '加芋圆' },
    ],
  },
];

/**
 * 校园版商家：移除城市口径的演示商家，种入长春理工大学校内及周边门店。
 */
export class CampusStores1729000000017 implements MigrationInterface {
  name = 'CampusStores1729000000017';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const name of OLD_STORE_NAMES) {
      const rows = (await queryRunner.query(
        `SELECT "id" FROM "merchant" WHERE "name" = $1 AND "owner_id" IS NULL`,
        [name],
      )) as { id: number }[];
      for (const row of rows) {
        await queryRunner.query(`DELETE FROM "product" WHERE "merchant_id" = $1`, [row.id]);
        await queryRunner.query(`DELETE FROM "merchant" WHERE "id" = $1`, [row.id]);
      }
    }

    for (const store of campusStores) {
      const existing = (await queryRunner.query(
        `SELECT "id" FROM "merchant" WHERE "name" = $1 LIMIT 1`,
        [store.name],
      )) as { id: number }[];

      let storeId = existing[0]?.id;
      if (storeId) {
        await queryRunner.query(
          `UPDATE "merchant" SET
             "contact_name" = $2, "phone" = $3, "address" = $4, "description" = $5,
             "latitude" = $6, "longitude" = $7, "category" = $8, "score" = $9,
             "tags" = $10, "emoji" = $11, "delivery_minutes" = $12,
             "min_order_amount" = $13, "delivery_fee" = $14,
             "status" = 'approved', "is_open" = true, "reviewed_at" = COALESCE("reviewed_at", now())
           WHERE "id" = $1`,
          [
            storeId,
            store.contactName,
            store.phone,
            store.address,
            store.description,
            store.latitude,
            store.longitude,
            store.category,
            store.score,
            store.tags,
            store.emoji,
            store.deliveryMinutes,
            store.minOrderAmount,
            store.deliveryFee,
          ],
        );
      } else {
        const inserted = (await queryRunner.query(
          `INSERT INTO "merchant"
             ("name", "contact_name", "phone", "address", "description", "latitude", "longitude",
              "category", "score", "tags", "emoji", "delivery_minutes", "min_order_amount", "delivery_fee",
              "status", "is_open", "reviewed_at")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, 'approved', true, now())
           RETURNING "id"`,
          [
            store.name,
            store.contactName,
            store.phone,
            store.address,
            store.description,
            store.latitude,
            store.longitude,
            store.category,
            store.score,
            store.tags,
            store.emoji,
            store.deliveryMinutes,
            store.minOrderAmount,
            store.deliveryFee,
          ],
        )) as { id: number }[];
        storeId = inserted[0].id;
      }

      for (const product of store.products) {
        const productExists = (await queryRunner.query(
          `SELECT "id" FROM "product" WHERE "merchant_id" = $1 AND "name" = $2 LIMIT 1`,
          [storeId, product.name],
        )) as { id: number }[];
        if (productExists.length === 0) {
          await queryRunner.query(
            `INSERT INTO "product"
               ("merchant_id", "name", "price", "description", "category", "stock", "enabled")
             VALUES ($1, $2, $3, $4, $5, 100, true)`,
            [storeId, product.name, product.price, product.description, product.category],
          );
        }
      }
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const store of campusStores) {
      const rows = (await queryRunner.query(
        `SELECT "id" FROM "merchant" WHERE "name" = $1 LIMIT 1`,
        [store.name],
      )) as { id: number }[];
      if (rows[0]) {
        await queryRunner.query(`DELETE FROM "product" WHERE "merchant_id" = $1`, [rows[0].id]);
        await queryRunner.query(`DELETE FROM "merchant" WHERE "id" = $1`, [rows[0].id]);
      }
    }
  }
}
