import { MigrationInterface, QueryRunner } from 'typeorm';

interface DemoProduct {
  name: string;
  price: number;
  category: string;
  description: string;
}

interface DemoStore {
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

const stores: DemoStore[] = [
  {
    name: '春城大冷面',
    contactName: '金师傅',
    phone: '13900000101',
    address: '长春市朝阳区桂林路 100 号',
    description: '现压冷面，酸甜冰爽，朝鲜族风味',
    latitude: 43.8336,
    longitude: 125.2913,
    category: '外卖',
    score: 4.8,
    tags: '冷面,朝鲜族',
    emoji: '🍜',
    deliveryMinutes: 25,
    minOrderAmount: 20,
    deliveryFee: 3,
    products: [
      { name: '现压大冷面', price: 18, category: '主食', description: '现压荞麦面配冰镇汤底' },
      { name: '石锅拌饭', price: 22, category: '主食', description: '牛肉、时蔬与辣酱' },
      { name: '辣白菜', price: 8, category: '小菜', description: '自制发酵，酸辣爽口' },
    ],
  },
  {
    name: '长白烧烤',
    contactName: '孙哥',
    phone: '13900000102',
    address: '长春市南关区重庆路 88 号',
    description: '炭火现烤，东北小串',
    latitude: 43.8669,
    longitude: 125.3501,
    category: '外卖',
    score: 4.7,
    tags: '烧烤,东北',
    emoji: '🍢',
    deliveryMinutes: 35,
    minOrderAmount: 20,
    deliveryFee: 3,
    products: [
      { name: '烤串双人餐', price: 88, category: '套餐', description: '牛羊肉串、板筋与蔬菜拼盘' },
      { name: '烤鸡翅', price: 32, category: '烤品', description: '四只，炭火现烤' },
      { name: '冰镇啤酒', price: 12, category: '饮品', description: '500ml 瓶装' },
    ],
  },
  {
    name: '关东炖菜馆',
    contactName: '刘大娘',
    phone: '13900000103',
    address: '长春市宽城区人民大街 200 号',
    description: '地道东北炖菜，量大实惠',
    latitude: 43.9187,
    longitude: 125.324,
    category: '外卖',
    score: 4.8,
    tags: '东北菜,炖菜',
    emoji: '🥘',
    deliveryMinutes: 40,
    minOrderAmount: 20,
    deliveryFee: 3,
    products: [
      { name: '小鸡炖蘑菇', price: 46, category: '炖菜', description: '农家土鸡配榛蘑粉条' },
      { name: '猪肉炖粉条', price: 38, category: '炖菜', description: '五花肉配土豆粉' },
      { name: '东北大拉皮', price: 18, category: '凉菜', description: '麻酱拌拉皮' },
    ],
  },
  {
    name: '净月便利店',
    contactName: '王店长',
    phone: '13900000104',
    address: '长春市净月区博硕路 66 号',
    description: '24 小时营业，校园旁的补给站',
    latitude: 43.825,
    longitude: 125.42,
    category: '超市便利',
    score: 4.5,
    tags: '24小时,零食',
    emoji: '🏪',
    deliveryMinutes: 12,
    minOrderAmount: 15,
    deliveryFee: 2,
    products: [
      { name: '冰镇饮料', price: 6, category: '饮品', description: '500ml 瓶装' },
      { name: '关东煮组合', price: 12, category: '热食', description: '任选 4 串' },
      { name: '手撕面包', price: 8, category: '烘焙', description: '早餐优选' },
    ],
  },
  {
    name: '北国大药房',
    contactName: '赵药师',
    phone: '13900000105',
    address: '长春市绿园区西安大路 128 号',
    description: '家庭常备药，夜间应急配送',
    latitude: 43.8943,
    longitude: 125.256,
    category: '买药',
    score: 4.7,
    tags: '药品,24小时',
    emoji: '💊',
    deliveryMinutes: 20,
    minOrderAmount: 15,
    deliveryFee: 3,
    products: [
      { name: '感冒灵颗粒', price: 18, category: '常用药', description: '一盒 9 袋' },
      { name: '医用外科口罩', price: 15, category: '防护', description: '一盒 50 只' },
      { name: '维生素 C 片', price: 30, category: '营养补充', description: '100 片装' },
    ],
  },
];

/**
 * 长春市演示商家：新增门店与在售商品。
 */
export class SeedChangchunStores1729000000016 implements MigrationInterface {
  name = 'SeedChangchunStores1729000000016';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const store of stores) {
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
    for (const store of stores) {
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
