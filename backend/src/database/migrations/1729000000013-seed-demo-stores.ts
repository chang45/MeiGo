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
  products: DemoProduct[];
}

const stores: DemoStore[] = [
  {
    name: '老北京炸酱面馆',
    contactName: '王强',
    phone: '13800000001',
    address: '北京市东城区南锣鼓巷 28 号',
    description: '手擀面配老北京炸酱，京味十足',
    latitude: 39.9075,
    longitude: 116.417,
    category: '外卖',
    score: 4.8,
    tags: '京味,面食',
    emoji: '🍜',
    deliveryMinutes: 30,
    products: [
      { name: '老北京炸酱面', price: 26, category: '主食', description: '手擀面配招牌肉酱' },
      { name: '麻酱凉面', price: 22, category: '主食', description: '麻酱香浓，清爽开胃' },
      { name: '北冰洋汽水', price: 6, category: '饮品', description: '冰镇玻璃瓶装' },
    ],
  },
  {
    name: '美味饺子',
    contactName: '周敏',
    phone: '13800000004',
    address: '北京市朝阳区建国路 88 号',
    description: '现包现煮，皮薄馅大',
    latitude: 39.9087,
    longitude: 116.462,
    category: '外卖',
    score: 4.7,
    tags: '饺子,家常菜',
    emoji: '🥟',
    deliveryMinutes: 25,
    products: [
      { name: '猪肉白菜饺子', price: 24, category: '主食', description: '一份 18 只' },
      { name: '三鲜水饺', price: 28, category: '主食', description: '虾仁、鸡蛋与韭菜' },
      { name: '酸梅汤', price: 8, category: '饮品', description: '自制冰镇酸梅汤' },
    ],
  },
  {
    name: '沙县小吃',
    contactName: '王老板',
    phone: '13800000010',
    address: '上海市杨浦区大学城美食街 1 号',
    description: '校园里的家常味道，出餐快',
    latitude: 31.2708,
    longitude: 121.5231,
    category: '外卖',
    score: 4.6,
    tags: '快餐,小吃',
    emoji: '🍚',
    deliveryMinutes: 20,
    products: [],
  },
  {
    name: '胡同铜锅涮肉',
    contactName: '赵师傅',
    phone: '13800000031',
    address: '北京市东城区鼓楼东大街 46 号',
    description: '炭火铜锅，手切鲜羊肉',
    latitude: 39.9365,
    longitude: 116.403,
    category: '外卖',
    score: 4.9,
    tags: '火锅,铜锅',
    emoji: '🍲',
    deliveryMinutes: 40,
    products: [
      { name: '铜锅涮肉双人餐', price: 128, category: '套餐', description: '羊肉两盘、蔬菜拼盘与麻酱' },
      { name: '手切鲜羊肉', price: 58, category: '肉类', description: '当日鲜切，半斤装' },
      { name: '麻酱小料', price: 6, category: '小料', description: '现调二八麻酱' },
    ],
  },
  {
    name: '三里屯轻食沙拉',
    contactName: '林悦',
    phone: '13800000032',
    address: '北京市朝阳区三里屯路 19 号',
    description: '低卡轻食，现做现送',
    latitude: 39.9336,
    longitude: 116.4556,
    category: '果蔬生鲜',
    score: 4.6,
    tags: '轻食,健康',
    emoji: '🥗',
    deliveryMinutes: 20,
    products: [
      { name: '鸡胸肉能量碗', price: 36, category: '沙拉', description: '鸡胸肉、藜麦与时蔬' },
      { name: '牛油果三明治', price: 32, category: '轻食', description: '全麦面包配牛油果' },
      { name: '冷压果汁', price: 18, category: '饮品', description: '当日鲜榨，无额外加糖' },
    ],
  },
  {
    name: '弄堂小馄饨',
    contactName: '陈阿姨',
    phone: '13800000033',
    address: '上海市黄浦区淮海中路 80 号',
    description: '皮薄汤鲜的上海小馄饨',
    latitude: 31.225,
    longitude: 121.475,
    category: '外卖',
    score: 4.8,
    tags: '馄饨,早餐',
    emoji: '🥟',
    deliveryMinutes: 20,
    products: [
      { name: '鲜肉小馄饨', price: 18, category: '主食', description: '一碗 15 只，配紫菜虾皮汤' },
      { name: '葱油拌面', price: 15, category: '主食', description: '现熬葱油，香味浓郁' },
      { name: '小笼包', price: 22, category: '点心', description: '一笼 8 只' },
    ],
  },
  {
    name: '外滩咖啡',
    contactName: '许宁',
    phone: '13800000034',
    address: '上海市黄浦区中山东一路 18 号',
    description: '江景咖啡与手作甜品',
    latitude: 31.24,
    longitude: 121.49,
    category: '到店美食',
    score: 4.7,
    tags: '咖啡,甜品',
    emoji: '☕',
    deliveryMinutes: 15,
    products: [
      { name: '榛果拿铁', price: 28, category: '咖啡', description: '中杯，可选冷热' },
      { name: '美式咖啡', price: 22, category: '咖啡', description: '双份浓缩' },
      { name: '提拉米苏', price: 32, category: '甜品', description: '每日现做' },
    ],
  },
  {
    name: '静安便利店',
    contactName: '刘洋',
    phone: '13800000035',
    address: '上海市静安区南京西路 1288 号',
    description: '24 小时营业，应急补给站',
    latitude: 31.229,
    longitude: 121.453,
    category: '超市便利',
    score: 4.5,
    tags: '24小时,零食',
    emoji: '🏪',
    deliveryMinutes: 12,
    products: [
      { name: '关东煮组合', price: 12, category: '热食', description: '萝卜、鱼豆腐与海带结' },
      { name: '冰镇饮料', price: 6, category: '饮品', description: '500ml 瓶装' },
      { name: '薯片', price: 9, category: '零食', description: '原味大包装' },
    ],
  },
  {
    name: '早茶点心楼',
    contactName: '梁师傅',
    phone: '13800000036',
    address: '广州市天河区体育西路 103 号',
    description: '一盅两件，广式早茶',
    latitude: 23.133,
    longitude: 113.322,
    category: '外卖',
    score: 4.9,
    tags: '早茶,点心',
    emoji: '🥟',
    deliveryMinutes: 30,
    products: [
      { name: '虾饺皇', price: 26, category: '点心', description: '一笼 4 只' },
      { name: '干蒸烧卖', price: 20, category: '点心', description: '一笼 4 只' },
      { name: '叉烧包', price: 18, category: '点心', description: '一笼 3 只' },
      { name: '普洱', price: 5, category: '茶饮', description: '一壶' },
    ],
  },
  {
    name: '煲仔饭老铺',
    contactName: '黄叔',
    phone: '13800000037',
    address: '广州市越秀区北京路 238 号',
    description: '砂锅现焖，锅巴香脆',
    latitude: 23.125,
    longitude: 113.27,
    category: '外卖',
    score: 4.8,
    tags: '煲仔饭,快餐',
    emoji: '🍚',
    deliveryMinutes: 28,
    products: [
      { name: '腊味煲仔饭', price: 32, category: '主食', description: '腊肠与腊肉双拼' },
      { name: '滑鸡煲仔饭', price: 30, category: '主食', description: '嫩滑鸡腿肉' },
      { name: '例汤', price: 8, category: '汤品', description: '当日老火例汤' },
    ],
  },
  {
    name: '老广糖水铺',
    contactName: '何姨',
    phone: '13800000038',
    address: '广州市荔湾区上下九路 88 号',
    description: '广式糖水，清甜不腻',
    latitude: 23.117,
    longitude: 113.245,
    category: '外卖',
    score: 4.8,
    tags: '糖水,甜品',
    emoji: '🍧',
    deliveryMinutes: 18,
    products: [
      { name: '双皮奶', price: 16, category: '甜品', description: '奶香浓郁' },
      { name: '杨枝甘露', price: 20, category: '甜品', description: '芒果、西柚与西米' },
      { name: '绿豆沙', price: 12, category: '甜品', description: '清热解暑' },
    ],
  },
  {
    name: '潮汕牛肉火锅',
    contactName: '陈师傅',
    phone: '13800000039',
    address: '深圳市南山区科苑路 15 号',
    description: '现切潮汕牛肉，鲜甜弹牙',
    latitude: 22.54,
    longitude: 113.945,
    category: '外卖',
    score: 4.9,
    tags: '火锅,潮汕',
    emoji: '🥩',
    deliveryMinutes: 35,
    products: [
      { name: '吊龙', price: 48, category: '鲜牛肉', description: '现切，涮 8 秒' },
      { name: '嫩肉', price: 42, category: '鲜牛肉', description: '口感嫩滑' },
      { name: '手打牛肉丸', price: 28, category: '丸类', description: '一份 8 颗' },
    ],
  },
  {
    name: '猪脚饭快餐',
    contactName: '郑师傅',
    phone: '13800000040',
    address: '深圳市福田区华强北路 100 号',
    description: '隆江猪脚饭，卤香下饭',
    latitude: 22.545,
    longitude: 114.085,
    category: '外卖',
    score: 4.6,
    tags: '快餐,猪脚饭',
    emoji: '🍛',
    deliveryMinutes: 18,
    products: [
      { name: '隆江猪脚饭', price: 24, category: '主食', description: '猪脚、酸菜与米饭' },
      { name: '卤蛋', price: 3, category: '小吃', description: '卤汁入味' },
      { name: '例汤', price: 6, category: '汤品', description: '每日例汤' },
    ],
  },
  {
    name: '南山轻食沙拉',
    contactName: '苏晴',
    phone: '13800000041',
    address: '深圳市南山区海岸城 8 号',
    description: '新鲜蔬果，低卡饱腹',
    latitude: 22.518,
    longitude: 113.935,
    category: '果蔬生鲜',
    score: 4.7,
    tags: '轻食,健康',
    emoji: '🥗',
    deliveryMinutes: 20,
    products: [
      { name: '牛油果鸡胸沙拉', price: 38, category: '沙拉', description: '牛油果、鸡胸与混合生菜' },
      { name: '藜麦能量碗', price: 36, category: '沙拉', description: '藜麦、南瓜与鹰嘴豆' },
      { name: '鲜榨橙汁', price: 16, category: '饮品', description: '每日现榨' },
    ],
  },
  {
    name: '科技园便利店',
    contactName: '吴晨',
    phone: '13800000042',
    address: '深圳市南山区科技南十二路 2 号',
    description: '写字楼旁的 24 小时便利店',
    latitude: 22.539,
    longitude: 113.952,
    category: '超市便利',
    score: 4.5,
    tags: '24小时,零食',
    emoji: '🏪',
    deliveryMinutes: 12,
    products: [
      { name: '现磨咖啡', price: 10, category: '饮品', description: '中杯美式' },
      { name: '手撕面包', price: 7, category: '烘焙', description: '早餐优选' },
      { name: '关东煮组合', price: 12, category: '热食', description: '任选 4 串' },
    ],
  },
  {
    name: '北京同仁堂大药房',
    contactName: '张药师',
    phone: '13800000043',
    address: '北京市东城区大栅栏街 24 号',
    description: '常用药品，夜间应急配送',
    latitude: 39.896,
    longitude: 116.395,
    category: '买药',
    score: 4.8,
    tags: '药店,24小时',
    emoji: '💊',
    deliveryMinutes: 20,
    products: [
      { name: '布洛芬缓释胶囊', price: 24, category: '常用药', description: '一盒 20 粒' },
      { name: '创可贴', price: 12, category: '外用', description: '防水透气，20 片' },
      { name: '维生素 C 片', price: 30, category: '营养补充', description: '100 片装' },
    ],
  },
  {
    name: '上海华氏大药房',
    contactName: '李药师',
    phone: '13800000044',
    address: '上海市徐汇区漕溪北路 100 号',
    description: '常用药与家庭健康用品',
    latitude: 31.19,
    longitude: 121.437,
    category: '买药',
    score: 4.7,
    tags: '药品,应急',
    emoji: '💊',
    deliveryMinutes: 25,
    products: [
      { name: '感冒灵颗粒', price: 18, category: '常用药', description: '一盒 9 袋' },
      { name: '医用外科口罩', price: 15, category: '防护', description: '一盒 50 只' },
      { name: '电子体温计', price: 26, category: '器械', description: '快速测温' },
    ],
  },
  {
    name: '广州健民药店',
    contactName: '陈药师',
    phone: '13800000045',
    address: '广州市越秀区中山五路 18 号',
    description: '家庭常备药，15 分钟响应',
    latitude: 23.13,
    longitude: 113.265,
    category: '买药',
    score: 4.7,
    tags: '药品,24小时',
    emoji: '💊',
    deliveryMinutes: 20,
    products: [
      { name: '藿香正气水', price: 15, category: '常用药', description: '一盒 10 支' },
      { name: '创可贴', price: 12, category: '外用', description: '防水透气，20 片' },
      { name: '维生素 C 片', price: 30, category: '营养补充', description: '100 片装' },
    ],
  },
];

/**
 * 演示商家补充：门店展示字段、更多城市商家与在售商品。
 */
export class SeedDemoStores1729000000013 implements MigrationInterface {
  name = 'SeedDemoStores1729000000013';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "merchant" ADD COLUMN "category" character varying(50)`);
    await queryRunner.query(`ALTER TABLE "merchant" ADD COLUMN "score" numeric(2,1) NOT NULL DEFAULT 4.7`);
    await queryRunner.query(`ALTER TABLE "merchant" ADD COLUMN "tags" character varying(100)`);
    await queryRunner.query(`ALTER TABLE "merchant" ADD COLUMN "emoji" character varying(10)`);
    await queryRunner.query(
      `ALTER TABLE "merchant" ADD COLUMN "delivery_minutes" integer NOT NULL DEFAULT 30`,
    );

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
          ],
        );
      } else {
        const inserted = (await queryRunner.query(
          `INSERT INTO "merchant"
             ("name", "contact_name", "phone", "address", "description", "latitude", "longitude",
              "category", "score", "tags", "emoji", "delivery_minutes", "status", "is_open", "reviewed_at")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'approved', true, now())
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
    // 演示商家数据保留，避免回滚时删除用户下过的订单；仅移除展示字段。
    await queryRunner.query(`ALTER TABLE "merchant" DROP COLUMN "delivery_minutes"`);
    await queryRunner.query(`ALTER TABLE "merchant" DROP COLUMN "emoji"`);
    await queryRunner.query(`ALTER TABLE "merchant" DROP COLUMN "tags"`);
    await queryRunner.query(`ALTER TABLE "merchant" DROP COLUMN "score"`);
    await queryRunner.query(`ALTER TABLE "merchant" DROP COLUMN "category"`);
  }
}
