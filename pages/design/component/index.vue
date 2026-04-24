<template>
  <view class="page-body">
    <!-- 页面内容开始 -->

    <!-- 表格搜索组件开始 -->
    <vk-data-table-query v-model="queryForm1.formData" :columns="queryForm1.columns" @search="search"></vk-data-table-query>
    <!-- 表格搜索组件结束 -->

    <!-- 自定义按钮区域开始 -->
    <view>
      <el-row>
        <el-button type="success" size="small" icon="el-icon-circle-plus-outline" @click="addBtn">添加组件</el-button>
        <!-- 批量操作 -->
        <el-dropdown v-if="table1.multipleSelection" :split-button="false" trigger="click" @command="batchBtn">
          <el-button type="danger" size="small" style="margin-left: 20rpx" :disabled="table1.multipleSelection.length === 0">
            批量操作<i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item :command="1">批量启用</el-dropdown-item>
            <el-dropdown-item :command="2">批量禁用</el-dropdown-item>
            <el-dropdown-item :command="3">批量删除</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </el-row>
    </view>
    <!-- 自定义按钮区域结束 -->

    <!-- 表格组件开始 -->
    <vk-data-table
      ref="table1"
      :action="table1.action"
      :columns="table1.columns"
      :query-form-param="queryForm1"
      :right-btns="['detail_auto', 'update', 'delete']"
      :selection="true"
      :row-no="true"
      :pagination="true"
      @update="updateBtn"
      @delete="deleteBtn"
      @current-change="currentChange"
      @selection-change="selectionChange"
    ></vk-data-table>
    <!-- 表格组件结束 -->

    <!-- 添加或编辑的弹窗开始 -->
    <vk-data-dialog v-model="form1.props.show" :title="form1.props.title" width="1300px" mode="form" :fullscreen="true" :close-on-click-modal="false">
      <vk-data-form
        ref="form1Ref"
        v-model="form1.data"
        :rules="form1.props.rules"
        :action="form1.props.action"
        :form-type="form1.props.formType"
        :columns="form1.props.columns"
        :submit-fn="form1.props.submitFn"
        label-width="120px"
        @success="onFormSuccess"
      ></vk-data-form>
    </vk-data-dialog>
    <!-- 添加或编辑的弹窗结束 -->

    <!-- 页面内容结束 -->
  </view>
</template>

<script>
  let that; // 当前页面对象
  let vk = uni.vk; // vk实例
  let originalForms = {}; // 表单初始化数据

  const categoryData = [
    { value: 'basic', label: '基础组件' },
    { value: 'layout', label: '布局组件' },
    { value: 'marketing', label: '营销组件' },
    { value: 'display', label: '展示组件' },
    { value: 'form', label: '表单组件' },
    { value: 'media', label: '媒体组件' },
    { value: 'product', label: '商品组件' },
  ];

  export default {
    data() {
      // 页面数据变量
      return {
        // 页面是否请求中或加载中
        loading: false,
        // init请求返回的数据
        data: {},
        // 表格相关开始 -----------------------------------------------------------
        table1: {
          // 表格数据请求地址
          action: 'admin/design/component/sys/getList',
          // 表格字段显示规则
          columns: [
            { key: 'icon', title: '图标', type: 'image', width: 80 },
            { key: 'key', title: '组件标识', type: 'text', width: 120 },
            { key: 'name', title: '组件名称', type: 'text', minWidth: 140 },
            {
              key: 'category',
              title: '分类',
              type: 'select',
              width: 100,
              data: categoryData,
            },
            {
              key: 'isDynamic',
              title: '动态',
              type: 'tag',
              width: 80,
              data: [
                { value: true, label: '是', tagType: 'warning' },
                { value: false, label: '否', tagType: 'info' },
              ],
            },
            {
              key: 'status',
              title: '状态',
              type: 'tag',
              size: 'mini',
              width: 80,
              data: [
                { value: 1, label: '启用', tagType: 'success' },
                { value: 0, label: '禁用', tagType: 'danger' },
              ],
            },
            { key: 'sort', title: '排序', type: 'text', width: 70, sortable: 'custom' },
            { key: '_add_time', title: '创建时间', type: 'time', width: 160, sortable: 'custom' },
          ],
          // 多选框选中的值
          multipleSelection: [],
          // 当前高亮的记录
          selectItem: '',
        },
        // 表格相关结束 -----------------------------------------------------------
        // 表单相关开始 -----------------------------------------------------------
        // 查询表单请求数据
        queryForm1: {
          // 查询表单数据源，可在此设置默认值
          formData: {},
          // 查询表单的字段规则
          columns: [
            {
              key: 'type',
              title: '组件标识',
              type: 'text',
              width: 140,
              mode: '%%',
            },
            {
              key: 'label',
              title: '组件名称',
              type: 'text',
              width: 140,
              mode: '%%',
            },
            {
              key: 'category',
              title: '组件分类',
              type: 'select',
              width: 120,
              data: [
                { value: 'basic', label: '基础组件' },
                { value: 'layout', label: '布局组件' },
                { value: 'marketing', label: '营销组件' },
                { value: 'display', label: '展示组件' },
                { value: 'form', label: '表单组件' },
                { value: 'media', label: '媒体组件' },
                { value: 'product', label: '商品组件' },
              ],
            },
            {
              key: 'isDynamic',
              title: '动态组件',
              type: 'select',
              width: 120,
              data: [
                { value: true, label: '是' },
                { value: false, label: '否' },
              ],
            },
            {
              key: 'status',
              title: '状态',
              type: 'select',
              width: 100,
              data: [
                { value: 1, label: '启用' },
                { value: 0, label: '禁用' },
              ],
            },
            {
              key: '_add_time',
              title: '创建时间',
              type: 'datetimerange',
              width: 300,
              mode: '[]',
            },
          ],
        },
        form1: {
          data: {
            sort: 100,
            status: 1,
            isDynamic: false,
            props: [],
            schema: { tag: 'div', class: ['canvas-render'], style: {}, children: [{ type: 'text', bind: 'content' }] },
          },
          props: {
            action: '',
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
            // add 代表添加 update 代表修改
            formType: '',
            // 弹窗标题
            title: '',
            // 是否显示表单的弹窗
            show: false,
            // 自定义提交函数
            submitFn: null,
          },
        },
        // 其他弹窗表单
        formDatas: {},
        // 表单相关结束 -----------------------------------------------------------
      };
    },
    // 监听 - 页面每次【加载时】执行(如：前进)
    onLoad(options = {}) {
      that = this;
      vk = that.vk;
      that.options = options;
      that.init(options);
    },
    // 监听 - 页面【首次渲染完成时】执行。注意如果渲染速度快，会在页面进入动画完成前触发
    onReady() {},
    // 监听 - 页面每次【显示时】执行(如：前进和返回) (页面每次出现在屏幕上都触发，包括从下级页面点返回露出当前页面)
    onShow() {},
    // 监听 - 页面每次【隐藏时】执行(如：返回)
    onHide() {},
    // 函数
    methods: {
      // 页面数据初始化函数
      init(options) {
        originalForms['form1'] = vk.pubfn.copyObject(that.form1);
      },
      // 页面跳转
      pageTo(path) {
        vk.navigateTo(path);
      },
      // 表单重置
      resetForm() {
        vk.pubfn.resetForm(originalForms, that);
      },
      // 搜索
      search() {
        that.$refs.table1.search();
      },
      // 刷新
      refresh() {
        that.$refs.table1.refresh();
      },
      // 获取当前选中的行的数据
      getCurrentRow() {
        return that.$refs.table1.getCurrentRow();
      },
      // 监听 - 行的选中高亮事件
      currentChange(val) {
        that.table1.selectItem = val;
      },
      // 当选择项发生变化时会触发该事件
      selectionChange(list) {
        that.table1.multipleSelection = list;
      },
      // 显示添加页面
      addBtn() {
        that.resetForm();
        that.form1.props.action = 'admin/design/component/sys/add';
        that.form1.props.formType = 'add';
        that.form1.props.title = '添加组件';
        that.form1.props.show = true;
      },
      updateBtn({ item }) {
        this.form1.props.action = 'admin/design/component/sys/update';
        this.form1.props.formType = 'update';
        this.form1.props.title = '编辑组件';
        this.form1.props.show = true;
        this.form1.data = item;
      },
      // 表单提交成功回调
      onFormSuccess() {
        that.form1.props.show = false;
        that.refresh();
      },
      // 删除按钮
      deleteBtn({ item, deleteFn }) {
        deleteFn({
          action: 'admin/design/component/sys/delete',
          data: {
            _id: item._id,
          },
        });
      },
      // 监听 - 批量操作的按钮点击事件
      batchBtn(index) {
        let selectedIds = that.table1.multipleSelection.map((item) => item._id);
        switch (index) {
          case 1:
            // 批量启用
            that.batchUpdateStatus(selectedIds, 1);
            break;
          case 2:
            // 批量禁用
            that.batchUpdateStatus(selectedIds, 0);
            break;
          case 3:
            // 批量删除
            that.batchDelete(selectedIds);
            break;
          default:
            break;
        }
      },
      // 批量更新状态
      batchUpdateStatus(ids, status) {
        let statusText = status === 1 ? '启用' : '禁用';
        vk.confirm(`确认${statusText}选中的组件吗？`, (res) => {
          if (res.confirm) {
            vk.callFunction({
              url: 'admin/design/component/sys/batchUpdateStatus',
              data: {
                ids: ids,
                status: status,
              },
              success: (res) => {
                vk.toast('批量更新状态成功');
                that.refresh();
              },
            });
          }
        });
      },
      // 批量删除
      batchDelete(ids) {
        vk.confirm(`确认删除选中的组件吗？`, (res) => {
          if (res.confirm) {
            vk.callFunction({
              url: 'admin/design/component/sys/batchDelete',
              data: {
                ids: ids,
              },
              success: (res) => {
                vk.toast('批量删除成功');
                that.refresh();
              },
            });
          }
        });
      },
    },
    // 监听属性
    watch: {},
    // 计算属性
    computed: {},
  };
</script>
<style lang="scss" scoped>
  .page-body {
    padding: 20px;

    .el-row {
      margin-bottom: 20px;
    }
  }
</style>
