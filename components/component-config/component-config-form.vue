<template>
  <div class="component-config-form">
    <div v-if="configFields && configFields.length > 0">
      <div v-for="field in configFields" :key="field.key" class="config-field">
        <!-- 标题字段 -->
        <div v-if="field.type === 'bar-title'" class="bar-title">
          <h3>{{ field.title }}</h3>
        </div>
        
        <!-- 文本输入 -->
        <div v-else-if="field.type === 'text'" class="field-item">
          <label>{{ field.title }}</label>
          <el-input
            v-model="formData[field.key]"
            :placeholder="field.placeholder || `请输入${field.title}`"
            :maxlength="field.maxlength"
            :show-word-limit="field.showWordLimit"
            :prefix-icon="field.prefixIcon"
            :prepend="field.prepend"
            :append="field.append"
          />
          <div v-if="field.tips" class="field-tips">{{ field.tips }}</div>
        </div>
        
        <!-- 多行文本 -->
        <div v-else-if="field.type === 'textarea'" class="field-item">
          <label>{{ field.title }}</label>
          <el-input
            v-model="formData[field.key]"
            type="textarea"
            :placeholder="field.placeholder || `请输入${field.title}`"
            :rows="field.rows || 4"
            :maxlength="field.maxlength"
            :show-word-limit="field.showWordLimit"
            :autosize="field.autosize"
          />
          <div v-if="field.tips" class="field-tips">{{ field.tips }}</div>
        </div>
        
        <!-- 数字输入 -->
        <div v-else-if="field.type === 'number'" class="field-item">
          <label>{{ field.title }}</label>
          <el-input-number
            v-model="formData[field.key]"
            :placeholder="field.placeholder || `请输入${field.title}`"
            :min="field.min"
            :max="field.max"
            :precision="field.precision || 0"
            :controls="field.controls"
            :step="field.step"
          />
          <div v-if="field.tips" class="field-tips">{{ field.tips }}</div>
        </div>
        
        <!-- 颜色选择 -->
        <div v-else-if="field.type === 'color'" class="field-item">
          <label>{{ field.title }}</label>
          <el-color-picker
            v-model="formData[field.key]"
            :predefine="field.predefine"
            show-alpha
          />
          <div v-if="field.tips" class="field-tips">{{ field.tips }}</div>
        </div>
        
        <!-- 单选按钮 -->
        <div v-else-if="field.type === 'radio'" class="field-item">
          <label>{{ field.title }}</label>
          <el-radio-group v-model="formData[field.key]">
            <el-radio
              v-for="option in field.data"
              :key="option.value"
              :label="option.value"
              :border="field.border"
            >
              {{ option.label }}
            </el-radio>
          </el-radio-group>
          <div v-if="field.tips" class="field-tips">{{ field.tips }}</div>
        </div>
        
        <!-- 多选按钮 -->
        <div v-else-if="field.type === 'checkbox'" class="field-item">
          <label>{{ field.title }}</label>
          <el-checkbox-group v-model="formData[field.key]">
            <el-checkbox
              v-for="option in field.data"
              :key="option.value"
              :label="option.value"
              :border="field.border"
            >
              {{ option.label }}
            </el-checkbox>
          </el-checkbox-group>
          <div v-if="field.tips" class="field-tips">{{ field.tips }}</div>
        </div>
        
        <!-- 下拉选择 -->
        <div v-else-if="field.type === 'select'" class="field-item">
          <label>{{ field.title }}</label>
          <el-select
            v-model="formData[field.key]"
            :placeholder="field.placeholder || `请选择${field.title}`"
            style="width: 100%"
          >
            <el-option
              v-for="option in field.data"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
          <div v-if="field.tips" class="field-tips">{{ field.tips }}</div>
        </div>
        
        <!-- 开关 -->
        <div v-else-if="field.type === 'switch'" class="field-item">
          <label>{{ field.title }}</label>
          <el-switch
            v-model="formData[field.key]"
            :active-value="field.activeValue !== undefined ? field.activeValue : true"
            :inactive-value="field.inactiveValue !== undefined ? field.inactiveValue : false"
          />
          <div v-if="field.tips" class="field-tips">{{ field.tips }}</div>
        </div>
        
        <!-- 滑块 -->
        <div v-else-if="field.type === 'slider'" class="field-item">
          <label>{{ field.title }}</label>
          <el-slider
            v-model="formData[field.key]"
            :min="field.min"
            :max="field.max"
            :step="field.step"
            :show-stops="field.showStops"
            :show-input="field.showInput"
          />
          <div v-if="field.tips" class="field-tips">{{ field.tips }}</div>
        </div>
        
        <!-- 未知类型 -->
        <div v-else class="field-item">
          <label>{{ field.title }} ({{ field.type }})</label>
          <el-input
            v-model="formData[field.key]"
            :placeholder="`不支持的类型: ${field.type}`"
            disabled
          />
        </div>
      </div>
    </div>
    
    <div v-else class="no-config">
      <p>暂无配置字段</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ComponentConfigForm',
  props: {
    componentData: {
      type: Object,
      default: () => ({})
    },
    configFields: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      formData: {}
    };
  },
  watch: {
    componentData: {
      handler(newVal) {
        this.initFormData(newVal);
      },
      deep: true,
      immediate: true
    },
    formData: {
      handler(newVal) {
        this.$emit('update:props', newVal);
      },
      deep: true
    }
  },
  methods: {
    initFormData(componentData) {
      // 初始化表单数据
      this.formData = { ...componentData.props || {} };
      
      // 如果配置字段有默认值，使用默认值
      if (this.configFields && this.configFields.length > 0) {
        this.configFields.forEach(field => {
          if (field.key && field.default !== undefined && 
              this.formData[field.key] === undefined) {
            this.formData[field.key] = field.default;
          }
        });
      }
    },
    
    // 获取当前配置数据
    getFormData() {
      return this.formData;
    },
    
    // 重置表单数据
    resetFormData() {
      this.initFormData(this.componentData);
    }
  }
};
</script>

<style lang="scss" scoped>
.component-config-form {
  .bar-title {
    margin: 20px 0 10px 0;
    padding-bottom: 10px;
    border-bottom: 1px solid #e8e8e8;
    
    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }
  }
  
  .field-item {
    margin-bottom: 20px;
    
    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: #333;
    }
    
    .field-tips {
      margin-top: 5px;
      font-size: 12px;
      color: #999;
    }
  }
  
  .no-config {
    text-align: center;
    padding: 40px 0;
    color: #999;
  }
}
</style>