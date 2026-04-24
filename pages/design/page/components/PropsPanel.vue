<template>
  <div class="props-panel">
    <div class="panel-title">{{ selectedType === 'page' ? '页面配置' : '属性编辑' }}</div>
    <div v-if="currentTarget" class="props-content">
      <vk-data-form
        v-if="selectedType === 'page'"
        v-model="pageData"
        :columns="pageColumns"
        :form-type="formType"
        label-width="70px"
        size="mini"
      ></vk-data-form>
      <vk-data-form
        v-else
        ref="propsFormRef"
        v-model="selectedComponent.props"
        :columns="currentFormColumns"
        :form-type="formType"
        label-width="70px"
        size="mini"
      ></vk-data-form>
    </div>
    <div v-else class="props-empty">
      <span>请选择组件</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PropsPanel',
  props: {
    pageData: {
      type: Object,
      default: () => ({}),
    },
    selectedComponent: {
      type: Object,
      default: null,
    },
    selectedType: {
      type: String,
      default: 'page',
    },
    componentList: {
      type: Array,
      default: () => [],
    },
    pagePropsConfig: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      formType: 'update',
    };
  },
  computed: {
    currentTarget() {
      if (this.selectedType === 'page') return this.pageData;
      return this.selectedComponent;
    },
    currentPropsConfig() {
      if (this.selectedType === 'page') return this.pagePropsConfig;
      if (!this.selectedComponent) return [];
      const compDef = this.componentList.find(c => c.type === this.selectedComponent.type);
      if (compDef && compDef.propsConfig) return compDef.propsConfig;
      return [];
    },
    pageColumns() {
      return this.buildFormColumns(this.pagePropsConfig);
    },
    currentFormColumns() {
      return this.buildFormColumns(this.currentPropsConfig);
    },
  },
  methods: {
    buildFormColumns(propsConfig) {
      console.log(this.selectedComponent);
      if (!propsConfig || !Array.isArray(propsConfig)) return [];

      return propsConfig.map(prop => {
        const column = {
          key: prop.key,
          title: prop.label,
          type: prop.type,
        };

        switch (prop.type) {
          case 'image':
            column.type = 'file-select';
            column.fileType = 'image';
            column.imageFit = 'cover';
            break;
          case 'file':
            column.type = 'file-select';
            break;
          case 'array':
            column.type = 'array';
            break;
          default:
            column.type = prop.type;
        }

        if (prop.tips) {
          column.tips = prop.tips;
        }

        if (prop.rule) {
          column.showRule = prop.rule;
        }

        if(prop.options) {
          column.data = prop.options;
        }
        return column;
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.props-panel {
  width: 280px;
  background: #fff;
  border-left: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
}
.panel-title {
  padding: 12px;
  font-weight: 600;
  border-bottom: 1px solid #e8e8e8;
}
.props-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}
.props-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 13px;
}
.props-content::-webkit-scrollbar {
  width: 6px;
}
.props-content::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 3px;
}
</style>
