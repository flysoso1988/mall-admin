# 页面可视化编辑器实现计划

**Goal:** 在 `pages/design/page/update.vue` 中实现一个仿 Puck Editor 风格的页面可视化编辑功能

**Architecture:** 采用经典的三栏布局编辑器，使用 HTML5 Drag & Drop API 实现拖拽功能，通过 Vue 响应式数据驱动实现组件的增删改查操作。

**Tech Stack:** Vue2 + ElementUI + uniapp/vue3（基于现有项目技术栈）

---

## 文件清单

- **修改:** `pages/design/page/update.vue` - 页面可视化编辑器主文件

---

## Task 1: 创建页面基础结构和工具栏

**Files:**
- Modify: `pages/design/page/update.vue`

- [ ] **Step 1: 编写页面基础结构和工具栏模板**

```vue
<template>
  <view class="page-editor">
    <!-- 顶部工具栏 -->
    <div class="editor-header">
      <div class="header-left">
        <el-button size="mini" icon="el-icon-arrow-left" @click="goBack">返回</el-button>
        <el-input v-model="pageData.title" size="mini" class="page-title-input" placeholder="请输入页面标题" />
      </div>
      <div class="header-right">
        <el-button size="mini" @click="savePage">保存</el-button>
        <el-button size="mini" type="primary" @click="publishPage">发布</el-button>
      </div>
    </div>
    <!-- 主体内容区 -->
    <div class="editor-body">
      <!-- 左侧面板 -->
      <!-- 中间画布 -->
      <!-- 右侧属性面板 -->
    </div>
  </view>
</template>
```

- [ ] **Step 2: 编写 CSS 样式（参考项目现有风格）**

```scss
.page-editor {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}
.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
}
.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.page-title-input {
  width: 200px;
}
.editor-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}
```

- [ ] **Step 3: 编写基础数据结构**

```javascript
data() {
  return {
    pageData: {
      id: '',
      title: '未命名页面',
      components: []
    }
  }
}
```

- [ ] **Step 4: 编写返回、保存、发布方法**

```javascript
methods: {
  goBack() {
    vk.navigateTo('/pages/design/page/index');
  },
  savePage() {
    console.log('保存页面:', this.pageData);
  },
  publishPage() {
    console.log('发布页面:', this.pageData);
  }
}
```

---

## Task 2: 实现左侧组件面板

**Files:**
- Modify: `pages/design/page/update.vue`

- [ ] **Step 1: 定义内置组件配置**

```javascript
componentList: [
  { type: 'text', label: '文本', icon: 'el-icon-document', defaultProps: { content: '请输入文本', fontSize: 14, color: '#333333', textAlign: 'left', bold: false } },
  { type: 'image', label: '图片', icon: 'el-icon-picture', defaultProps: { src: '', width: '100%', height: '200px', borderRadius: '0' } },
  { type: 'button', label: '按钮', icon: 'el-icon-circle-plus', defaultProps: { text: '按钮', bgColor: '#409EFF', textColor: '#ffffff', width: '120px', height: '40px', borderRadius: '4px' } },
  { type: 'swiper', label: '轮播', icon: 'el-icon-picture-outline', defaultProps: { images: [], autoplay: true, interval: 3000, indicatorDots: true } },
  { type: 'goodsCard', label: '商品卡片', icon: 'el-icon-goods', defaultProps: { image: '', title: '商品标题', price: 0, originalPrice: 0 } }
]
```

- [ ] **Step 2: 编写组件面板模板**

```vue
<!-- 左侧组件面板 -->
<div class="component-panel" @dragover.prevent @drop="onComponentPanelDrop">
  <div class="panel-title">组件库</div>
  <div class="component-list">
    <div
      v-for="comp in componentList"
      :key="comp.type"
      class="component-item"
      draggable="true"
      @dragstart="onComponentDragStart($event, comp)"
    >
      <i :class="comp.icon"></i>
      <span>{{ comp.label }}</span>
    </div>
  </div>
</div>
```

- [ ] **Step 3: 编写面板样式**

```scss
.component-panel {
  width: 200px;
  background: #fff;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
}
.panel-title {
  padding: 12px;
  font-weight: 600;
  border-bottom: 1px solid #e8e8e8;
}
.component-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}
.component-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  margin-bottom: 8px;
  background: #f5f5f5;
  border-radius: 4px;
  cursor: grab;
  transition: all 0.2s;
}
.component-item:hover {
  background: #e8e8e8;
}
```

- [ ] **Step 4: 编写拖拽开始方法**

```javascript
draggingComponent: null,
onComponentDragStart(event, comp) {
  this.draggingComponent = comp;
}
```

---

## Task 3: 实现中间可视化画布

**Files:**
- Modify: `pages/design/page/update.vue`

- [ ] **Step 1: 编写画布区域模板**

```vue
<!-- 中间可视化画布 -->
<div
  class="canvas-area"
  @dragover.prevent="onCanvasDragOver"
  @drop="onCanvasDrop"
  @click="onCanvasClick"
>
  <div class="canvas-inner">
    <div
      v-for="(comp, index) in pageData.components"
      :key="comp.id"
      class="canvas-component"
      :class="{ selected: selectedComponentId === comp.id, dragging: draggingIndex === index }"
      draggable="true"
      @dragstart="onCanvasComponentDragStart($event, index)"
      @dragover.prevent="onCanvasComponentDragOver($event, index)"
      @drop.prevent="onCanvasComponentDrop($event, index)"
      @dragend="onCanvasComponentDragEnd"
      @click.stop="selectComponent(comp.id)"
    >
      <!-- 组件渲染 -->
      <component :is="getComponentType(comp.type)" :props="comp.props" />
      <!-- 删除按钮 -->
      <div v-if="selectedComponentId === comp.id" class="component-actions">
        <i class="el-icon-delete" @click.stop="deleteComponent(comp.id)"></i>
      </div>
    </div>
    <!-- 空状态提示 -->
    <div v-if="pageData.components.length === 0" class="canvas-empty">
      <i class="el-icon-plus"></i>
      <span>从左侧拖拽组件到此处</span>
    </div>
  </div>
</div>
```

- [ ] **Step 2: 编写画布样式**

```scss
.canvas-area {
  flex: 1;
  background: #f0f0f0;
  overflow-y: auto;
  padding: 20px;
}
.canvas-inner {
  max-width: 375px;
  margin: 0 auto;
  background: #fff;
  min-height: 100%;
  position: relative;
}
.canvas-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #999;
}
.canvas-empty i {
  font-size: 48px;
  margin-bottom: 12px;
}
.canvas-component {
  position: relative;
  cursor: move;
  transition: all 0.2s;
}
.canvas-component:hover {
  outline: 1px dashed #409EFF;
}
.canvas-component.selected {
  outline: 2px solid #409EFF;
}
.component-actions {
  position: absolute;
  top: 4px;
  right: 4px;
  display: flex;
  gap: 4px;
}
.component-actions i {
  padding: 4px 8px;
  background: rgba(0,0,0,0.6);
  color: #fff;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}
```

- [ ] **Step 3: 编写画布拖拽处理方法**

```javascript
draggingIndex: -1,
dropTargetIndex: -1,
onCanvasDragOver(event, index) {
  event.preventDefault();
},
onCanvasDrop(event, index) {
  if (this.draggingComponent) {
    this.addComponent(this.draggingComponent, index);
    this.draggingComponent = null;
  }
},
onCanvasComponentDragStart(event, index) {
  this.draggingIndex = index;
},
onCanvasComponentDragOver(event, index) {
  event.preventDefault();
  this.dropTargetIndex = index;
},
onCanvasComponentDrop(event, index) {
  if (this.draggingIndex !== -1 && this.draggingIndex !== index) {
    this.moveComponent(this.draggingIndex, index);
  }
  this.draggingIndex = -1;
  this.dropTargetIndex = -1;
},
onCanvasComponentDragEnd() {
  this.draggingIndex = -1;
  this.dropTargetIndex = -1;
},
onCanvasClick() {
  this.selectedComponentId = null;
},
selectComponent(id) {
  this.selectedComponentId = id;
},
```

- [ ] **Step 4: 编写组件添加、移动、删除方法**

```javascript
addComponent(compConfig, index = -1) {
  const newComponent = {
    id: 'comp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
    type: compConfig.type,
    props: { ...compConfig.defaultProps }
  };
  if (index === -1 || index >= this.pageData.components.length) {
    this.pageData.components.push(newComponent);
  } else {
    this.pageData.components.splice(index, 0, newComponent);
  }
  this.selectedComponentId = newComponent.id;
},
moveComponent(fromIndex, toIndex) {
  const components = this.pageData.components;
  const [removed] = components.splice(fromIndex, 1);
  components.splice(toIndex, 0, removed);
},
deleteComponent(id) {
  this.$confirm('确定要删除此组件吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = this.pageData.components.findIndex(c => c.id === id);
    if (index !== -1) {
      this.pageData.components.splice(index, 1);
      if (this.selectedComponentId === id) {
        this.selectedComponentId = null;
      }
    }
  }).catch(() => {});
}
```

---

## Task 4: 实现右侧属性编辑面板

**Files:**
- Modify: `pages/design/page/update.vue`

- [ ] **Step 1: 定义组件属性配置表**

```javascript
componentPropsConfig: {
  text: [
    { key: 'content', label: '文本内容', type: 'textarea' },
    { key: 'fontSize', label: '字体大小', type: 'number' },
    { key: 'color', label: '文字颜色', type: 'color' },
    { key: 'textAlign', label: '对齐方式', type: 'select', options: [{ label: '左对齐', value: 'left' }, { label: '居中', value: 'center' }, { label: '右对齐', value: 'right' }] },
    { key: 'bold', label: '加粗', type: 'switch' }
  ],
  image: [
    { key: 'src', label: '图片地址', type: 'text' },
    { key: 'width', label: '宽度', type: 'text' },
    { key: 'height', label: '高度', type: 'text' },
    { key: 'borderRadius', label: '圆角', type: 'text' }
  ],
  button: [
    { key: 'text', label: '按钮文字', type: 'text' },
    { key: 'bgColor', label: '背景颜色', type: 'color' },
    { key: 'textColor', label: '文字颜色', type: 'color' },
    { key: 'width', label: '宽度', type: 'text' },
    { key: 'height', label: '高度', type: 'text' },
    { key: 'borderRadius', label: '圆角', type: 'text' }
  ],
  swiper: [
    { key: 'images', label: '图片列表', type: 'array', itemType: 'object', itemProps: [{ key: 'src', label: '图片地址', type: 'text' }] },
    { key: 'autoplay', label: '自动播放', type: 'switch' },
    { key: 'interval', label: '间隔时间(ms)', type: 'number' },
    { key: 'indicatorDots', label: '显示指示器', type: 'switch' }
  ],
  goodsCard: [
    { key: 'image', label: '商品图片', type: 'text' },
    { key: 'title', label: '商品标题', type: 'text' },
    { key: 'price', label: '现价', type: 'number' },
    { key: 'originalPrice', label: '原价', type: 'number' }
  ]
}
```

- [ ] **Step 2: 编写属性面板模板**

```vue
<!-- 右侧属性面板 -->
<div class="props-panel">
  <div class="panel-title">属性编辑</div>
  <div v-if="selectedComponent" class="props-content">
    <div v-for="prop in currentPropsConfig" :key="prop.key" class="prop-item">
      <label>{{ prop.label }}</label>
      <!-- 文本输入 -->
      <el-input v-if="prop.type === 'text'" v-model="selectedComponent.props[prop.key]" size="mini" />
      <!-- 数字输入 -->
      <el-input-number v-else-if="prop.type === 'number'" v-model="selectedComponent.props[prop.key]" size="mini" controls-position="right" />
      <!-- 颜色选择 -->
      <div v-else-if="prop.type === 'color'" class="color-input">
        <el-color-picker v-model="selectedComponent.props[prop.key]" size="mini" />
        <el-input v-model="selectedComponent.props[prop.key]" size="mini" style="flex:1" />
      </div>
      <!-- 选择框 -->
      <el-select v-else-if="prop.type === 'select'" v-model="selectedComponent.props[prop.key]" size="mini">
        <el-option v-for="opt in prop.options" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>
      <!-- 开关 -->
      <el-switch v-else-if="prop.type === 'switch'" v-model="selectedComponent.props[prop.key]" />
      <!-- 文本域 -->
      <el-input v-else-if="prop.type === 'textarea'" v-model="selectedComponent.props[prop.key]" type="textarea" size="mini" :rows="3" />
    </div>
  </div>
  <div v-else class="props-empty">
    <span>请选择组件</span>
  </div>
</div>
```

- [ ] **Step 3: 编写属性面板样式**

```scss
.props-panel {
  width: 280px;
  background: #fff;
  border-left: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
}
.props-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}
.prop-item {
  margin-bottom: 16px;
}
.prop-item label {
  display: block;
  margin-bottom: 6px;
  font-size: 12px;
  color: #666;
}
.color-input {
  display: flex;
  gap: 8px;
  align-items: center;
}
.props-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
}
```

- [ ] **Step 4: 编写计算属性获取当前组件配置**

```javascript
computed: {
  selectedComponent() {
    if (!this.selectedComponentId) return null;
    return this.pageData.components.find(c => c.id === this.selectedComponentId);
  },
  currentPropsConfig() {
    if (!this.selectedComponent) return [];
    return this.componentPropsConfig[this.selectedComponent.type] || [];
  }
}
```

---

## Task 5: 实现组件渲染（文本、图片、按钮、轮播、商品卡片）

**Files:**
- Modify: `pages/design/page/update.vue`

- [ ] **Step 1: 编写文本组件渲染器**

```vue
<!-- 组件渲染器 -->
<div class="component-renderer">
  <!-- 文本组件 -->
  <div v-if="type === 'text'" class="render-text" :style="{
    fontSize: props.fontSize + 'px',
    color: props.color,
    textAlign: props.textAlign,
    fontWeight: props.bold ? 'bold' : 'normal'
  }">{{ props.content }}</div>

  <!-- 图片组件 -->
  <div v-else-if="type === 'image'" class="render-image">
    <img :src="props.src" :style="{
      width: props.width,
      height: props.height,
      borderRadius: props.borderRadius
    }" @error="onImageError" />
    <div v-if="!props.src" class="image-placeholder">
      <i class="el-icon-picture"></i>
      <span>暂无图片</span>
    </div>
  </div>

  <!-- 按钮组件 -->
  <div v-else-if="type === 'button'" class="render-button">
    <button :style="{
      width: props.width,
      height: props.height,
      backgroundColor: props.bgColor,
      color: props.textColor,
      borderRadius: props.borderRadius,
      border: 'none'
    }">{{ props.text }}</button>
  </div>

  <!-- 轮播组件 -->
  <div v-else-if="type === 'swiper'" class="render-swiper">
    <div v-if="props.images && props.images.length > 0" class="swiper-box">
      <div v-for="(img, idx) in props.images" :key="idx" class="swiper-item">
        <img :src="img.src" />
      </div>
    </div>
    <div v-else class="swiper-placeholder">
      <i class="el-icon-picture-outline"></i>
      <span>请添加轮播图片</span>
    </div>
  </div>

  <!-- 商品卡片组件 -->
  <div v-else-if="type === 'goodsCard'" class="render-goods-card">
    <div class="goods-card">
      <img :src="props.image" class="goods-image" @error="onImageError" />
      <div v-if="!props.image" class="goods-image-placeholder">
        <i class="el-icon-goods"></i>
      </div>
      <div class="goods-info">
        <div class="goods-title">{{ props.title }}</div>
        <div class="goods-price">
          <span class="price">￥{{ props.price }}</span>
          <span v-if="props.originalPrice > 0" class="original-price">￥{{ props.originalPrice }}</span>
        </div>
      </div>
    </div>
  </div>
</div>
```

- [ ] **Step 2: 编写组件渲染样式**

```scss
.render-text {
  padding: 8px 12px;
  word-break: break-all;
}
.render-image {
  position: relative;
}
.render-image img {
  display: block;
  width: 100%;
  height: 200px;
  object-fit: cover;
}
.image-placeholder, .swiper-placeholder, .goods-image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  color: #999;
  min-height: 120px;
}
.image-placeholder i, .swiper-placeholder i, .goods-image-placeholder i {
  font-size: 32px;
  margin-bottom: 8px;
}
.render-button {
  padding: 12px;
  display: flex;
  justify-content: center;
}
.render-button button {
  cursor: pointer;
  font-size: 14px;
}
.render-swiper {
  width: 100%;
}
.swiper-box {
  display: flex;
  overflow-x: auto;
}
.swiper-item {
  flex-shrink: 0;
  width: 100%;
  height: 200px;
}
.swiper-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.render-goods-card {
  padding: 8px;
}
.goods-card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.goods-image {
  width: 100%;
  height: 160px;
  object-fit: cover;
}
.goods-image-placeholder {
  height: 160px;
}
.goods-info {
  padding: 12px;
}
.goods-title {
  font-size: 14px;
  margin-bottom: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.goods-price {
  display: flex;
  align-items: center;
  gap: 8px;
}
.price {
  color: #f00;
  font-size: 16px;
  font-weight: bold;
}
.original-price {
  color: #999;
  font-size: 12px;
  text-decoration: line-through;
}
```

- [ ] **Step 3: 编写图片加载失败处理和组件渲染方法**

```javascript
onImageError(event) {
  event.target.style.display = 'none';
  event.target.parentElement.querySelector('.image-placeholder, .goods-image-placeholder')?.style.removeProperty('display');
},
getComponentType(type) {
  return 'componentRenderer';
}
```

---

## Task 6: 实现拖拽调整顺序的视觉效果

**Files:**
- Modify: `pages/design/page/update.vue`

- [ ] **Step 1: 添加拖拽指示线样式**

```scss
.canvas-component.dragging {
  opacity: 0.5;
  transform: scale(0.98);
}
.canvas-component.drag-over-top::before {
  content: '';
  position: absolute;
  top: -2px;
  left: 0;
  right: 0;
  height: 4px;
  background: #409EFF;
  border-radius: 2px;
}
.canvas-component.drag-over-bottom::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 4px;
  background: #409EFF;
  border-radius: 2px;
}
```

- [ ] **Step 2: 修改画布组件模板添加动态class**

```vue
<div
  v-for="(comp, index) in pageData.components"
  :key="comp.id"
  class="canvas-component"
  :class="{
    selected: selectedComponentId === comp.id,
    dragging: draggingIndex === index,
    'drag-over-top': dropTargetIndex === index && draggingIndex > index,
    'drag-over-bottom': dropTargetIndex === index && draggingIndex < index
  }"
  draggable="true"
  @dragstart="onCanvasComponentDragStart($event, index)"
  @dragover.prevent="onCanvasComponentDragOver($event, index)"
  @drop.prevent="onCanvasComponentDrop($event, index)"
  @dragend="onCanvasComponentDragEnd"
  @click.stop="selectComponent(comp.id)"
>
```

---

## Task 7: 实现页面数据加载和保存功能

**Files:**
- Modify: `pages/design/page/update.vue`

- [ ] **Step 1: 修改 onLoad 方法加载页面数据**

```javascript
onLoad(options = {}) {
  vk = this.vk;
  this.options = options;
  if (options.id) {
    this.loadPage(options.id);
  }
},
```

- [ ] **Step 2: 编写加载、保存、发布方法**

```javascript
async loadPage(id) {
  const res = await vk.callFunction({
    url: 'admin/design/page/sys/get',
    data: { id }
  });
  if (res.code === 0) {
    this.pageData = res.data;
  }
},
async savePage() {
  const res = await vk.callFunction({
    url: 'admin/design/page/sys/update',
    data: this.pageData
  });
  if (res.code === 0) {
    vk.alert('保存成功');
  } else {
    vk.alert('保存失败');
  }
},
async publishPage() {
  const res = await vk.callFunction({
    url: 'admin/design/page/sys/publish',
    data: { id: this.pageData.id }
  });
  if (res.code === 0) {
    vk.alert('发布成功');
  } else {
    vk.alert('发布失败');
  }
},
```

- [ ] **Step 3: 初始化页面数据结构**

```javascript
init(options) {
  this.pageData = {
    id: options.id || 'page_' + Date.now(),
    title: '未命名页面',
    components: []
  };
}
```

---

## Task 8: 完善样式和交互细节

**Files:**
- Modify: `pages/design/page/update.vue`

- [ ] **Step 1: 添加拖拽提示动画**

```scss
.component-item:active {
  cursor: grabbing;
}
```

- [ ] **Step 2: 优化选中状态的视觉反馈**

```scss
.canvas-component.selected {
  outline: 2px solid #409EFF;
  box-shadow: 0 0 8px rgba(64, 158, 255, 0.3);
}
.component-actions i:hover {
  background: #f56c6c;
}
```

- [ ] **Step 3: 添加面板滚动条样式**

```scss
.component-list::-webkit-scrollbar,
.props-content::-webkit-scrollbar {
  width: 6px;
}
.component-list::-webkit-scrollbar-thumb,
.props-content::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 3px;
}
```

- [ ] **Step 4: 添加响应式样式**

```scss
@media (max-width: 768px) {
  .component-panel {
    width: 160px;
  }
  .props-panel {
    width: 240px;
  }
}
```

---

## Task 9: 测试和验证

**Files:**
- Modify: `pages/design/page/update.vue`

- [ ] **Step 1: 检查代码语法和结构完整性**

- [ ] **Step 2: 验证组件拖拽添加功能**

- [ ] **Step 3: 验证组件选择和属性编辑功能**

- [ ] **Step 4: 验证组件顺序调整功能**

- [ ] **Step 5: 验证组件删除功能**

- [ ] **Step 6: 验证保存和发布功能**

---

## 实施检查清单

- [ ] Task 1: 页面基础结构和工具栏
- [ ] Task 2: 左侧组件面板
- [ ] Task 3: 中间可视化画布
- [ ] Task 4: 右侧属性编辑面板
- [ ] Task 5: 组件渲染（5种内置组件）
- [ ] Task 6: 拖拽调整顺序视觉效果
- [ ] Task 7: 页面数据加载和保存
- [ ] Task 8: 样式和交互细节完善
- [ ] Task 9: 测试验证
