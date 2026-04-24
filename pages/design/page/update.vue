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
        :component-list="componentDefs"
        @drag-start="onComponentDragStart"
        @component-click="onComponentClick"
      />
      <Canvas
        :page-data="pageData"
        :component-defs="componentDefs"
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
        :component-list="componentDefs"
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
        componentDefs: [],
        selectedComponentId: null,
        selectedType: 'page',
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
      async init(options) {
        await that.loadComponentDefs();
        if (options.id) {
          vk.callFunction({
            url: 'admin/design/page/sys/getInfo',
            data: { id: options.id },
            success: (res) => {
              that.pageData = res.data;
            },
          });
        }
      },
      async loadComponentDefs() {
        try {
          const res = await vk.callFunction({
            url: 'admin/design/component/sys/getList',
            data: { pageSize: 100, status: 1 },
          });
          const list = res.rows || [];
          that.componentDefs = list.map((comp) => {
            const propsConfig = (comp.props || []).map((prop) => ({
              key: prop.key,
              label: prop.name,
              type: prop.type,
              options: prop.options || [],
              rule: prop.rule,
            }));
            const defaultProps = {};
            (comp.props || []).forEach((prop) => {
              defaultProps[prop.key] = that.parsePropValue(prop.value, prop.type);
            });
            return {
              type: comp.key,
              label: comp.name,
              icon: comp.icon,
              category: comp.category,
              isDynamic: comp.isDynamic,
              schema: typeof comp.schema === 'string' ? JSON.parse(comp.schema) : comp.schema,
              propsConfig,
              defaultProps,
            };
          });
        } catch (e) {
          console.error('加载组件列表失败:', e);
          that.componentDefs = [];
        }
      },
      parsePropValue(value, type) {
        if (value === undefined || value === null || value === '') return value;
        if (type === 'switch') {
          return value === true || value === 'true';
        }
        if (type === 'number' || type === 'slider') {
          const num = Number(value);
          return isNaN(num) ? value : num;
        }
        return value;
      },
      savePage() {
        const url = that.pageData._id ? 'admin/design/page/sys/update' : 'admin/design/page/sys/add';
        vk.callFunction({
          url,
          data: that.pageData,
          success: (res) => {
            that.pageData._id = res.id;
            vk.alert('保存成功');
          },
        });
      },
      previewPage() {
        if (!that.pageData._id) return vk.alert('请先保存页面');
      },
      deletePage() {
        if (!that.pageData._id) return vk.alert('请先保存页面');

        vk.confirm('确定要删除此页面吗？', (res) => {
          if (res.confirm) {
            vk.callFunction({
              url: 'admin/design/page/sys/delete',
              data: { _id: that.pageData._id },
              success: (res) => {
                vk.alert('删除成功');
                that.goBack();
              },
            });
          }
        });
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
            }
            if (that.selectedComponentId === id) {
              that.selectedComponentId = null;
              that.selectedType = 'page';
            }
          })
          .catch(() => {});
      },
    },
  };
</script>

<style lang="scss" scoped>
  .page-editor {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 70px);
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
