# 组件渲染重构 - 实现计划

## 步骤 1: 修改 ComponentPanel.vue - 添加 render 函数

为 basicComponents 数组中的每个组件添加 render 函数：

- text 组件 - 返回文本 div
- image 组件 - 返回图片 div
- button 组件 - 返回按钮
- swiper 组件 - 返回轮播容器
- goodsCard 组件 - 返回商品卡片

## 步骤 2: 修改 update.vue - 传递组件定义

将 basicComponents 数组通过 props 传递给 Canvas.vue：
```js
<Canvas
  :page-data="pageData"
  :components="basicComponents"
  ...
/>
```

## 步骤 3: 修改 Canvas.vue - 动态渲染

1. 接收 components prop
2. 创建 componentsMap 方便查找
3. 移除 v-if/v-else-if 硬编码
4. 使用 render 函数动态渲染每个组件

## 步骤 4: 测试验证

- 拖拽组件到画布
- 点击选中组件
- 删除组件
- 各组件渲染是否正常
