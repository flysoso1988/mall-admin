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
      <ComponentPanel
        @drag-start="onComponentDragStart"
        @component-click="onComponentClick"
      />
      <Canvas
        :components="pageData.components"
        :selected-id="selectedComponentId"
        :dragging-index="draggingIndex"
        :drop-target-index="dropTargetIndex"
        @component-drag-start="onCanvasComponentDragStart"
        @component-drag-over="onCanvasComponentDragOver"
        @component-drop="onCanvasComponentDrop"
        @component-drag-end="onCanvasComponentDragEnd"
        @select="selectComponent"
        @delete="deleteComponent"
        @canvas-click="onCanvasClick"
        @drop="onCanvasDrop"
        @drag-over="onCanvasDragOver"
      />
      <PropsPanel
        :page-data="pageData"
        :selected-component="selectedComponent"
        :selected-type="selectedType"
        :basic-components="basicComponents"
        :page-props-config="pagePropsConfig"
      />
    </div>
  </view>
</template>

<script>
import ComponentPanel from './components/ComponentPanel.vue';
import Canvas from './components/Canvas.vue';
import PropsPanel from './components/PropsPanel.vue';

let vk = uni.vk;
let that;

export default {
  components: {
    ComponentPanel,
    Canvas,
    PropsPanel,
  },
  data() {
    return {
      pageData: {
        title: '未命名页面',
        backgroundColor: '#f5f5f9',
        components: [],
      },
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
      selectedComponentId: null,
      selectedType: 'page',
      pageId: '',
      draggingComponent: null,
      draggingIndex: -1,
      dropTargetIndex: -1,
      pagePropsConfig: [
        { key: 'title', label: '页面标题', type: 'text' },
        { key: 'backgroundColor', label: '背景颜色', type: 'color' },
        { key: 'backgroundImage', label: '背景图片', type: 'text' },
        { key: 'forceLogin', label: '强制登录', type: 'switch' },
        { key: 'needPay', label: '付费查看', type: 'switch' },
        { key: 'splashAd', label: '开屏广告', type: 'switch' },
      ],
    };
  },
  computed: {
    selectedComponent() {
      if (!this.selectedComponentId) return null;
      return this.pageData.components.find((c) => c.id === this.selectedComponentId);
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
          title: '未命名页面',
          backgroundColor: '#f5f5f9',
          components: [],
        };
        that.pageId = '';
      }
    },
    async loadPage(id) {
      const res = await vk.callFunction({
        url: 'admin/design/page/sys/getInfo',
        data: { id },
      });
      if (res.code === 0) {
        that.pageData = res.data;
        that.pageId = res.data._id;
      }
    },
    async savePage() {
      const isNew = !that.pageId;
      const url = isNew ? 'admin/design/page/sys/add' : 'admin/design/page/sys/update';
      const res = await vk.callFunction({
        url,
        data: that.pageData,
      });
      if (res.code === 0) {
        if (isNew && res.data && res.data._id) {
          that.pageId = res.data._id;
        }
        vk.alert('保存成功');
      } else {
        vk.alert('保存失败');
      }
    },
    async previewPage() {
      if (!that.pageId) {
        vk.alert('请先保存页面后再预览');
        return;
      }
      const previewData = { ...that.pageData, _id: that.pageId };
      uni.navigateTo({
        url: '/pages/design/page/preview?data=' + encodeURIComponent(JSON.stringify(previewData))
      });
    },
    async deletePage() {
      if (!that.pageId) {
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
          data: { id: that.pageId }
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
    onComponentDragStart(comp) {
      that.draggingComponent = comp;
    },
    onComponentClick(comp) {
      that.addComponent(comp);
    },
    onCanvasDragOver() {},
    onCanvasDrop() {
      if (that.draggingComponent) {
        that.addComponent(that.draggingComponent);
        that.draggingComponent = null;
      }
    },
    onCanvasClick() {
      that.selectedComponentId = null;
      that.selectedType = 'page';
    },
    selectComponent(comp) {
      that.selectedComponentId = comp.id;
      that.selectedType = 'component';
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
      that.selectedType = 'component';
    },
    moveComponent(fromIndex, toIndex) {
      const components = that.pageData.components;
      const [removed] = components.splice(fromIndex, 1);
      components.splice(toIndex, 0, removed);
    },
    deleteComponent(id) {
      that.$confirm('确定要删除此组件吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(() => {
        const index = that.pageData.components.findIndex(c => c.id === id);
        if (index !== -1) {
          that.pageData.components.splice(index, 1);
        }
        if (that.selectedComponentId === id) {
          that.selectedComponentId = null;
          that.selectedType = 'page';
        }
      }).catch(() => {});
    },
  },
};
</script>


<style lang="scss" scoped>
.page-editor {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 60px);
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
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.editor-body {
  display: flex;
  flex: 1;
  overflow: hidden;
}
</style>
