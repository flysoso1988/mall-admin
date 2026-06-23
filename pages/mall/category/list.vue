<template>
  <view>
    <!-- 页面内容开始 -->
    <view class="vk-page-card">
      <!-- 操作按钮与表格标题区域 -->
      <view class="vk-page-card-toolbar">
        <view class="vk-page-card-title">商品分类</view>
        <view class="vk-page-card-actions">
          <el-button type="primary" :size="$global.size" icon="el-icon-plus" @click="addBtn">添加分类</el-button>
        </view>
      </view>

      <!-- 表格区域 -->
      <view class="vk-page-card-table">
        <!-- 表格组件开始 -->
        <vk-data-table
          ref="table1"
          :action="table1.action"
          :columns="table1.columns"
          :query-form-param="queryForm1"
          :right-btns="['update', 'delete']"
          :custom-right-btns="table1.customRightBtns"
          right-btns-align="right"
          :row-no="false"
          :pagination="false"
          :default-expand-all="true"
          :fullscreen="true"
          :top="0"
          :default-sort="{ name: 'sort', type: 'asc' }"
          @update="updateBtn"
          @delete="deleteBtn"
          @current-change="currentChange"
          @selection-change="selectionChange"
        >
          <!-- 排序值 -->
          <template v-slot:sort="{ row, column, index }">
            <el-input v-model="row.sort" size="mini" @change="sortChange($event, row)" />
          </template>
        </vk-data-table>
        <!-- 表格组件结束 -->
      </view>
    </view>
    <!-- 添加或编辑的弹窗开始 -->
    <vk-data-dialog v-model="form1.props.show" :title="form1.props.title" width="900px" mode="form" :close-on-click-modal="false">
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
        // 表格相关开始 -----------------------------------------------------------
        table1: {
          // 表格数据请求地址
          action: 'admin/mall/category/sys/getList',
          // 表格字段显示规则
          columns: [
            { key: '_id', title: 'id', type: 'text', width: 220, show: ['detail'] },
            { key: 'name', title: '名称', type: 'text', minWidth: 150 },
            { key: 'cover', title: '图片', type: 'image', width: 120 },
            { key: 'description', title: '描述', type: 'text', minWidth: 180 },
            { key: 'sort', title: '排序', type: 'number', width: 100, defaultValue: '暂无', sortable: 'custom' },
            {
              key: 'status',
              title: '状态',
              type: 'tag',
              width: 120,
              size: 'small',
              data: [
                { value: 1, label: '启用', tagType: 'success' },
                { value: 0, label: '禁用', tagType: 'danger' },
              ],
            },
            { key: '_add_time', title: '创建时间', type: 'time', width: 140 },
          ],
          customRightBtns: [
            {
              title: '添加子分类',
              type: 'primary',
              icon: 'el-icon-circle-plus-outline',
              show: (item) => {
                return vk.pubfn.isNull(item.parent_id);
              },
              onClick: (item) => {
                this.addBtn(item);
              },
            },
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
          // 查询表单的字段规则 fieldName:指定数据库字段名,不填默认等于key
          columns: [
            { key: 'remark', title: '备注', type: 'text', width: 160, mode: '%%' },
            { key: '_add_time', title: '添加时间', type: 'datetimerange', width: 400, mode: '[]' },
          ],
        },
        form1: {
          // 表单请求数据，此处可以设置默认值
          data: {
            parent_id: '',
            sort: 1000,
            status: 1,
          },
          // 表单属性
          props: {
            // 表单请求地址
            action: '',
            // 表单字段显示规则
            columns: [
              {
                key: 'parent_id',
                title: '上级分类',
                type: 'cascader',
                action: 'admin/mall/category/kh/getTree',
                actionData: () => {
                  return {
                    cid: that.form1.data._id,
                  };
                },
                props: {
                  list: 'rows',
                  value: '_id',
                  label: 'name',
                  children: 'children',
                  checkStrictly: true,
                  emitPath: false,
                  // multiple:true
                },
              },
              { key: 'name', title: '分类名称', type: 'text' },
              { key: 'cover', title: '分类图片', type: 'file-select', fileType: 'image', multiple: false },
              { key: 'sort', title: '排序', type: 'number' },
              {
                key: 'status',
                title: '状态',
                type: 'radio',
                data: [
                  { value: 1, label: '显示' },
                  { value: 0, label: '隐藏' },
                ],
              },
            ],
            // 表单验证规则
            rules: {
              name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
            },
            // add 代表添加 update 代表修改
            formType: '',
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
      addBtn(item = {}) {
        that.resetForm();
        that.form1.props.action = 'admin/mall/category/sys/add';
        that.form1.props.formType = 'add';
        that.form1.props.title = '添加';
        that.form1.props.show = true;
        that.form1.data.parent_id = item._id;
      },
      // 显示修改页面
      updateBtn({ item }) {
        that.form1.props.action = 'admin/mall/category/sys/update';
        that.form1.props.formType = 'update';
        that.form1.props.title = '编辑';
        that.form1.props.show = true;
        that.form1.data = item;
      },
      // 删除按钮
      deleteBtn({ item, deleteFn }) {
        deleteFn({
          action: 'admin/mall/category/sys/delete',
          data: {
            _id: item._id,
          },
        });
      },
      sortChange(sort, item) {
        vk.callFunction({
          url: 'admin/mall/category/sys/update',
          data: {
            _id: item._id,
            sort: Number(sort),
          },
          success: (data) => {},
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
  page {
    background-color: #f5f5f5;
  }
</style>
