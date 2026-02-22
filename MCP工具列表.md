# [4. 工具](https://open.mcd.cn/mcp/doc#4-%E5%B7%A5%E5%85%B7)

> MCP Server 目前所支持的 Tools



## [4.1 工具列表](https://open.mcd.cn/mcp/doc#41-%E5%B7%A5%E5%85%B7%E5%88%97%E8%A1%A8)

| **Tool**           | **Name**               | **Description**                                                                                                                                            |
| ------------------------ | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| list-nutrition-foods     | 餐品营养信息列表             | 获取麦当劳常见餐品的营养成分数据，包括能量、蛋白质、脂肪、碳水化合物、钠、钙等信息。当用户咨询麦当劳餐品的热量、营养，或需要帮助用户搭配指定热量套餐时使用此工具 |
| delivery-query-addresses | 获取用户可配送地址列表       | 查询用户已创建的配送地址列表，用于外送点餐时选择配送地址，并获取对应门店信息（storeCode、beCode）                                                                |
| delivery-create-address  | 新增配送地址                 | 当用户无可配送地址或需新增收货地址时使用，用于创建新的可配送地址                                                                                                 |
| query-store-coupons      | 查询用户在当前门店可用券     | 查询用户在当前门店下可使用的优惠券列表，用于点餐时选择可用优惠                                                                                                   |
| query-meals              | 查询当前门店可售卖的餐品列表 | 查询当前门店可售卖的餐品菜单（分类、餐品编码、标签等），用于点餐选品                                                                                             |
| query-meal-detail        | 查询餐品详情                 | 根据餐品编码查询餐品详情（套餐组成、默认选择等），用于查看套餐包含内容                                                                                           |
| calculate-price          | 商品价格计算                 | 根据用户选购商品列表（可含优惠券）计算商品金额、配送费、优惠金额及应付总价                                                                                       |
| create-order             | 创建外送订单                 | 根据门店信息、配送地址、商品列表创建外送订单，返回订单详情与支付链接                                                                                             |
| query-order              | 查询订单详情                 | 查询订单状态、订单内容、配送信息等，用于用户查看订单进度或确认订单信息                                                                                           |
| campaign-calendar        | 活动日历查询工具             | 查询麦当劳中国当月的营销活动日历，返回进行中、往期和未来日期的活动                                                                                               |
| available-coupons        | 麦麦省券列表查询             | 查询用户当前可领取的麦麦省的优惠券列表                                                                                                                           |
| auto-bind-coupons        | 麦麦省一键领券               | 自动领取麦麦省所有当前可用的麦当劳优惠券。无需指定具体的优惠券和couponId，系统会自动领取用户可领的所有券                                                         |
| query-my-coupons         | 我的优惠券查询               | 查询我有哪些可用的优惠券。就像打开麦当劳App的"我的优惠券"页面，能看到所有可以用来点餐的优惠券列表                                                                |
| query-my-account         | 我的积分查询                 | 查询用户积分账户信息，包括可用积分、累计积分、冻结积分、即将过期积分等                                                                                           |
| mall-points-products     | 积分兑换商品列表             | 查询麦麦商城内可以用积分兑换的餐品券（不包含积分兑换的实物或者积分兑换的第三方码）                                                                               |
| mall-product-detail      | 积分兑换商品详情             | 查询指定积分兑换商品券的详细信息（图片、积分、有效期、说明、详情等）                                                                                             |
| mall-create-order        | 积分兑换商品下单             | 使用积分兑换指定餐品券，完成积分扣减并发放券码，返回兑换订单号与券码信息                                                                                         |
| now-time-info            | 获取当前时间信息             | 返回当前的完整时间信息，以便于 LLM 知道当前的时间和日期                                                                                                          |



## [4.2 点餐](https://open.mcd.cn/mcp/doc#42-%E7%82%B9%E9%A4%90)

### [4.2.1 餐品营养信息列表](https://open.mcd.cn/mcp/doc#421-%E9%A4%90%E5%93%81%E8%90%A5%E5%85%BB%E4%BF%A1%E6%81%AF%E5%88%97%E8%A1%A8)

**描述：**

> 获取麦当劳常见餐品的营养成分数据，包括能量、蛋白质、脂肪、碳水化合物、钠、钙等信息。当用户咨询麦当劳餐品的热量、营养，或需要帮助用户搭配指定热量套餐时使用此工具。

**入参：**

> 无需入参

**响应内容：**

> 注意：为优化 LLM Token 消耗，营养信息采用紧凑格式（toon 格式）返回，而非标准 JSON 数组格式。

示例：

```json
{
    "success": true,
    "code": 200,
    "message": "请求成功",
    "datetime": "2026-01-23 09:32:44",
    "data": "[1]{productName,nutritionDescription,energyKj,energyKcal,protein,fat,carbohydrate,sodium,calcium}:\n  猪柳麦满分,null,1288,308,16,16,24,781,213\n "
}
```

### [4.2.2 获取用户可配送地址列表](https://open.mcd.cn/mcp/doc#422-%E8%8E%B7%E5%8F%96%E7%94%A8%E6%88%B7%E5%8F%AF%E9%85%8D%E9%80%81%E5%9C%B0%E5%9D%80%E5%88%97%E8%A1%A8)

**描述：**

> 查询用户已创建的配送地址列表。当用户有麦当劳点餐需求时使用此工具。

**入参：**

> 无需入参

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 14:29:28",
  "traceId": "f2a0d969353467c957fd6728166eb430",
  "data": {
    "addresses": [
      {
        "addressId": "1",
        "contactName": "张三",
        "phone": "152****6666",
        "fullAddress": "xx省xx市xxx小区 x栋x单元xxx室",
        "storeCode": "12345",
        "storeName": "xxx",
        "beCode": "12345"
      }
    ]
  }
}
```

### [4.2.3 新增配送地址](https://open.mcd.cn/mcp/doc#423-%E6%96%B0%E5%A2%9E%E9%85%8D%E9%80%81%E5%9C%B0%E5%9D%80)

**描述：**

> 用户无可配送地址或者当前列表内无用户期望的配送地址时，用户可以使用该工具新增配送地址。

**入参：**

| name          | description                                                  |
| ------------- | ------------------------------------------------------------ |
| city          | 城市名称，必填。如 `南京市`                                |
| contactName   | 联系人姓名，必填。如 `李明`                                |
| gender        | 性别，非必传。如 `先生`、`女士`                          |
| phone         | 联系人电话号码，必填。类型为 11 位手机号，如 `16666666666` |
| address       | 配送地址，必填。如 `清竹园9号楼`                           |
| addressDetail | 配送地址门牌号，必填。如 `2单元508`                        |

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 14:29:28",
  "traceId": "f2a0d969353467c957fd6728166eb430",
  "data": {
    "addressId": "1",
    "contactName": "张三",
    "phone": "152****6666",
    "fullAddress": "xx省xx市xxx小区 x栋x单元xxx室",
    "storeCode": "12345",
    "storeName": "xxx",
    "beCode": "12345"
  }
}
```

### [4.2.4 查询用户在当前门店可用券](https://open.mcd.cn/mcp/doc#424-%E6%9F%A5%E8%AF%A2%E7%94%A8%E6%88%B7%E5%9C%A8%E5%BD%93%E5%89%8D%E9%97%A8%E5%BA%97%E5%8F%AF%E7%94%A8%E5%88%B8)

**描述：**

> 查询用户在当前门店可用的优惠券。当用户询问当前有哪些可以使用的优惠券时，可以使用该工具进行查询。

**入参：**

| name      | description                     |
| --------- | ------------------------------- |
| storeCode | 门店编码，必填                  |
| beCode    | BE编码（brand extension），必填 |

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 14:32:41",
  "traceId": "0f694a844e393e6cb0717455d9229a24",
  "data": [
    {
      "title": "外送优惠券二次券",
      "couponId": "xxxxxxxxxx",
      "couponCode": "xxxxxx",
      "tradeDateTime": "2025-04-21 23:23:00-2026-07-01 23:59:59",
      "products": [
        {
          "productCode": "xxxxxxxxx",
          "productName": "甜蜜小食1+1"
        }
      ]
    }
  ]
}
```

### [4.2.5 查询当前门店可售卖的餐品列表](https://open.mcd.cn/mcp/doc#425-%E6%9F%A5%E8%AF%A2%E5%BD%93%E5%89%8D%E9%97%A8%E5%BA%97%E5%8F%AF%E5%94%AE%E5%8D%96%E7%9A%84%E9%A4%90%E5%93%81%E5%88%97%E8%A1%A8)

**描述：**

> 查询当前门店可售餐品列表。当用户希望获取门店菜单或者点单时，可以调用这个工具获取当前门店可售的餐品。

**入参：**

| name      | description                     |
| --------- | ------------------------------- |
| storeCode | 门店编码，必填                  |
| beCode    | BE编码（brand extension），必填 |

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 09:47:35",
  "traceId": "4b2b4de1d772dad2dc498597c65cf3af",
  "data": {
    "categories": [
      {
        "name": "人气热卖",
        "meals": [
          {
            "code": "9900008139",
            "tags": []
          },
          {
            "code": "9900008169",
            "tags": []
          },
          {
            "code": "920215",
            "tags": [
              "第二份半价"
            ]
          }
        ],
        "daypart": 8
      }
    ],
    "meals": {
      "920215": {
        "name": "培根安格斯厚牛堡大套餐",
        "currentPrice": "55.5"
      },
      "9900008139": {
        "name": "DC套餐测试",
        "currentPrice": "14"
      },
      "9900008169": {
        "name": "双层深海鳕鱼堡",
        "currentPrice": "25"
      }
    }
  }
}
```

### [4.2.6 查询餐品详情](https://open.mcd.cn/mcp/doc#426-%E6%9F%A5%E8%AF%A2%E9%A4%90%E5%93%81%E8%AF%A6%E6%83%85)

**描述：**

> 根据餐品列表中返回的餐品编码，可以查看套餐的组成等信息。当用户需要查看餐品详情时使用此工具。

**重点注意：**

> 当前版本（v1.0.2）暂不支持更换默认选择，该功能将在后续版本中提供。

**入参：**

| name      | description                     |
| --------- | ------------------------------- |
| code      | 餐品编码，必填                  |
| storeCode | 门店 code                       |
| beCode    | BE编码（brand extension），必填 |

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 14:37:19",
  "traceId": "21de60d22eea026cae0428f714359e2c",
  "data": {
    "code": "9900008139",
    "price": "14",
    "rounds": [
      {
        "id": 1,
        "name": "汉堡包",
        "quantity": 1,
        "maxQuantity": 1,
        "minQuantity": 1,
        "choices": [
          {
            "code": "1000",
            "name": "汉堡包-pool1",
            "quantity": 1,
            "maxQuantity": -1
          }
        ]
      }
    ]
  }
}
```

### [4.2.7 商品价格计算](https://open.mcd.cn/mcp/doc#427-%E5%95%86%E5%93%81%E4%BB%B7%E6%A0%BC%E8%AE%A1%E7%AE%97)

**描述：**

> 计算用户购买商品及优惠价格。当用户询问商品或商品组合的价格时，可以使用此工具。

**入参：**

| name      | description                                                     |
| --------- | --------------------------------------------------------------- |
| storeCode | 门店编码（从 `delivery-query-addresses` 获取）                |
| beCode    | BE编码（brand extension，从 `delivery-query-addresses` 获取） |
| items     | 商品列表（数组）                                                |

`items` 字段结构：

| name        | description                                                     |
| ----------- | --------------------------------------------------------------- |
| productCode | 餐品编码，必填（如果用户使用优惠券，则productCode为券商品code） |
| quantity    | 商品数量，必填                                                  |
| couponId    | 优惠券ID，选填（如果用户要使用优惠券）                          |
| couponCode  | 优惠券编码，选填（如果用户要使用优惠券）                        |

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 14:39:50",
  "traceId": "1f90ace087d33bdabd3b8c27da4e7b0a",
  "data": {
    "productOriginalPrice": 1600,
    "productPrice": 1600,
    "deliveryOriginalPrice": 600,
    "deliveryPrice": 600,
    "originalPrice": 2200,
    "discount": 0,
    "price": 2200,
    "productList": [
      {
        "productCode": "xxxxxxx",
        "productName": "DC套餐测试",
        "quantity": 1,
        "originalSubtotal": 1600,
        "subtotal": 1600
      }
    ]
  }
}
```

### [4.2.8 创建外送订单](https://open.mcd.cn/mcp/doc#428-%E5%88%9B%E5%BB%BA%E5%A4%96%E9%80%81%E8%AE%A2%E5%8D%95)

**描述：**

> 创建外送订单。当用户希望下单时可使用此工具。

**入参：**

| name      | description                                                     |
| --------- | --------------------------------------------------------------- |
| storeCode | 门店编码（从 `delivery-query-addresses` 获取）                |
| beCode    | BE编码（brand extension，从 `delivery-query-addresses` 获取） |
| items     | 商品列表（数组）                                                |

`items` 字段结构：

| name        | description                                                     |
| ----------- | --------------------------------------------------------------- |
| productCode | 餐品编码，必填（如果用户使用优惠券，则productCode为券商品code） |
| quantity    | 商品数量，必填                                                  |
| couponId    | 优惠券ID，选填（如果用户要使用优惠券）                          |
| couponCode  | 优惠券编码，选填（如果用户要使用优惠券）                        |

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 14:42:51",
  "traceId": "80572509920e2e1e4a4373ee9eeca070",
  "data": {
    "orderId": "1030938730000733964700499858",
    "payId": "11940981078137585664",
    "payH5Url": "https://m.mcd.cn/mcp/scanToPay?orderId=1030779030000000000000000",
    "orderDetail": {
      "orderStatus": "待支付",
      "storeName": "xxxxxx门店",
      "storeAddress": "xxxxx",
      "orderProductList": [
        {
          "productName": "DC套餐测试",
          "quantity": 1,
          "price": "16",
          "comboItemList": [
            {
              "itemName": "汉堡包-pool1 加一份奶油(加)",
              "itemQuantity": 1
            }
          ]
        }
      ],
      "totalAmount": "22",
      "realTotalAmount": "22",
      "totalDiscountAmount": "0",
      "couponList": [],
      "deliveryInfo": {
        "deliveryType": "立即送出",
        "deliveryAddress": "xxxx小区-xx栋",
        "addressDetail": "xxx号房间",
        "customerNickname": "张三",
        "mobilePhone": "152****6666",
        "expectDeliveryTime": ""
      },
      "createTime": "2026-02-09 14:42:51",
      "deliveryPrice": "6",
      "realDeliveryPrice": "6",
      "productPrice": "16"
    }
  }
}
```

### [4.2.9 查询订单详情](https://open.mcd.cn/mcp/doc#429-%E6%9F%A5%E8%AF%A2%E8%AE%A2%E5%8D%95%E8%AF%A6%E6%83%85)

**描述：**

> 查询订单详情。当用户希望查询订单状态、订单进度等信息时，可以使用该工具获取。

**入参：**

| name    | description  |
| ------- | ------------ |
| orderId | 订单号，必填 |

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 14:44:29",
  "traceId": "341e2dce2af4a61497b52097125a8a77",
  "data": {
    "orderId": "1030938730000733964700499858",
    "orderStatus": "待支付",
    "storeName": "xxxxx门店",
    "orderProductList": [
      {
        "productName": "DC套餐测试",
        "quantity": 1,
        "price": "16",
        "comboItemList": [
          {
            "itemName": "汉堡包-pool1 加一份奶油(加)",
            "itemQuantity": 1
          }
        ]
      }
    ],
    "totalAmount": "22",
    "realTotalAmount": "22",
    "totalDiscountAmount": "0",
    "couponList": [],
    "deliveryInfo": {
      "deliveryType": "立即送出",
      "deliveryAddress": "xxxx小区-xx栋",
      "addressDetail": "xxx号房间",
      "customerNickname": "张三",
      "mobilePhone": "152****6666",
      "expectDeliveryTime": ""
    },
    "createTime": "2026-02-09 14:42:51",
    "deliveryPrice": "6",
    "realDeliveryPrice": "6",
    "productPrice": "16"
  }
}
```

---

## [4.3 麦麦日历](https://open.mcd.cn/mcp/doc#43-%E9%BA%A6%E9%BA%A6%E6%97%A5%E5%8E%86)

### [4.3.1 活动日历查询工具](https://open.mcd.cn/mcp/doc#431-%E6%B4%BB%E5%8A%A8%E6%97%A5%E5%8E%86%E6%9F%A5%E8%AF%A2%E5%B7%A5%E5%85%B7)

**描述：**

> 查询麦当劳中国当月的营销活动日历，返回进行中、往期和未来日期的活动。适用于查看用户进行中和即将到来的可参与活动，还可查询用户对活动的订阅状态。

**入参：**

|     name     |                                                          description                                                          |
| :-----------: | :----------------------------------------------------------------------------------------------------------------------------: |
| specifiedDate | 查询指定日期范围的活动(格式: yyyy-MM-dd)，返回该日期附近一共三天的活动，非必传，默认查询当前月的活动，查询今天的活动不需要入参 |

**响应内容：**

> 注意：活动内容为营销文案，可能包含表情符号等营销元素。

示例：

```markdown
### 当前时间：2025-12-09 14:48:42
### 活动列表：
#### 12月8日 往期回顾
-   **活动标题**：小女警沙发！12月12日麦麦商城见！⏰\
    **活动内容介绍**：❗️超萌酷小女警爱心沙发来袭
    😍小女警+汉堡刺绣+粉嫩配色
    ✨满满英雄力和快乐能量！
    💥12月12日14:00准时发售
    👇提前预约，心动别错过！\
    **活动图片介绍**：\
    <img src="https://cms-cdn.mcd.cn/img/short-content/86a849ae4b9528e53ac595ffa1b39cf9.png" alt="" height="300" width="auto">
#### 12月9日 今日
-   **活动标题**：⏳倒计时！超人气「芝芝火腿扒堡」即将回归！\
    **活动内容介绍**：🍔松软芝芝火腿扒堡搭配鲜萃咖啡
    💥一堡+一咖啡！还是天天￥9.9！
    ☀一口下去给元气满满的早晨充能！
    ⏰12月15日起，超值低价闭眼冲！\
    **活动图片介绍**：\
    <img src="https://cms-cdn.mcd.cn/img/short-content/39bb241887869bca544b67a355cb616f.jpg" alt="" height="300" width="auto">
```

---

## [4.4 麦麦省领券](https://open.mcd.cn/mcp/doc#44-%E9%BA%A6%E9%BA%A6%E7%9C%81%E9%A2%86%E5%88%B8)

### [4.4.1 麦麦省券列表查询](https://open.mcd.cn/mcp/doc#441-%E9%BA%A6%E9%BA%A6%E7%9C%81%E5%88%B8%E5%88%97%E8%A1%A8%E6%9F%A5%E8%AF%A2)

**描述：**

> 查询用户当前可领取的麦麦省的优惠券列表。返回券名称、图片、状态和促销标签。当用户询问有什么优惠、可以领什么券时使用此工具。

**入参：**

> 无需入参

**响应内容：**

示例：

```markdown
### 麦麦省优惠券列表：
- 优惠券标题：11.9元麦乐鸡 \
  状态：已领取 \
  优惠券图片：\
    <img src="https://img.mcd.cn/cms/images/077b86c9268d33a0.png" height="auto" width="300">
- 优惠券标题：9.9元薯你最甜 \
  状态：未领取 \
  优惠券图片：\
    <img src="https://img.mcd.cn/cms/images/0853e0f8882dc66e.png" height="auto" width="300">
- 优惠券标题：北非蛋风味麦满分 \
  状态：不可领取 \
  优惠券图片：\
    <img src="https://img.mcd.cn/cms/images/6714e5753b475d96.png" height="auto" width="300">
```

### [4.4.2 麦麦省一键领券](https://open.mcd.cn/mcp/doc#442-%E9%BA%A6%E9%BA%A6%E7%9C%81%E4%B8%80%E9%94%AE%E9%A2%86%E5%88%B8)

**描述：**

> 自动领取麦麦省所有当前可用的麦当劳优惠券。无需指定具体的优惠券和couponId，系统会自动领取用户可领的所有券。当用户说"帮我领券"、"自动领取优惠券"、"一键领券"时使用此工具。

**入参：**

> 无需入参

**响应内容：**

示例：

```markdown
### 🎉 领券结果

**总计**: 1 张优惠券
**成功**: 1 张
**失败**: 0 张

---

#### ✅ 成功领取的优惠券：

- **9.9元薯你最甜**
  - couponId：8ED8D8BEBEBDEF26B615682E92EFAC86
  - couponCode：MCDD60T892ST5EV00N1090
  - 图片：<img src="https://img.mcd.cn/cms/images/0853e0f8882dc66e.png" alt="9.9元薯你最甜" height="200" width="auto">
```

### [4.4.3 我的优惠券查询](https://open.mcd.cn/mcp/doc#443-%E6%88%91%E7%9A%84%E4%BC%98%E6%83%A0%E5%88%B8%E6%9F%A5%E8%AF%A2)

**描述：**

> 查询我有哪些可用的优惠券。就像打开麦当劳App的"我的优惠券"页面，能看到所有可以用来点餐的优惠券列表。  **包括但不限于使用场景** ： - 用户想知道自己有哪些优惠券可以用 - 检查优惠券的有效期和使用条件 - 查看优惠券数量和状态

**入参：**

> 无需入参

**响应内容：**

示例：

```markdown
# 您的优惠券列表

共 1 张可用优惠券

## 9.9元薯你最甜
- **优惠**: ¥9.9 (用券价格)
- **有效期**: 2025-12-09 00:00-2026-02-12 23:59
- **领取时间**: 今日收到
- **标签**: 到店专用、外送专用

<img src="https://mcd-portal-prod-cos1-1300270282.cos.ap-shanghai.myqcloud.com/campaign/prod/campaign-offer/coupon/66f226e438714697b9f15d1a753d91ba/%E5%A4%A7%E8%96%AF%E6%9D%A1.jpg?sign=q-sign-algorithm%3Dsha1%26q-ak%3DAKIDCD6mEcX25tVrjNxiPvEICas0uXyBKIBs%26q-sign-time%3D1763363214%3B1921043214%26q-key-time%3D1763363214%3B1921043214%26q-header-list%3D%26q-url-param-list%3D%26q-signature%3D59b757fb6a863e8debfcdce8e595bf268d9c0cb9" alt="悟空加价特调免费券0411" height="300" width="auto">

```

---

## [4.5 麦麦商城](https://open.mcd.cn/mcp/doc#45-%E9%BA%A6%E9%BA%A6%E5%95%86%E5%9F%8E)

### [4.5.1 我的积分查询](https://open.mcd.cn/mcp/doc#451-%E6%88%91%E7%9A%84%E7%A7%AF%E5%88%86%E6%9F%A5%E8%AF%A2)

**描述：**

> 查询用户的积分账户信息，包含历史积分累计、可用积分数量、过期积分数量等；当用户询问账户下积分数量情况时使用此工具。

**入参：**

> 无需入参

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 13:58:34",
  "traceId": "713a18de45735089a3b8a0e8a7cf3e36",
  "data": {
    "availablePoint": "7592",
    "accumulativePoint": "141760.94",
    "currency": "麦当劳积分",
    "currentMouthExpirePoint": "0",
    "expiredPoint": "0",
    "frozenPoint": "30",
    "lastMouthExpirePoint": "0",
    "nextMouthExpirePoint": "0",
    "usedPoint": "115474.14"
  }
}
```

### [4.5.2 积分兑换商品列表](https://open.mcd.cn/mcp/doc#452-%E7%A7%AF%E5%88%86%E5%85%91%E6%8D%A2%E5%95%86%E5%93%81%E5%88%97%E8%A1%A8)

**描述：**

> 查询麦麦商城内，可以用积分兑换的餐品券（不包含积分兑换的实物或者积分兑换的第三方码）。 当用户询问可以用积分兑换哪些商品券时使用此工具。

**入参：**

> 无需入参

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 13:59:12",
  "traceId": "43d1d331b103b29bd07a93d441409804",
  "data": [
    {
      "spuName": "中杯拿铁/美式500积分",
      "spuId": 542,
      "skuId": 10997,
      "spuImage": "https://img.mcd.cn/gallery/b6e0616d94c1f733.png",
      "point": "500",
      "shopId": 2,
      "selling": "",
      "upTime": "2026-02-02 00:00:00",
      "downTime": "2026-04-30 23:59:59"
    }
  ]
}
```

### [4.5.3 积分兑换商品详情](https://open.mcd.cn/mcp/doc#453-%E7%A7%AF%E5%88%86%E5%85%91%E6%8D%A2%E5%95%86%E5%93%81%E8%AF%A6%E6%83%85)

**描述：**
查询可用积分兑换的商品券详细信息。
当用户想了解某个商品券的详细信息（如使用方式、有效期等）时，可以使用此工具。

**入参：**

| name  | description                                                                 |
| ----- | --------------------------------------------------------------------------- |
| spuId | 用户在积分兑换商品列表中选择的商品spuId，表示这个商品的 id，必传，Long 类型 |

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 14:03:20",
  "traceId": "801b027a09821d95f8a8d26337245ea7",
  "data": {
    "spuName": "中杯拿铁/美式500积分",
    "spuId": 542,
    "skuId": 10997,
    "images": [
      "https://img.mcd.cn/gallery/b6e0616d94c1f733.png"
    ],
    "points": "500",
    "shopId": 2,
    "extTradePrice": "7",
    "selling": "",
    "note": "note",
    "detail": "detail",
    "upDate": "2026-02-02 00:00:00",
    "downDate": "2026-04-30 23:59:59"
  }
}
```

### [4.5.4 积分兑换商品下单](https://open.mcd.cn/mcp/doc#454-%E7%A7%AF%E5%88%86%E5%85%91%E6%8D%A2%E5%95%86%E5%93%81%E4%B8%8B%E5%8D%95)

**描述：**

> 支持用户使用积分兑换商品券，完成积分检验、积分扣减以及发券。当用户需要使用积分兑换某种商品券时使用此工具。

**入参：**

| name  | description                                                                         |
| ----- | ----------------------------------------------------------------------------------- |
| skuId | 用户在积分兑换商品列表中选择的商品skuId，表示这个商品具体的规格 id，必传，Long 类型 |
| count | 表示用户要兑换券的数量，非必传，Integer 类型，默认=1                                |

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2026-02-09 14:04:51",
  "traceId": "da02dd48f941d934e4765627acdc27f4",
  "data": {
    "orderId": "ECS1202144786604392448",
    "coupons": [
      {
        "couponId": "2BCEFFB7E1CEA6BD32A43C45A1CE80B3",
        "orderItemId": "202144786647384064",
        "couponCodes": [
          "MCDD6E08N9100KC050F087"
        ],
        "orderItemStatus": 1
      }
    ],
    "orderStatus": 30,
    "status": 1
  }
}
```

---

## [4.6 通用](https://open.mcd.cn/mcp/doc#46-%E9%80%9A%E7%94%A8)

### [4.6.1 当前时间信息查询工具](https://open.mcd.cn/mcp/doc#461-%E5%BD%93%E5%89%8D%E6%97%B6%E9%97%B4%E4%BF%A1%E6%81%AF%E6%9F%A5%E8%AF%A2%E5%B7%A5%E5%85%B7)

**描述：**

> 获取当前时间信息 - 返回当前服务器的完整时间信息，包括： - 时间戳（毫秒级） - 格式化的日期时间 - 年月日信息 - 时区和UTC时间 在你不知道当前时间，并且用户需要指定日期查询活动日历的时候有用

**入参：**

> 无需入参

**响应内容：**

示例：

```json
{
  "success": true,
  "code": 200,
  "message": "请求成功",
  "datetime": "2025-12-11 17:57:05",
  "traceId": "7b7255e6b4682f35dc0b4df39ffcf02d",
  "data": {
    "timestamp": 1765447025424,
    "datetime": "2025-12-11T17:57:05.424",
    "formatted": "2025-12-11 17:57:05",
    "date": "2025-12-11",
    "year": 2025,
    "month": 12,
    "day": 11,
    "dayOfWeek": "THURSDAY",
    "timezone": "GMT+08:00",
    "offset": "+08:00",
    "utc": "2025-12-11T09:57:05.425Z"
  }
}
```
