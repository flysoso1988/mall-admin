<template>
  <view class="page-body">
    <!-- 页面内容开始 -->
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
    <!-- 页面内容结束 -->
  </view>
</template>

<script>
var that; // 当前页面对象
var vk = uni.vk; // vk实例
var originalForms = {}; // 表单初始化数据

export default {
  data() {
    // 页面数据变量
    return {
      // 页面是否请求中或加载中
      loading: false,
      // init请求返回的数据
      data: {},
      form1: {
        // 表单请求数据，此处可以设置默认值
        data: {},
        // 表单属性
        props: {
          // 表单请求地址
          action: "",
          // 表单字段显示规则
          columns: [
            { key: "", title: "基本信息", type: "bar-title" },
            {
              key: "count",
              title: "菜单个数：",
              type: "radio",
              data: [
                { value: 0, label: "无" },
                { value: 2, label: "两个" },
                { value: 3, label: "三个" },
                { value: 4, label: "四个" },
                { value: 5, label: "五个" },
              ],
            },
            { key: "", title: "详细信息", type: "bar-title" },
            {
              key: "array",
              title: "数组<对象>类型",
              type: "array<object>",
              itemWidth: 260,
              showAdd: true,
              showClear: true,
              showSort: true,
              // 新增一行时,该行的默认值
              defaultValue: {
                switch: true,
                text1: "",
              },
              rightBtns: ["copy", "delete"],
              // 每行每个字段对应的渲染规则
              columns: [
                {
                  key: "text1",
                  title: "昵称",
                  type: "text",
                  isUnique: true,
                  rules: [
                    { required: true, message: "该项不能为空", trigger: ["change", "blur"] },
                    { min: 3, max: 5, message: "长度在 3 到 5 个字符", trigger: ["change", "blur"] },
                  ],
                },
                {
                  key: "number1",
                  title: "数字",
                  type: "number",
                  rules: [{ required: true, message: "该项不能为空", trigger: ["change", "blur"] }],
                },
                {
                  key: "select1",
                  title: "select类型",
                  type: "select",
                  data: [
                    { value: 1, label: "选项1" },
                    { value: 2, label: "选项2" },
                  ],
                  rules: [{ required: true, message: "该项不能为空", trigger: ["change", "blur"] }],
                  watch: ({ column, formData: row, index, value, $set }) => {
                    // 此处演示根据选择的值动态改变text1的值
                    $set("text1", `昵称${value}`);
                  },
                },
                { key: "switch", title: "switch类型", type: "switch", width: 160 },
              ],
            },
          ],
          // 表单验证规则
          rules: {},
          // add 代表添加 update 代表修改
          formType: "",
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
      that.form1.props.action = "template/db_api/sys/add";
      that.form1.props.formType = "add";
      that.form1.props.title = "添加";
      that.form1.props.show = true;
    },
    // 显示修改页面
    updateBtn({ item }) {
      that.form1.props.action = "template/db_api/sys/update";
      that.form1.props.formType = "update";
      that.form1.props.title = "编辑";
      that.form1.props.show = true;
      that.form1.data = item;
    },
    // 删除按钮
    deleteBtn({ item, deleteFn }) {
      deleteFn({
        action: "template/db_api/sys/delete",
        data: {
          _id: item._id,
        },
      });
    },
    // 监听 - 批量操作的按钮点击事件
    batchBtn(index) {
      switch (index) {
        case 1:
          vk.toast("批量操作按钮1");
          break;
        case 2:
          vk.toast("批量操作按钮2");
          break;
        default:
          break;
      }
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
}
</style>
