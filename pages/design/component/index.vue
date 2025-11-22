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
    <vk-data-dialog v-model="form1.props.show" :title="form1.props.title" width="800px" mode="form" :close-on-click-modal="false">      
      <vk-data-form
        v-model="form1.data"
        :rules="form1.props.rules"
        :action="form1.props.action"
        :form-type="form1.props.formType"
        :columns="form1.props.columns"
        label-width="120px"
        @success="
          form1.props.show = false;
          refresh();
        "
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
        action: "admin/design/component/sys/getList",
        // 表格字段显示规则
        columns: [
          // { key: "_id", title: "ID", type: "text", width: 100 },
          { key: "icon", title: "图标", type: "image", width: 100 },
          // { key: "key", title: "组件标识", type: "text", minWidth: 140 },
          { key: "name", title: "组件名称", type: "text", minWidth: 160 },
          { key: "type", title: "组件类型", type: "text", width: 100 },
          {
            key: "status",
            title: "状态",
            type: "tag",
            size: "mini",
            width: 120,
            data: [
              { value: 1, label: "启用", tagType: "success" },
              { value: 0, label: "禁用", tagType: "danger" },
            ],
          },
          { key: "sort", title: "排序", type: "text", width: 80, sortable: "custom" },
          { key: "_add_time", title: "创建时间", type: "time", width: 160, sortable: "custom" },
        ],
        // 多选框选中的值
        multipleSelection: [],
        // 当前高亮的记录
        selectItem: "",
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
            key: "key",
            title: "组件标识",
            type: "text",
            width: 160,
            mode: "%%",
          },
          {
            key: "name",
            title: "组件名称",
            type: "text",
            width: 160,
            mode: "%%",
          },
          {
            key: "type",
            title: "组件类型",
            type: "select",
            width: 150,
            data: [
              { value: "基础组件", label: "基础组件" },
              { value: "布局组件", label: "布局组件" },
              { value: "营销组件", label: "营销组件" },
              { value: "展示组件", label: "展示组件" },
              { value: "表单组件", label: "表单组件" },
              { value: "媒体组件", label: "媒体组件" },
            ],
          },
          {
            key: "status",
            title: "状态",
            type: "select",
            width: 140,
            data: [
              { value: 1, label: "启用" },
              { value: 0, label: "禁用" },
            ],
          },
          {
            key: "_add_time",
            title: "创建时间",
            type: "datetimerange",
            width: 300,
            mode: "[]",
          },
        ],
      },
      form1: {
        // 表单请求数据，此处可以设置默认值
        data: {
          sort: 100,
          status: 1,
          template: "<div class=\"component-preview\">\n  <!-- 在这里编写组件模板 -->\n  <!-- 使用 {{ 变量名 }} 格式插入变量 -->\n  <!-- 示例：<div>{{ text }}</div> -->\n</div>",
          config: "{\n  \"type\": \"your-component-type\",\n  \"props\": {\n    \"text\": \"默认文本\",\n    \"color\": \"#333\",\n    \"fontSize\": 14\n  },\n  \"style\": {\n    \"padding\": \"10px\",\n    \"margin\": \"0\"\n  }\n}",
          defaultProps: "{\n  \"text\": \"默认文本\",\n  \"color\": \"#333\",\n  \"fontSize\": 14\n}",
          style: ".component-preview {\n  /* 在这里编写组件样式 */\n  padding: 10px;\n  margin: 0;\n}",
          script: "// 在这里编写组件脚本（可选）\n// 示例：\n// export default {\n//   name: 'YourComponent',\n//   props: {\n//     text: { type: String, default: '默认文本' }\n//   }\n// }"
        },
        // 表单属性
        props: {
          // 表单请求地址
          action: "",
          // 表单字段显示规则
          columns: [
            { key: "key", title: "组件标识", type: "text" },
            { key: "name", title: "组件名称", type: "text" },
            {
              key: "type",
              title: "组件类型",
              type: "select",
              data: [
                { value: "基础组件", label: "基础组件" },
                { value: "布局组件", label: "布局组件" },
                { value: "营销组件", label: "营销组件" },
                { value: "展示组件", label: "展示组件" },
                { value: "表单组件", label: "表单组件" },
                { value: "媒体组件", label: "媒体组件" },
              ],
            },
            { key: "icon", title: "组件图标", type: "icon", placeholder: "请选择组件图标" },
            {
              key: "template",
              title: "组件模板",
              type: "textarea",
              placeholder: "请输入HTML模板代码，支持{{变量}}格式",
              rows: 8,
              tips: "模板示例：<div class='text-display'>{{ text }}</div>"
            },
            {
              key: "style",
              title: "组件样式",
              type: "textarea",
              placeholder: "请输入CSS样式代码（可选）",
              rows: 4,
              tips: "用于定义组件样式，如：.text-display { padding: 10px; }"
            },
            {
              key: "config",
              title: "组件配置定义",
              type: "json",
              placeholder: "请输入JSON格式的组件配置定义",
              rows: 8,
              tips: "配置示例：{\"fields\":[{\"key\":\"text\",\"title\":\"文本内容\",\"type\":\"text\",\"default\":\"默认文本\"}]}"
            },
            {
              key: "defaultProps",
              title: "默认属性值",
              type: "json",
              placeholder: "请输入JSON格式的默认属性值",
              rows: 6,
              tips: "配置示例：{\"text\":\"默认文本\",\"color\":\"#333\"}"
            },
            { key: "sort", title: "排序", type: "number", placeholder: "请输入排序值，数字越小越靠前" },
            { key: "status", title: "状态", type: "switch", activeValue: 1, inactiveValue: 0 },
          ],
          // 表单验证规则
          rules: {
            key: [
              { required: true, message: "组件标识不能为空", trigger: "blur" },
              { validator: vk.pubfn.validator("english"), message: "组件标识只能输入英文", trigger: "blur" },
            ],
            name: [
              { required: true, message: "组件名称不能为空", trigger: "blur" },
            ],
            type: [
              {
                required: true,
                message: "组件类型不能为空",
                trigger: "change",
              },
            ],
            template: [
              { required: true, message: "组件模板不能为空", trigger: "blur" },
            ],
          },
          // add 代表添加 update 代表修改
          formType: "",
          // 弹窗标题
          title: "",
          // 是否显示表单的弹窗
          show: false,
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
      originalForms["form1"] = vk.pubfn.copyObject(that.form1);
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
      that.form1.props.action = "admin/design/component/sys/add";
      that.form1.props.formType = "add";
      that.form1.props.title = "添加组件";
      that.form1.props.show = true;
    },
    // 显示修改页面
    updateBtn({ item }) {
      that.form1.props.action = "admin/design/component/sys/update";
      that.form1.props.formType = "update";
      that.form1.props.title = "编辑组件";
      that.form1.props.show = true;
      that.form1.data = item;
    },
    // 删除按钮
    deleteBtn({ item, deleteFn }) {
      deleteFn({
        action: "admin/design/component/sys/delete",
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
      let statusText = status === 1 ? "启用" : "禁用";
      vk.confirm(`确认${statusText}选中的组件吗？`, (res) => {
        if (res.confirm) {
          vk.callFunction({
            url: "admin/design/component/sys/batchUpdateStatus",
            data: {
              ids: ids,
              status: status,
            },
            success: (res) => {
              vk.toast("批量更新状态成功");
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
            url: "admin/design/component/sys/batchDelete",
            data: {
              ids: ids,
            },
            success: (res) => {
              vk.toast("批量删除成功");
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
