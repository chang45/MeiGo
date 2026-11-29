# 仿美团网站接口文档

- 文档版本：1.0
- 更新时间：2026-10-19
- 后端框架：NestJS 10
- 接口前缀：`/api`
- 数据格式：JSON（UTF-8）
- OpenAPI 文件：[openapi.yaml](./openapi.yaml)

## 1. 访问地址与文档入口

本地开发默认地址：

| 用途 | 地址 |
| --- | --- |
| 前端页面 | `http://localhost:5173` |
| 后端 API | `http://localhost:3000/api` |
| Swagger UI | `http://localhost:3000/api/docs` |
| OpenAPI JSON | `http://localhost:3000/api/docs-json` |

Docker Compose 部署后，Swagger UI 地址为 `http://localhost/api/docs`。

启动后端并查看 Swagger：

```bash
cd backend
npm run start:dev
```

生产模式需要先编译，再运行编译后的代码：

```bash
cd backend
npm run build
npm run start:prod
```

重新生成仓库中的 OpenAPI 文件：

```bash
cd backend
npm run docs:openapi
```

## 2. 统一约定

### 2.1 成功响应

除 Swagger 页面外，所有接口统一返回下面的外层结构：

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

`code` 为 `0` 表示业务成功，具体结果放在 `data` 中。接口的 HTTP 状态码同时遵循 REST 约定，例如新增资源返回 `201`，查询和更新返回 `200`。

### 2.2 错误响应

失败时 `code` 等于 HTTP 状态码，`data` 为 `null`：

```json
{
  "code": 401,
  "message": "请先登录",
  "data": null
}
```

参数校验失败时，`message` 可能是错误信息数组：

```json
{
  "code": 400,
  "message": ["用户名长度需在 3-20 个字符之间"],
  "data": null
}
```

| HTTP 状态 | 含义 | 常见场景 |
| --- | --- | --- |
| 400 | 请求参数错误 | 字段格式错误、缺少必填字段、订单状态不允许当前操作 |
| 401 | 未登录或 Token 失效 | 未携带 Token、Token 过期、用户名或密码错误 |
| 403 | 无权限 | 角色不匹配、店铺未审核通过、操作其他店铺的数据 |
| 404 | 资源不存在 | 分类、商品、订单或店铺不存在 |
| 409 | 资源冲突 | 用户名重复、分类名重复、重复提交店铺申请、骑手抢单失败 |
| 500 | 服务器内部错误 | 未处理的数据库或程序异常 |

### 2.3 鉴权

登录或注册成功后，接口在 `data.token` 返回 JWT，有效期 7 天。除明确标注“无需登录”的接口外，请把 Token 放在请求头：

```http
Authorization: Bearer <token>
```

角色分为：

| role | 含义 |
| --- | --- |
| `consumer` | 消费者 |
| `merchant` | 商家 |
| `rider` | 骑手 |
| `admin` | 平台管理员 |

注册接口只允许创建 `consumer`、`merchant`、`rider` 三种角色。

### 2.4 坐标、距离与城市

商家、订单顾客和骑手使用 WGS84 经纬度：

- 纬度 `latitude`：`-90` 到 `90`
- 经度 `longitude`：`-180` 到 `180`
- 顾客收货坐标字段：`deliveryLatitude`、`deliveryLongitude`
- 距离单位统一为公里，保留两位小数

接口中的距离均根据两点经纬度按球面直线距离估算，适合展示和订单筛选，不等同于地图导航的实际骑行路线。

订单响应可能包含以下距离：

| 字段 | 含义 |
| --- | --- |
| `merchantToCustomerDistanceKm` | 商家到顾客的直线距离 |
| `riderToCustomerDistanceKm` | 当前骑手到顾客的直线距离 |
| `riderToMerchantDistanceKm` | 当前骑手到商家的直线距离 |

任一相关坐标为空时，对应距离返回 `null`。骑手可接订单列表会过滤掉骑手到顾客超过 50 公里的订单；坐标缺失时仍会返回。

### 2.5 常用枚举

商家审核状态：

| 值 | 含义 |
| --- | --- |
| `pending` | 待审核 |
| `approved` | 已通过 |
| `rejected` | 已驳回 |

订单状态：

| 值 | 含义 |
| --- | --- |
| `pending` | 待商家接单 |
| `accepted` | 商家备餐中 |
| `ready` | 已出餐，待骑手取货 |
| `delivering` | 骑手配送中 |
| `completed` | 已送达 |

### 2.6 时间与输入格式

- 时间字段使用 ISO 8601 格式返回，例如 `2026-11-02T03:07:10.928Z`，前端按访问者本地时区展示。
- 商家营收中的“今日”按北京时间（Asia/Shanghai）计算。
- 文本字段会去除首尾空格；只有空格的必填字段会被判定为空。
- 联系电话和手机号统一使用 11 位中国大陆手机号，例如 `13800000000`。

## 3. 接口总览

| 方法 | 路径 | 权限 | 说明 |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | 无需登录 | 注册消费者、商家或骑手 |
| POST | `/api/auth/login` | 无需登录 | 登录并获取 Token |
| GET | `/api/auth/me` | 已登录 | 获取当前用户 |
| PATCH | `/api/auth/me` | 已登录 | 修改自己的昵称和手机号 |
| PATCH | `/api/auth/me/address` | consumer | 修改收货位置 |
| GET | `/api/categories` | 无需登录 | 查询启用中的门店分类 |
| POST | `/api/merchants/apply` | merchant | 提交店铺入驻申请 |
| GET | `/api/merchants/me` | merchant | 查询自己的店铺 |
| PATCH | `/api/merchants/me` | merchant | 修改店铺资料或营业状态 |
| GET | `/api/merchants/products` | merchant | 查询本店商品 |
| POST | `/api/merchants/products` | merchant | 新增商品 |
| PATCH | `/api/merchants/products/{id}` | merchant | 修改商品 |
| DELETE | `/api/merchants/products/{id}` | merchant | 删除商品 |
| GET | `/api/merchants/orders` | merchant | 查询本店订单 |
| POST | `/api/merchants/orders/{id}/accept` | merchant | 商家接单 |
| POST | `/api/merchants/orders/{id}/ready` | merchant | 商家出餐 |
| GET | `/api/merchants/revenue/overview` | merchant | 查询今日营收 |
| GET | `/api/rider/orders/available` | rider | 查询可接订单 |
| GET | `/api/rider/orders/mine` | rider | 查询配送中的订单 |
| GET | `/api/rider/orders/history` | rider | 查询历史配送记录 |
| POST | `/api/rider/orders/{id}/accept` | rider | 骑手取货并开始配送 |
| POST | `/api/rider/orders/{id}/deliver` | rider | 确认送达 |
| GET | `/api/admin/merchants` | admin | 查询商家列表 |
| POST | `/api/admin/merchants/{id}/review` | admin | 审核商家 |
| GET | `/api/admin/riders` | admin | 查询骑手列表 |
| POST | `/api/admin/riders/{id}/review` | admin | 审核骑手 |
| GET | `/api/admin/statistics/overview` | admin | 平台统计概览 |
| POST | `/api/admin/categories` | admin | 创建分类 |
| GET | `/api/admin/categories` | admin | 查询分类 |
| PATCH | `/api/admin/categories/{id}` | admin | 修改分类 |
| DELETE | `/api/admin/categories/{id}` | admin | 删除分类 |

商家商品、订单和营收接口要求商家角色且店铺状态为 `approved`。未完成入驻或审核未通过时，接口会返回 `403`。

## 4. 通用数据结构

### 4.1 User

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | number | 用户 ID |
| `username` | string | 登录名 |
| `nickname` | string | 昵称，未填写时默认等于用户名 |
| `role` | string | `consumer` / `merchant` / `rider` / `admin` |

### 4.2 Merchant

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | number | 店铺 ID |
| `name` | string | 店铺名称 |
| `contactName` | string | 联系人 |
| `phone` | string | 联系电话 |
| `address` | string | 店铺地址 |
| `latitude` | number \| null | 店铺纬度 |
| `longitude` | number \| null | 店铺经度 |
| `city` | string \| null | 根据地址识别的城市：北京、上海、广州、深圳 |
| `description` | string \| null | 店铺简介 |
| `status` | string | `pending` / `approved` / `rejected` |
| `isOpen` | boolean | 是否营业中 |
| `rejectReason` | string \| null | 驳回原因 |
| `reviewedAt` | string \| null | 审核时间，ISO 8601 |
| `createTime` | string | 创建时间，ISO 8601 |
| `updateTime` | string | 更新时间，ISO 8601 |

### 4.3 Product

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | number | 商品 ID |
| `merchantId` | number | 所属店铺 ID |
| `name` | string | 商品名 |
| `price` | number | 价格，最多两位小数 |
| `description` | string \| null | 商品简介 |
| `category` | string \| null | 商品分类文本 |
| `stock` | number | 库存 |
| `enabled` | boolean | 是否上架 |
| `createTime` | string | 创建时间 |
| `updateTime` | string | 更新时间 |

### 4.4 Order

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | number | 订单 ID |
| `orderNo` | string | 订单号 |
| `merchantName` | string | 商家名称 |
| `customerName` | string | 顾客姓名 |
| `customerPhone` | string | 顾客电话 |
| `deliveryAddress` | string | 配送地址 |
| `deliveryLatitude` | number \| null | 顾客收货纬度 |
| `deliveryLongitude` | number \| null | 顾客收货经度 |
| `city` | string \| null | 根据收货地址识别的城市 |
| `merchantToCustomerDistanceKm` | number \| null | 商家到顾客距离（公里） |
| `riderToCustomerDistanceKm` | number \| null | 骑手到顾客距离（公里） |
| `riderToMerchantDistanceKm` | number \| null | 骑手到商家距离（公里） |
| `amount` | number | 订单金额 |
| `status` | string | 见订单状态枚举 |
| `createTime` | string | 下单时间 |
| `acceptedAt` | string \| null | 骑手取货时间 |
| `deliveredAt` | string \| null | 送达时间 |

## 5. 认证接口

### 5.1 注册账号

`POST /api/auth/register`

无需登录。注册成功后直接返回登录 Token。

请求体：

| 字段 | 类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| `username` | string | 是 | 3-20 位，仅限字母、数字、下划线或中文 |
| `password` | string | 是 | 6-50 位 |
| `nickname` | string | 否 | 最多 20 个字符 |
| `role` | string | 是 | `consumer` / `merchant` / `rider` |

```json
{
  "username": "newuser",
  "password": "123456",
  "nickname": "美食达人",
  "role": "consumer"
}
```

成功响应：`201 Created`

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "user": {
      "id": 6,
      "username": "newuser",
      "nickname": "美食达人",
      "role": "consumer"
    },
    "token": "eyJhbGciOiJIUzI1NiJ9..."
  }
}
```

失败场景：参数不合法返回 `400`；用户名已存在返回 `409`。

### 5.2 登录

`POST /api/auth/login`

无需登录。

```json
{
  "username": "merchant",
  "password": "123456"
}
```

成功响应：`201 Created`，结构与注册接口相同，`data.user` 和 `data.token` 可直接用于后续请求。

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "user": {
      "id": 2,
      "username": "merchant",
      "nickname": "商家",
      "role": "merchant"
    },
    "token": "eyJhbGciOiJIUzI1NiJ9..."
  }
}
```

用户名或密码错误返回 `401`，`message` 为“用户名或密码错误”。

### 5.3 获取当前用户

`GET /api/auth/me`

需要登录。

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 2,
    "username": "merchant",
    "nickname": "商家",
    "role": "merchant"
  }
}
```

Token 缺失或失效返回 `401`。

## 6. 商家店铺接口

### 6.1 提交入驻申请

`POST /api/merchants/apply`

需要 `merchant` 角色。

| 字段 | 类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| `name` | string | 是 | 1-100 个字符 |
| `contactName` | string | 是 | 1-50 个字符 |
| `phone` | string | 是 | 11 位手机号 |
| `address` | string | 是 | 1-200 个字符 |
| `latitude` | number | 否 | -90 到 90 |
| `longitude` | number | 否 | -180 到 180 |
| `description` | string | 否 | 最多 500 个字符 |

```json
{
  "name": "大学城黄焖鸡",
  "contactName": "张老板",
  "phone": "13800000010",
  "address": "上海市杨浦区大学城美食街 8 号",
  "latitude": 31.2708,
  "longitude": 121.5231,
  "description": "校园快餐"
}
```

成功响应：`201 Created`，`data` 为 Merchant 对象。

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 6,
    "name": "大学城黄焖鸡",
    "contactName": "张老板",
    "phone": "13800000010",
    "address": "上海市杨浦区大学城美食街 8 号",
    "latitude": 31.2708,
    "longitude": 121.5231,
    "city": "上海",
    "description": "校园快餐",
    "status": "pending",
    "isOpen": true,
    "rejectReason": null,
    "reviewedAt": null,
    "createTime": "2026-10-19T02:30:00.000Z",
    "updateTime": "2026-10-19T02:30:00.000Z"
  }
}
```

规则：

- 一个商家只能拥有一家店铺。
- 状态为 `pending` 时不能重复提交，返回 `409`。
- 状态为 `approved` 时不能再次注册，返回 `409`。
- 状态为 `rejected` 时再次调用表示修改并重新提交，记录会复用，状态恢复为 `pending`。

### 6.2 查询自己的店铺

`GET /api/merchants/me`

需要 `merchant` 角色。尚未提交过入驻申请时，`data` 返回 `null`。

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 5,
    "name": "沙县小吃",
    "contactName": "刘文杰",
    "phone": "15538983530",
    "address": "上海市杨浦区大学城美食街 1 号",
    "latitude": 31.2708,
    "longitude": 121.5231,
    "city": "上海",
    "description": "搜索",
    "status": "approved",
    "isOpen": true,
    "rejectReason": null,
    "reviewedAt": "2026-10-16T07:34:20.691Z",
    "createTime": "2026-10-15T23:33:42.537Z",
    "updateTime": "2026-10-15T23:52:10.699Z"
  }
}
```

### 6.3 修改店铺资料

`PATCH /api/merchants/me`

需要 `merchant` 角色，且店铺状态必须为 `approved`。

所有字段均可选，只传需要修改的字段：

```json
{
  "latitude": 31.2712,
  "longitude": 121.524,
  "isOpen": false
}
```

字段约束与入驻申请相同，另外支持：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `isOpen` | boolean | 是否营业中 |

成功响应：`200 OK`，`data` 为修改后的 Merchant 对象。

店铺不存在返回 `404`；店铺未审核通过返回 `403`。

## 7. 平台审核与统计接口

### 7.1 查询商家列表

`GET /api/admin/merchants`

可选查询参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `status` | string | 否 | `pending` / `approved` / `rejected` |

```http
GET /api/admin/merchants?status=pending
```

成功响应：`200 OK`，`data` 为 Merchant 数组，按创建时间倒序排列。

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 6,
      "name": "大学城黄焖鸡",
      "contactName": "张老板",
      "phone": "13800000010",
      "address": "上海市杨浦区大学城美食街 8 号",
      "latitude": 31.2708,
      "longitude": 121.5231,
      "city": "上海",
      "description": "校园快餐",
      "status": "pending",
      "isOpen": true,
      "rejectReason": null,
      "reviewedAt": null,
      "createTime": "2026-10-19T02:30:00.000Z",
      "updateTime": "2026-10-19T02:30:00.000Z"
    }
  ]
}
```

`status` 不在枚举内时返回 `400`。

### 7.2 审核商家

`POST /api/admin/merchants/{id}/review`

请求体：

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `approve` | boolean | 是 | `true` 通过，`false` 驳回 |
| `reason` | string | 否 | 驳回原因，最多 200 个字符 |

通过：

```json
{
  "approve": true
}
```

驳回：

```json
{
  "approve": false,
  "reason": "店铺地址和门头照片不一致"
}
```

成功响应：`201 Created`，`data` 为审核后的 Merchant 对象。审核时间写入 `reviewedAt`，驳回原因写入 `rejectReason`。商家不存在返回 `404`。

### 7.3 平台统计概览

`GET /api/admin/statistics/overview`

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "totalMerchants": 5,
    "pendingMerchants": 3,
    "approvedMerchants": 2,
    "rejectedMerchants": 0,
    "totalCategories": 8,
    "enabledCategories": 8,
    "totalRiders": 3,
    "pendingRiders": 1
  }
}
```

### 7.4 分类管理

#### 查询全部分类

`GET /api/admin/categories`

成功响应：`200 OK`，`data` 为 Category 数组，按 `sort` 升序排列。

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 1,
      "name": "美食",
      "icon": "🍜",
      "sort": 1,
      "enabled": true,
      "createTime": "2026-10-15T23:10:00.000Z",
      "updateTime": "2026-10-15T23:10:00.000Z"
    }
  ]
}
```

#### 创建分类

`POST /api/admin/categories`

| 字段 | 类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| `name` | string | 是 | 1-50 个字符，不可重复 |
| `icon` | string | 否 | 最多 20 个字符 |
| `sort` | number | 否 | 非负整数，越小越靠前 |
| `enabled` | boolean | 否 | 默认 `true` |

```json
{
  "name": "饮品",
  "icon": "🥤",
  "sort": 2,
  "enabled": true
}
```

成功响应：`201 Created`，`data` 为 Category 对象。名称重复返回 `409`。

#### 修改分类

`PATCH /api/admin/categories/{id}`

所有字段可选，字段约束同创建接口：

```json
{
  "name": "特色饮品",
  "enabled": false
}
```

成功响应：`200 OK`，`data` 为修改后的 Category 对象。分类不存在返回 `404`，名称重复返回 `409`。

#### 删除分类

`DELETE /api/admin/categories/{id}`

成功响应：`200 OK`。

```json
{
  "code": 0,
  "message": "success",
  "data": null
}
```

分类不存在返回 `404`。

### 7.5 骑手审核

`GET /api/admin/riders`

需要 `admin` 角色。可选查询参数 `status`：`pending` / `approved` / `rejected`，不传时返回全部骑手。返回字段与 User 一致。

审核接口：`POST /api/admin/riders/{id}/review`，请求体为 `{ "approve": true }` 或 `{ "approve": false, "reason": "资料不完整" }`。

骑手注册后状态为 `pending`，审核通过前登录返回 `403` 且不发放 Token；驳回原因会在骑手登录时提示。

## 8. 商家商品接口

以下接口均需要 `merchant` 角色，且店铺状态必须为 `approved`。商品按当前登录商家的店铺隔离，不能操作其他店铺的商品。

### 8.1 查询本店商品

`GET /api/merchants/products`

成功响应：`200 OK`，`data` 为 Product 数组，按创建时间倒序排列。

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 12,
      "merchantId": 5,
      "name": "招牌黄焖鸡",
      "price": 18.8,
      "description": "微辣，配米饭",
      "category": "主食",
      "stock": 50,
      "enabled": true,
      "createTime": "2026-10-17T06:20:00.000Z",
      "updateTime": "2026-10-17T06:20:00.000Z"
    }
  ]
}
```

### 8.2 新增商品

`POST /api/merchants/products`

| 字段 | 类型 | 必填 | 约束 |
| --- | --- | --- | --- |
| `name` | string | 是 | 1-100 个字符 |
| `price` | number | 是 | 不小于 0，最多两位小数 |
| `category` | string | 否 | 最多 50 个字符 |
| `description` | string | 否 | 最多 500 个字符 |
| `stock` | number | 否 | 非负整数，默认 0 |
| `enabled` | boolean | 否 | 默认 `true` |

```json
{
  "name": "招牌黄焖鸡",
  "price": 18.8,
  "category": "主食",
  "description": "微辣，配米饭",
  "stock": 50,
  "enabled": true
}
```

成功响应：`201 Created`，`data` 为新增的 Product 对象。

### 8.3 修改商品

`PATCH /api/merchants/products/{id}`

所有字段可选，字段约束同新增接口：

```json
{
  "price": 19.8,
  "stock": 40,
  "enabled": false
}
```

成功响应：`200 OK`，`data` 为修改后的 Product 对象。商品不存在或不属于当前店铺时返回 `404`。

### 8.4 删除商品

`DELETE /api/merchants/products/{id}`

成功响应：`200 OK`。

```json
{
  "code": 0,
  "message": "success",
  "data": null
}
```

商品不存在或不属于当前店铺时返回 `404`。

## 9. 商家订单与营收接口

以下接口均需要 `merchant` 角色，且店铺状态为 `approved`。

### 9.1 查询本店订单

`GET /api/merchants/orders`

可选查询参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `status` | string | 否 | `pending` / `accepted` / `ready` / `delivering` / `completed` |

```http
GET /api/merchants/orders?status=pending
```

成功响应：`200 OK`，`data` 为 Order 数组，按创建时间倒序排列。

商家端只有商家和顾客坐标时，骑手相关距离会返回 `null`：

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 5,
      "orderNo": "MT20261016101",
      "merchantName": "沙县小吃",
      "customerName": "陈同学",
      "customerPhone": "13800000021",
      "deliveryAddress": "上海市杨浦区国定路 335 号 5 号楼 202 室",
      "deliveryLatitude": 31.302,
      "deliveryLongitude": 121.5105,
      "city": "上海",
      "merchantToCustomerDistanceKm": 3.67,
      "riderToCustomerDistanceKm": null,
      "riderToMerchantDistanceKm": null,
      "amount": 32.5,
      "status": "pending",
      "createTime": "2026-10-16T08:10:00.000Z",
      "acceptedAt": null,
      "deliveredAt": null
    }
  ]
}
```

如果订单缺失坐标，`city` 和对应距离也可能为 `null`。

### 9.2 商家接单

`POST /api/merchants/orders/{id}/accept`

无请求体。订单状态必须为 `pending`，成功后变为 `accepted`。

成功响应：`201 Created`，`data` 为更新后的 Order。

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 5,
    "orderNo": "MT20261016101",
    "status": "accepted"
  }
}
```

示例只展示关键字段，实际返回完整 Order 对象。

失败场景：

- 订单不存在：`404`
- 不是当前店铺的订单：`403`
- 订单状态不是 `pending`：`400`

### 9.3 商家出餐

`POST /api/merchants/orders/{id}/ready`

无请求体。订单状态必须为 `accepted`，成功后变为 `ready`，此时订单进入骑手可接单列表。

成功响应：`201 Created`，`data` 为更新后的 Order，`status` 为 `ready`。

失败场景同接单接口。

### 9.4 今日营收概览

`GET /api/merchants/revenue/overview`

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "todayRevenue": 128.5,
    "todayOrders": 6,
    "todayCompleted": 3
  }
}
```

| 字段 | 说明 |
| --- | --- |
| `todayRevenue` | 今日已完成订单金额合计 |
| `todayOrders` | 今日创建的订单数 |
| `todayCompleted` | 今日送达的订单数 |

## 10. 骑手订单接口

以下接口均需要 `rider` 角色。

### 10.1 可接订单列表

`GET /api/rider/orders/available`

返回状态为 `ready`、尚未被其他骑手领取的订单。接口根据当前登录骑手的坐标计算距离，并过滤掉骑手到顾客超过 50 公里的订单。缺少相关坐标时，距离字段为 `null`，订单不会被距离条件过滤。

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": 8,
      "orderNo": "MT20261016104",
      "merchantName": "沙县小吃",
      "customerName": "吴同学",
      "customerPhone": "13800000024",
      "deliveryAddress": "上海市杨浦区淞沪路 77 号 1 栋 403 室",
      "deliveryLatitude": 31.3042,
      "deliveryLongitude": 121.5189,
      "city": "上海",
      "merchantToCustomerDistanceKm": 3.74,
      "riderToCustomerDistanceKm": 2.74,
      "riderToMerchantDistanceKm": 1.29,
      "amount": 22,
      "status": "ready",
      "createTime": "2026-10-16T08:30:00.000Z",
      "acceptedAt": null,
      "deliveredAt": null
    }
  ]
}
```

### 10.2 我配送中的订单

`GET /api/rider/orders/mine`

返回当前骑手名下状态为 `delivering` 的订单，按取货时间倒序排列。

```json
{
  "code": 0,
  "message": "success",
  "data": []
}
```

### 10.3 我的配送记录

`GET /api/rider/orders/history`

返回当前骑手名下状态为 `completed` 的订单，按送达时间倒序排列。

```json
{
  "code": 0,
  "message": "success",
  "data": []
}
```

### 10.4 骑手取货并开始配送

`POST /api/rider/orders/{id}/accept`

无请求体。订单状态必须为 `ready` 且尚未被领取，成功后变为 `delivering`，同时写入 `riderId` 和 `acceptedAt`。

成功响应：`201 Created`，`data` 为更新后的 Order。

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 8,
    "orderNo": "MT20261016104",
    "status": "delivering",
    "acceptedAt": "2026-10-19T03:20:00.000Z"
  }
}
```

该操作使用条件更新，同一订单只会被一名骑手领取成功。订单不存在返回 `404`；已被领取或状态已变化返回 `409`。

### 10.5 确认送达

`POST /api/rider/orders/{id}/deliver`

无请求体。只有领取了该订单的骑手可以操作，订单状态必须为 `delivering`，成功后变为 `completed` 并写入 `deliveredAt`。

成功响应：`201 Created`，`data` 为更新后的 Order，`status` 为 `completed`。

失败场景：

- 订单不存在：`404`
- 不是当前骑手领取的订单：`403`
- 订单状态不是 `delivering`：`400`

## 11. 订单状态流转

```mermaid
stateDiagram-v2
    [*] --> pending: 顾客下单
    pending --> accepted: 商家接单
    accepted --> ready: 商家出餐
    ready --> delivering: 骑手取货
    delivering --> completed: 骑手送达
    completed --> [*]
```

| 操作 | 接口 | 前置状态 | 结果状态 |
| --- | --- | --- | --- |
| 商家接单 | `POST /api/merchants/orders/{id}/accept` | `pending` | `accepted` |
| 商家出餐 | `POST /api/merchants/orders/{id}/ready` | `accepted` | `ready` |
| 骑手取货 | `POST /api/rider/orders/{id}/accept` | `ready` | `delivering` |
| 骑手送达 | `POST /api/rider/orders/{id}/deliver` | `delivering` | `completed` |

## 12. 完整调用示例

先登录商家并保存 Token：

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"merchant","password":"123456"}'
```

从返回的 `data.token` 中取出 Token，再查询本店订单：

```bash
curl http://localhost:3000/api/merchants/orders?status=accepted \
  -H "Authorization: Bearer <TOKEN>"
```

商家出餐：

```bash
curl -X POST http://localhost:3000/api/merchants/orders/5/ready \
  -H "Authorization: Bearer <TOKEN>"
```

登录骑手并查询可接订单：

```bash
curl http://localhost:3000/api/rider/orders/available \
  -H "Authorization: Bearer <RIDER_TOKEN>"
```

骑手取货和送达：

```bash
curl -X POST http://localhost:3000/api/rider/orders/8/accept \
  -H "Authorization: Bearer <RIDER_TOKEN>"

curl -X POST http://localhost:3000/api/rider/orders/8/deliver \
  -H "Authorization: Bearer <RIDER_TOKEN>"
```

## 13. 演示账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 消费者 | `consumer` | `123456` |
| 商家 | `merchant` | `123456` |
| 骑手 | `rider` | `123456` |
| 平台管理员 | `admin` | `admin123` |

## 14. 当前实现边界与安全说明

- 商家坐标需要在入驻申请或店铺资料中填写；系统尚未接入地址转经纬度的地图服务。
- 骑手坐标存储在用户表的经纬度字段中；当前接口文档没有单独提供“更新骑手位置”的接口。
- 距离是球面直线距离，不是地图规划的骑行路线，也没有配送时长和配送费计算。
- `/api/admin/merchants`、`/api/admin/riders`、`/api/admin/statistics`、`/api/admin/categories` 均已接入 `JwtAuthGuard` 和 `RolesGuard`，只允许 `admin` 角色访问。
- 商家商品、订单和营收接口会校验商家角色及店铺审核状态；骑手接口会校验骑手角色。
- 仓库中的 [openapi.yaml](./openapi.yaml) 由 NestJS Swagger 模块生成，接口变更后可运行 `npm run docs:openapi` 同步更新。
