<template>
  <view class="page-body">
    <div class="editor-header">
      <el-page-header @back="goBack" :content="pageTitle"> </el-page-header>
    </div>
    <div class="form-container">
      <vk-data-form
        ref="form1Ref"
        v-model="formData"
        :rules="rules"
        :action="action"
        :form-type="formType"
        :columns="columns"
        label-width="120px"
        @success="onFormSuccess"
      ></vk-data-form>
    </div>
  </view>
</template>

<script>
  let that;
  let vk = uni.vk;

  const categoryData = [
    { value: 'basic', label: '基础组件' },
    { value: 'product', label: '商品组件' },
    { value: 'other', label: '其他组件' },
  ];

  export default {
    data() {
      return {
        action: '',
        formType: '',
        pageTitle: '添加组件',
        formData: {
          sort: 100,
          status: 1,
          isDynamic: false,
          props: [],
          schema: { tag: 'div', class: ['canvas-render'], style: {}, children: [{ type: 'text', bind: 'content' }] },
        },
        columns: [
          { key: 'key', title: '组件标识', type: 'text' },
          { key: 'name', title: '组件名称', type: 'text' },
          {
            key: 'category',
            title: '组件分类',
            type: 'select',
            data: categoryData,
          },
          { key: 'icon', title: '组件图标', type: 'file-select', fileType: 'image', imageFit: 'cover' },
          { key: 'isDynamic', title: '动态组件', type: 'switch', activeValue: true, inactiveValue: false, tips: '动态组件需要从API获取数据' },
          {
            key: 'props',
            title: '属性配置',
            type: 'array<object>',
            rightBtns: ['delete'],
            showSort: true,
            columns: [
              { key: 'key', title: '属性标识', type: 'text' },
              { key: 'name', title: '显示名称', type: 'text' },
              {
                key: 'type',
                title: '控件类型',
                type: 'select',
                data: [
                  { value: 'text', label: '文本框' },
                  { value: 'textarea', label: '多行文本' },
                  { value: 'number', label: '数字' },
                  { value: 'radio', label: '单选' },
                  { value: 'checkbox', label: '复选' },
                  { value: 'select', label: '下拉选择' },
                  { value: 'switch', label: '开关' },
                  { value: 'slider', label: '滑块' },
                  { value: 'color', label: '颜色选择' },
                  { value: 'image', label: '图片上传' },
                  { value: 'file', label: '文件上传' },
                  { value: 'array', label: '数组' },
                ],
              },
              { key: 'value', title: '默认值', type: 'text' },
              {
                key: 'options',
                title: '选项配置',
                type: 'array<object>',
                dialog: true,
                rightBtns: ['delete'],
                showSort: true,
                columns: [
                  { key: 'label', title: '显示文本', type: 'text' },
                  { key: 'value', title: '选项值', type: 'text' },
                ],
              },
              { key: 'rule', title: '显示规则', type: 'text', tips: '条件表达式，如: type === "advanced"' },
            ],
            tips: '添加组件需要配置的属性项',
          },
          {
            key: 'schema',
            title: 'Schema',
            type: 'json',
            tips: 'Schema定义组件如何渲染，支持动态表达式${}',
          },
          { key: 'sort', title: '排序', type: 'number', placeholder: '数字越小越靠前' },
          { key: 'status', title: '状态', type: 'switch', activeValue: 1, inactiveValue: 0 },
        ],
        rules: {
          key: [
            { required: true, message: '组件标识不能为空', trigger: 'blur' },
            { validator: vk.pubfn.validator('english'), message: '组件标识只能输入英文', trigger: 'blur' },
          ],
          name: [{ required: true, message: '组件名称不能为空', trigger: 'blur' }],
          category: [{ required: true, message: '组件分类不能为空', trigger: 'change' }],
          schema: [{ required: true, message: '渲染Schema不能为空', trigger: 'blur' }],
        },
      };
    },
    onLoad(options = {}) {
      that = this;
      vk = that.vk;
      that.options = options;
      that.init(options);
    },
    methods: {
      init(options) {
        const { id } = options;
        if (id) {
          that.formType = 'update';
          that.action = 'admin/design/component/sys/update';
          that.pageTitle = '编辑组件';
         
          vk.callFunction({
            url: 'admin/design/component/sys/getInfo',
            title: '请求中...',
            data: { _id: id },
            success: (res) => {
              that.formData = res.data;
            },
          });
        } else {
          that.formType = 'add';
          that.action = 'admin/design/component/sys/add';
          that.pageTitle = '添加组件';
        }
      },
      onFormSuccess() {
        that.goBack();
      },
      goBack() {
        vk.navigateTo('/pages/design/component/index');
      },
      pageTo(path) {
        vk.navigateTo(path);
      },
    },
    computed: {},
  };
</script>

<style lang="scss" scoped>
  .page-body {
    padding: 20px;
  }
  .editor-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 16px;
    background: #fff;
    border-bottom: 1px solid #e8e8e8;
    margin-bottom: 20px;
  }
</style>
