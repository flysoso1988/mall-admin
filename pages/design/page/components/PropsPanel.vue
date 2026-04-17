<template>
  <div class="props-panel">
    <div class="panel-title">{{ selectedType === 'page' ? '页面配置' : '属性编辑' }}</div>
    <div v-if="currentTarget" class="props-content">
      <div v-for="prop in currentPropsConfig" :key="prop.key" class="prop-item">
        <label>{{ prop.label }}</label>
        <template v-if="selectedType === 'page'">
          <el-input v-if="prop.type === 'text'" v-model="pageData[prop.key]" size="mini" />
          <el-input-number v-else-if="prop.type === 'number'" v-model="pageData[prop.key]" size="mini" controls-position="right" />
          <div v-else-if="prop.type === 'color'" class="color-input">
            <el-color-picker v-model="pageData[prop.key]" size="mini" />
            <el-input v-model="pageData[prop.key]" size="mini" style="flex: 1" />
          </div>
          <el-select v-else-if="prop.type === 'select'" v-model="pageData[prop.key]" size="mini">
            <el-option v-for="opt in prop.options" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
          <el-switch v-else-if="prop.type === 'switch'" v-model="pageData[prop.key]" />
          <el-input v-else-if="prop.type === 'textarea'" v-model="pageData[prop.key]" type="textarea" size="mini" :rows="3" />
        </template>
        <template v-else>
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
        </template>
      </div>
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
    basicComponents: {
      type: Array,
      default: () => [],
    },
    pagePropsConfig: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    currentTarget() {
      if (this.selectedType === 'page') return this.pageData;
      return this.selectedComponent;
    },
    currentPropsConfig() {
      if (this.selectedType === 'page') return this.pagePropsConfig;
      if (!this.selectedComponent) return [];
      const compDef = this.basicComponents.find(c => c.type === this.selectedComponent.type);
      if (compDef && compDef.propsConfig) return compDef.propsConfig;
      return [];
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
.prop-item {
  margin-bottom: 16px;
  label {
    display: block;
    font-size: 13px;
    color: #666;
    margin-bottom: 6px;
  }
}
.color-input {
  display: flex;
  gap: 8px;
  align-items: center;
}
.props-content::-webkit-scrollbar {
  width: 6px;
}
.props-content::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 3px;
}
</style>
