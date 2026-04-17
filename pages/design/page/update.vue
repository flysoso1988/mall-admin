<template>
  <view class="page-editor">
    
    <div class="editor-header">
      <el-page-header @back="goBack" content="详情页面"> </el-page-header>
      <div class="header-right">
        <el-button size="mini" @click="previewPage">预览</el-button>
        <el-button size="mini" @click="savePage">保存</el-button>
        <el-button size="mini" type="danger" @click="deletePage">删除</el-button>
      </div>
    </div>
    <div class="editor-body">
      <div class="component-panel">
        <div class="component-list">
          <el-input v-model="componentSearch" size="mini" placeholder="搜索组件" prefix-icon="el-icon-search" />
          <el-collapse v-model="activeCollapse" class="mt10">
            <el-collapse-item title="基础组件" name="basic">
              <div
                v-for="comp in filteredComponents"
                :key="comp.type"
                class="component-item"
                draggable="true"
                @dragstart="onComponentDragStart($event, comp)"
                @click="onComponentClick(comp)"
              >
                <i :class="comp.icon"></i>
                <span>{{ comp.label }}</span>
              </div>
            </el-collapse-item>
            <el-collapse-item title="商品组件" name="product">
              <div class="empty-tip">暂无可用组件</div>
            </el-collapse-item>
            <el-collapse-item title="其他组件" name="other">
              <div class="empty-tip">暂无可用组件</div>
            </el-collapse-item>
          </el-collapse>
        </div>
      </div>
      <div class="canvas-area" @dragover.prevent="onCanvasDragOver" @drop="onCanvasDrop" @click="onCanvasClick">
        <div class="canvas-inner">
          <div
            v-for="(comp, index) in pageData.components"
            :key="comp.id"
            class="canvas-component"
            :class="{
              selected: selectedComponentId === comp.id,
              dragging: draggingIndex === index,
              'drag-over-top': dropTargetIndex === index && draggingIndex > index,
              'drag-over-bottom': dropTargetIndex === index && draggingIndex < index,
            }"
            draggable="true"
            @dragstart="onCanvasComponentDragStart($event, index)"
            @dragover.prevent="onCanvasComponentDragOver($event, index)"
            @drop.prevent="onCanvasComponentDrop($event, index)"
            @dragend="onCanvasComponentDragEnd"
            @click.stop="selectComponent(comp.id)"
          >
            <div
              v-if="comp.type === 'text'"
              class="render-text"
              :style="{ fontSize: comp.props.fontSize + 'px', color: comp.props.color, textAlign: comp.props.textAlign, fontWeight: comp.props.bold ? 'bold' : 'normal' }"
            >
              {{ comp.props.content }}
            </div>
            <div v-else-if="comp.type === 'image'" class="render-image">
              <img
                v-if="comp.props.src"
                :src="comp.props.src"
                :style="{ width: comp.props.width, height: comp.props.height, borderRadius: comp.props.borderRadius }"
                @error="onImageError($event)"
              />
              <div v-if="!comp.props.src" class="image-placeholder"><i class="el-icon-picture"></i><span>暂无图片</span></div>
            </div>
            <div v-else-if="comp.type === 'button'" class="render-button">
              <button
                :style="{
                  width: comp.props.width,
                  height: comp.props.height,
                  backgroundColor: comp.props.bgColor,
                  color: comp.props.textColor,
                  borderRadius: comp.props.borderRadius,
                  border: 'none',
                }"
              >
                {{ comp.props.text }}
              </button>
            </div>
            <div v-else-if="comp.type === 'swiper'" class="render-swiper">
              <div v-if="comp.props.images && comp.props.images.length > 0" class="swiper-box">
                <div v-for="(img, idx) in comp.props.images" :key="idx" class="swiper-item">
                  <img :src="img.src" />
                </div>
              </div>
              <div v-else class="swiper-placeholder"><i class="el-icon-picture-outline"></i><span>请添加轮播图片</span></div>
            </div>
            <div v-else-if="comp.type === 'goodsCard'" class="render-goods-card">
              <div class="goods-card">
                <img v-if="comp.props.image" :src="comp.props.image" class="goods-image" @error="onImageError($event)" />
                <div v-if="!comp.props.image" class="goods-image-placeholder"><i class="el-icon-goods"></i></div>
                <div class="goods-info">
                  <div class="goods-title">{{ comp.props.title }}</div>
                  <div class="goods-price">
                    <span class="price">￥{{ comp.props.price }}</span>
                    <span v-if="comp.props.originalPrice > 0" class="original-price">￥{{ comp.props.originalPrice }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="selectedComponentId === comp.id" class="component-actions">
              <i class="el-icon-delete" @click.stop="deleteComponent(comp.id)"></i>
            </div>
          </div>
          <div v-if="pageData.components.length === 0" class="canvas-empty">
            <i class="el-icon-plus"></i>
            <span>从左侧拖拽组件到此处</span>
          </div>
        </div>
      </div>
      <div class="props-panel">
        <div class="panel-title">属性编辑</div>
        <div v-if="selectedComponent" class="props-content">
          <div v-for="prop in currentPropsConfig" :key="prop.key" class="prop-item">
            <label>{{ prop.label }}</label>
            <el-input v-if="prop.type === 'text'" v-model="selectedComponent.props[prop.key]" size="mini" />
            <el-input-number v-else-if="prop.type === 'number'" v-model="selectedComponent.props[prop.key]" size="mini" controls-position="right" />
            <div v-else-if="prop.type === 'color'" class="color-input">
              <el-color-picker v-model="selectedComponent.props[prop.key]" size="mini" />
              <el-input v-model="selectedComponent.props[prop.key]" size="mini" style="flex: 1" />
            </div>
            <el-select v-else-if="prop.type === 'select'" v-model="selectedComponent.props[prop.key]" size="mini">
              <el-option v-for="opt in prop.options" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
            <el-switch v-else-if="prop.type === 'switch'" v-model="selectedComponent.props[prop.key]" />
            <el-input v-else-if="prop.type === 'textarea'" v-model="selectedComponent.props[prop.key]" type="textarea" size="mini" :rows="3" />
            <div v-else-if="prop.type === 'array'" class="color-input">
              <el-input :value="JSON.stringify(selectedComponent.props[prop.key])" @input="val => selectedComponent.props[prop.key] = JSON.parse(val)" size="mini" type="textarea" :rows="3" placeholder="JSON数组格式" />
            </div>
          </div>
        </div>
        <div v-else class="props-empty">
          <span>请选择组件</span>
        </div>
      </div>
    </div>
  </view>
</template>

<script>
  let vk = uni.vk;
  let that;

  export default {
    data() {
      return {
        pageData: {
          id: '',
          title: '未命名页面',
          components: [],
        },
        componentSearch: '',
        activeCollapse: ['basic'],
        basicComponents: [
          {
            type: 'text',
            label: '文本',
            icon: 'el-icon-document',
            defaultProps: { content: '请输入文本', fontSize: 14, color: '#333333', textAlign: 'left', bold: false },
            propsConfig: [
              { key: 'content', label: '文本内容', type: 'textarea' },
              { key: 'fontSize', label: '字体大小', type: 'number' },
              { key: 'color', label: '文字颜色', type: 'color' },
              { key: 'textAlign', label: '对齐方式', type: 'select', options: [{ label: '左对齐', value: 'left' }, { label: '居中', value: 'center' }, { label: '右对齐', value: 'right' }] },
              { key: 'bold', label: '加粗', type: 'switch' },
            ],
          },
          {
            type: 'image',
            label: '图片',
            icon: 'el-icon-picture',
            defaultProps: { src: '', width: '100%', height: '200px', borderRadius: '0' },
            propsConfig: [
              { key: 'src', label: '图片地址', type: 'text' },
              { key: 'width', label: '宽度', type: 'text' },
              { key: 'height', label: '高度', type: 'text' },
              { key: 'borderRadius', label: '圆角', type: 'text' },
            ],
          },
          {
            type: 'button',
            label: '按钮',
            icon: 'el-icon-circle-plus',
            defaultProps: { text: '按钮', bgColor: '#409EFF', textColor: '#ffffff', width: '120px', height: '40px', borderRadius: '4px' },
            propsConfig: [
              { key: 'text', label: '按钮文字', type: 'text' },
              { key: 'bgColor', label: '背景颜色', type: 'color' },
              { key: 'textColor', label: '文字颜色', type: 'color' },
              { key: 'width', label: '宽度', type: 'text' },
              { key: 'height', label: '高度', type: 'text' },
              { key: 'borderRadius', label: '圆角', type: 'text' },
            ],
          },
          {
            type: 'swiper',
            label: '轮播',
            icon: 'el-icon-picture-outline',
            defaultProps: { images: [], autoplay: true, interval: 3000, indicatorDots: true },
            propsConfig: [
              { key: 'images', label: '图片列表(JSON)', type: 'array' },
              { key: 'autoplay', label: '自动播放', type: 'switch' },
              { key: 'interval', label: '间隔时间(ms)', type: 'number' },
              { key: 'indicatorDots', label: '显示指示器', type: 'switch' },
            ],
          },
          {
            type: 'goodsCard',
            label: '商品卡片',
            icon: 'el-icon-goods',
            defaultProps: { image: '', title: '商品标题', price: 0, originalPrice: 0 },
            propsConfig: [
              { key: 'image', label: '商品图片', type: 'text' },
              { key: 'title', label: '商品标题', type: 'text' },
              { key: 'price', label: '现价', type: 'number' },
              { key: 'originalPrice', label: '原价', type: 'number' },
            ],
          },
        ],
        componentPropsConfig: {
          text: [
            { key: 'content', label: '文本内容', type: 'textarea' },
            { key: 'fontSize', label: '字体大小', type: 'number' },
            { key: 'color', label: '文字颜色', type: 'color' },
            {
              key: 'textAlign',
              label: '对齐方式',
              type: 'select',
              options: [
                { label: '左对齐', value: 'left' },
                { label: '居中', value: 'center' },
                { label: '右对齐', value: 'right' },
              ],
            },
            { key: 'bold', label: '加粗', type: 'switch' },
          ],
          image: [
            { key: 'src', label: '图片地址', type: 'text' },
            { key: 'width', label: '宽度', type: 'text' },
            { key: 'height', label: '高度', type: 'text' },
            { key: 'borderRadius', label: '圆角', type: 'text' },
          ],
          button: [
            { key: 'text', label: '按钮文字', type: 'text' },
            { key: 'bgColor', label: '背景颜色', type: 'color' },
            { key: 'textColor', label: '文字颜色', type: 'color' },
            { key: 'width', label: '宽度', type: 'text' },
            { key: 'height', label: '高度', type: 'text' },
            { key: 'borderRadius', label: '圆角', type: 'text' },
          ],
          swiper: [
            { key: 'images', label: '图片列表(JSON)', type: 'array' },
            { key: 'autoplay', label: '自动播放', type: 'switch' },
            { key: 'interval', label: '间隔时间(ms)', type: 'number' },
            { key: 'indicatorDots', label: '显示指示器', type: 'switch' },
          ],
          goodsCard: [
            { key: 'image', label: '商品图片', type: 'text' },
            { key: 'title', label: '商品标题', type: 'text' },
            { key: 'price', label: '现价', type: 'number' },
            { key: 'originalPrice', label: '原价', type: 'number' },
          ],
        },
        selectedComponentId: null,
        draggingComponent: null,
        draggingIndex: -1,
        dropTargetIndex: -1,
      };
    },
    computed: {
      selectedComponent() {
        if (!this.selectedComponentId) return null;
        return this.pageData.components.find((c) => c.id === this.selectedComponentId);
      },
      currentPropsConfig() {
        if (!this.selectedComponent) return [];
        const compDef = this.basicComponents.find(c => c.type === this.selectedComponent.type);
        if (compDef && compDef.propsConfig) return compDef.propsConfig;
        return this.componentPropsConfig[this.selectedComponent.type] || [];
      },
      filteredComponents() {
        if (!this.componentSearch) return this.basicComponents;
        const search = this.componentSearch.toLowerCase();
        return this.basicComponents.filter(c =>
          c.label.toLowerCase().includes(search) || c.type.toLowerCase().includes(search)
        );
      },
    },
    onLoad(options = {}) {
      that = this;
      vk = that.vk;
      that.options = options;
      that.init(options);
    },
    methods: {
      init(options) {
        if (options.id) {
          that.loadPage(options.id);
        } else {
          that.pageData = {
            id: 'page_' + Date.now(),
            title: '未命名页面',
            components: [],
          };
        }
      },
      async loadPage(id) {
        const res = await vk.callFunction({
          url: 'admin/design/page/sys/get',
          data: { id },
        });
        if (res.code === 0) {
          that.pageData = res.data;
        }
      },
      async savePage() {
        const res = await vk.callFunction({
          url: 'admin/design/page/sys/update',
          data: that.pageData,
        });
        if (res.code === 0) {
          vk.alert('保存成功');
        } else {
          vk.alert('保存失败');
        }
      },
      async previewPage() {
        uni.navigateTo({
          url: '/pages/design/page/preview?data=' + encodeURIComponent(JSON.stringify(that.pageData))
        });
      },
      async deletePage() {
        if (!that.pageData.id || that.pageData.id.startsWith('page_')) {
          vk.alert('此页面尚未保存，无需删除');
          return;
        }
        that.$confirm('确定要删除此页面吗？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(async () => {
          const res = await vk.callFunction({
            url: 'admin/design/page/sys/delete',
            data: { id: that.pageData.id }
          });
          if (res.code === 0) {
            vk.alert('删除成功');
            that.goBack();
          } else {
            vk.alert('删除失败');
          }
        }).catch(() => {});
      },
      goBack() {
        vk.navigateTo('/pages/design/page/index');
      },
      onComponentDragStart(event, comp) {
        that.draggingComponent = comp;
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = 'copy';
        }
      },
      onComponentClick(comp) {
        that.addComponent(comp);
      },
      onCanvasDragOver(event) {
        event.preventDefault();
      },
      onCanvasDrop(event) {
        if (that.draggingComponent) {
          that.addComponent(that.draggingComponent);
          that.draggingComponent = null;
        }
      },
      onCanvasClick() {
        that.selectedComponentId = null;
      },
      selectComponent(id) {
        that.selectedComponentId = id;
      },
      onCanvasComponentDragStart(event, index) {
        that.draggingIndex = index;
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = 'move';
        }
      },
      onCanvasComponentDragOver(event, index) {
        event.preventDefault();
        that.dropTargetIndex = index;
      },
      onCanvasComponentDrop(event, index) {
        if (that.draggingIndex !== -1 && that.draggingIndex !== index) {
          that.moveComponent(that.draggingIndex, index);
        }
        that.draggingIndex = -1;
        that.dropTargetIndex = -1;
      },
      onCanvasComponentDragEnd() {
        that.draggingIndex = -1;
        that.dropTargetIndex = -1;
      },
      addComponent(compConfig, index = -1) {
        const newComponent = {
          id: 'comp_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
          type: compConfig.type,
          props: { ...compConfig.defaultProps },
        };
        if (index === -1 || index >= that.pageData.components.length) {
          that.pageData.components.push(newComponent);
        } else {
          that.pageData.components.splice(index, 0, newComponent);
        }
        that.selectedComponentId = newComponent.id;
      },
      moveComponent(fromIndex, toIndex) {
        const components = that.pageData.components;
        const [removed] = components.splice(fromIndex, 1);
        components.splice(toIndex, 0, removed);
      },
      deleteComponent(id) {
        that
          .$confirm('确定要删除此组件吗？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          })
          .then(() => {
            const index = that.pageData.components.findIndex((c) => c.id === id);
            if (index !== -1) {
              that.pageData.components.splice(index, 1);
              if (that.selectedComponentId === id) {
                that.selectedComponentId = null;
              }
            }
          })
          .catch(() => {});
      },
      onImageError(event) {
        event.target.style.display = 'none';
        const placeholder = event.target.parentElement.querySelector('.image-placeholder, .goods-image-placeholder');
        if (placeholder) placeholder.style.display = 'flex';
      },
    },
  };
</script>

<style lang="scss" scoped>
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
  .header-left,
  .header-right {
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
  .component-panel {
    width: 280px;
    background: #fff;
    border-right: 1px solid #e8e8e8;
    display: flex;
    flex-direction: column;
    padding: 10px;
    box-sizing: border-box;
  }
  .panel-title {
    padding: 12px;
    font-weight: 600;
    border-bottom: 1px solid #e8e8e8;
  }
  .component-list {
    flex: 1;
    overflow-y: auto;
  }
  .mt10 {
    margin-top: 10px;
  }
  .component-list .el-collapse {
    border: none;
  }
  .component-list .el-collapse-item__header {
    padding: 0 12px;
    font-size: 13px;
  }
  .component-list .el-collapse-item__content {
    padding: 8px 12px;
  }
  .component-list .el-collapse-item__wrap {
    border: none;
  }
  .empty-tip {
    color: #999;
    font-size: 12px;
    text-align: center;
    padding: 10px 0;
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
  .component-item:active {
    cursor: grabbing;
  }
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

  .canvas-component:hover,
  .canvas-component.selected {
    outline: 1px solid #409eff;
    box-shadow: 0 0 8px rgba(64, 158, 255, 0.3);
  }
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
    background: #409eff;
    border-radius: 2px;
    z-index: 10;
  }
  .canvas-component.drag-over-bottom::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    right: 0;
    height: 4px;
    background: #409eff;
    border-radius: 2px;
    z-index: 10;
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
    background: rgba(0, 0, 0, 0.6);
    color: #fff;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
  }
  .component-actions i:hover {
    background: #f56c6c;
  }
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
  .image-placeholder,
  .swiper-placeholder,
  .goods-image-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
    color: #999;
    min-height: 120px;
  }
  .image-placeholder i,
  .swiper-placeholder i,
  .goods-image-placeholder i {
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
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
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
  .component-list::-webkit-scrollbar,
  .props-content::-webkit-scrollbar {
    width: 6px;
  }
  .component-list::-webkit-scrollbar-thumb,
  .props-content::-webkit-scrollbar-thumb {
    background: #ddd;
    border-radius: 3px;
  }
  @media (max-width: 768px) {
    .component-panel {
      width: 200px;
    }
    .props-panel {
      width: 240px;
    }
  }
</style>
