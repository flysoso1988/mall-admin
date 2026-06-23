# AGENTS.md — 商城-admin

## 强制规则

- 所有文档、回复和思考过程必须使用简体中文
- 修改较大时，先说明方案，等待用户确认后再执行

## 环境变量

| 变量 | 值 |
|------|-----|
| `uniCloud目录` | `D:\Works\uniapp\商城-admin\uniCloud-alipay` |
| `router主函数名` | `router` |
| `文档根目录` | `D:\Works\uniapp\vk-unicloud-docs\docs` |

- 后端代码统一写在 `D:\Works\uniapp\商城-admin\uniCloud-alipay\cloudfunctions\router\` 目录下
- 查看文档时优先查看 `文档根目录`

## 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 普通变量 | camelCase | `userInfo` |
| 数据库字段名 | snake_case | `user_id` |
| 数据库表名 | kebab-case | `uni-id-users` |
| 新建数据表 | 必须以 `vk-` 开头 | `vk-mall-goods` |

## 项目技术栈

- **前端**: Vue 2 + Vuex + element-ui 2.15 + umy-ui 1.1.6
- **后端**: uniCloud（阿里云）+ vk-unicloud-router
- **多语言**: vue-i18n（zh-Hans / zh-Hant / en）

## 前后端目录结构

### 前端页面

| 路径 | 说明 |
|------|------|
| `pages/` | 主包（首页、登录） |
| `pages/mall/` | 商城模块 |
| `pages/shop/` | 店铺模块 |
| `pages/member/` | 会员模块 |
| `pages/finance/` | 财务模块 |
| `pages/marketing/` | 营销模块 |
| `pages/design/` | 设计模块 |
| `pages/system/` | 系统管理 |
| `pages/setting/` | 设置模块 |
| `pages/system_uni/` | 系统工具 |
| `pages_plugs/` | 插件页面 |

### 后端云函数

后端入口：`uniCloud-alipay/cloudfunctions/router/`

```
router/
├── index.js           # 入口（勿改，由 vk-unicloud 自动路由）
├── config.js          # 云函数配置
├── service/           # 业务逻辑层
│   ├── admin/         # PC 后台管理端
│   │   └── {模块}/{权限级别}/{动作}.js
│   ├── client/        # 客户端逻辑（H5/小程序/APP）
│   ├── user/          # 用户中心
│   │   ├── kh/        # 需登录
│   │   ├── pub/       # 公开访问
│   │   └── sys/       # 仅管理员
│   ├── plugs/         # 插件逻辑
│   ├── template/      # 云函数模板
│   ├── store/         # 商家逻辑
│   └── crontab/       # 定时任务
├── middleware/         # 中间件
├── dao/               # 数据访问层
└── util/              # 工具函数
```

## 后端服务路由规则

URL 地址直接映射到 `service/` 目录的文件路径：

| 前端调用 URL | 对应文件 |
|-------------|---------|
| `admin/system/app/sys/getList` | `service/admin/system/app/sys/getList.js` |

每个文件导出 `main` 函数：

```js
module.exports = {
  main: async (event) => {
    let { data, userInfo, util } = event;
    // 业务逻辑
    return { code: 0, msg: '' };
  },
};
```

前端调用方式：
```js
vk.callFunction({ url: 'admin/system/app/sys/getList', data: { ... } });
```

### 权限级别

| 目录 | 权限 |
|------|------|
| `sys/` | 仅管理员可访问 |
| `kh/` | 需登录用户可访问 |
| `pub/` | 公开访问 |

## 数据库

- Schema 文件：`uniCloud-alipay/database/*.schema.json`
- 初始化数据：`uniCloud-alipay/database/db_init.json`
- 内置集合前缀：`opendb-`（标准）、`uni-id-`（用户身份）
- 业务集合前缀：`vk-`（商城业务）

## 开发注意事项

- H5 路由模式为 hash，base 路径为 `/admin/`
- 前端通过 `vk.callFunction()` 调用后端接口
- 新增业务数据表必须以 `vk-` 开头
- 勿修改 `router/index.js`（框架自动路由）
- 新建云函数参考 `service/muban.js`（普通模式）或 `service/muban_object.js`（云对象模式）
- 菜单配置：`app.config.js` 中配置静态菜单，`static_menu/` 下为菜单 JSON
