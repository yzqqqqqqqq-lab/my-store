# Vercel Shop (Headless Shopify Storefront)

基于 **Next.js 16 (App Router)**、**Shopify Storefront API**、**Tailwind CSS 4** 和 **next-intl** 构建的现代化 Headless 电商独立站。

---

## 🌟 核心特性 (Features)

- **Shopify 原生驱动**：商品列表、详情、多规格、库存、购物车、多币种与结账均由 Shopify Storefront API 实时驱动。
- **全站多语言与多区域市场 (Multi-market & i18n)**：
  - 支持 `en-US`（美国）、`en-CA`（加拿大）、`en-GB`（英国）、`de-DE`（德国）等多语言与本地货币自动切换。
  - 基于 URL 路径隔离与缓存优化（例如 `/en-US`、`/de-DE`）。
- **交互体验**：
  - 滑出式侧边购物车抽屉（Cart Drawer）、阶梯满减/赠品进度条（Tiered Progress）、优惠码即时生效。
  - 即时搜索弹窗（Search Modal）与无刷新筛选/排序。
- **高性能 & SEO**：
  - Next.js 16 静态首屏优化与 ISR 增量渲染，首屏毫秒级加载。
  - 原生生成 `/sitemap.xml`、`/robots.txt`、Schema.org 结构化数据以及 `/llms.txt`。

---

## 🛠️ 本地开发环境启动 (Getting Started)

### 1. 安装依赖

推荐使用 **pnpm 12+** 和 **Node.js 26+**：

```bash
pnpm install
```

### 2. 配置环境变量

从示例文件创建本地环境变量：

```bash
cp .env.example .env.local
```

在 `.env.local` 中填入你的 Shopify 店铺凭证：

```ini
# 必须配置项
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN="your-store.myshopify.com"
NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN="your-storefront-access-token"
NEXT_PUBLIC_SHOPIFY_SHOP_ID="123456789"

# 可选配置（用于 Webhook 自动刷新缓存等）
# SHOPIFY_WEBHOOK_SECRET="your-webhook-secret"
# REVALIDATE_SECRET="your-revalidate-secret"
```

### 3. 启动开发服务器

```bash
pnpm dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 即可开始调试。

---

## 🚀 部署到 Vercel 测试环境 (Deploying to Vercel)

你无需购买域名，部署后 Vercel 会自动分配免费且带 HTTPS 的测试域名（如 `https://my-store-xxx.vercel.app`）。

### 第一步：导入 GitHub 仓库

1. 打开 [Vercel 官网 (vercel.com)](https://vercel.com) 并登录你的账号。
2. 在控制台点击右上角的 **「Add New...」** -> **「Project」**。
3. 在 GitHub 列表中找到你的项目仓库，点击 **「Import」**。

### 第二步：配置环境变量 (Environment Variables)

在部署配置页面（Configure Project）中，展开 **Environment Variables** 选项，添加以下必须变量：

| Key                                           | 说明                    | 示例值                              |
| --------------------------------------------- | ----------------------- | ----------------------------------- |
| `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN`            | 你的 Shopify 域名       | `talon-test-mizkdhml.myshopify.com` |
| `NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Storefront API 访问令牌 | `xxxxxxxxxxxxxxxxxxxxxxxx`          |
| `NEXT_PUBLIC_SHOPIFY_SHOP_ID`                 | 店铺数字 ID             | `123456789`                         |

> 💡 **提示**：直接把本地 `.env.local` 里的这三项内容复制粘贴进去即可（可以勾选应用于 `Production`、`Preview` 和 `Development`）。

### 第三步：点击部署 (Deploy)

1. 点击下方的 **「Deploy」** 按钮。
2. 等待 1~2 分钟构建。
3. 构建成功后，你会看到彩带页面，并获得一个公网测试链接（如 `https://your-store.vercel.app`）。
4. 点击该链接，即可在公网设备上测试完整的商城浏览、多语言切换、加购和结算流程！

---

## ⚙️ 进阶配置 (上线生产与自动化)

### 1. 绑定正式域名

- 在 Vercel 项目设置 **Settings -> Domains** 中输入你的正式域名（如 `www.yourbrand.com`）。
- 按照页面提示，在域名解析服务商处添加一条 `CNAME` 指向 `cname.vercel-dns.com`。

### 2. 配置 Shopify Webhook（商品修改自动刷新前台）

- 在 Shopify 后台配置 Webhook 订阅（`products/update`, `collections/update` 等），指向 `https://<你的域名>/api/webhooks/shopify`。
- 将生成的 Webhook 密钥填入 Vercel 的环境变量 `SHOPIFY_WEBHOOK_SECRET`，即可实现前台内容自动增量刷新。

---

## 📦 常用命令 (Scripts)

```bash
pnpm dev          # 启动本地开发服务
pnpm build        # 构建生产版本并验证页面生成
pnpm start        # 运行构建产物
pnpm lint         # 执行 Oxlint 代码检查
pnpm typecheck    # 执行 TypeScript 类型检查
pnpm format       # 自动格式化代码 (Prettier)
```

---

## 📄 License

MIT
