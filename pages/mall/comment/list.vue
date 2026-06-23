<template>
  <view>
    <!-- 页面内容开始 -->
    <!-- 自定义按钮区域开始 -->
    <view class="vk-page-card vk-page-search-card">
      <vk-data-table-query v-model="queryForm1.formData" :columns="queryForm1.columns" @search="search" @collapse-change="collapseChange"></vk-data-table-query>
    </view>
    <!-- 自定义按钮区域结束 -->
    <view class="vk-page-card">
      <!-- 操作按钮与表格标题区域 -->
      <view class="vk-page-card-toolbar">
        <!-- 左侧标题 -->
        <view class="vk-page-card-title">评价列表</view>
        <!-- 右侧操作栏 -->
        <view class="vk-page-card-actions">
          <el-button :size="$global.size" icon="el-icon-download" @click="exportExcel">导出</el-button>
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
          :right-btns="['detail_auto', 'delete']"
          :custom-right-btns="table1.customRightBtns"
          :batch-btns="table1.batchBtns"
          :selection="true"
          :row-no="true"
          :pagination="true"
          @update="updateBtn"
          @delete="deleteBtn"
          @current-change="currentChange"
          @selection-change="selectionChange"
        ></vk-data-table>
        <!-- 表格组件结束 -->
      </view>
    </view>
    <!-- 添加或编辑的弹窗开始 -->
    <vk-data-dialog v-model="form1.props.show" :title="form1.props.title" width="500px" mode="form" :close-on-click-modal="false">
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
          action: 'admin/mall/comment/sys/getList',
          // 表格字段显示规则
          columns: [
            { key: 'goods_name', title: '商品名称', type: 'text', minWidth: 180 },
            { key: 'sku_name', title: 'sku名称', type: 'text', minWidth: 100 },
            { key: 'rate', title: '评分', type: 'text', width: 100 },
            { key: 'content', title: '评价内容', type: 'text', minWidth: 290, show: ['detail'] },
            { key: 'images', title: '图片', type: 'image', width: 160, show: ['detail'] },
            { key: 'user_info', title: '评价者', type: 'userInfo', minWidth: 90 },
            {
              key: 'status',
              title: '状态',
              type: 'tag',
              width: 90,
              data: [
                { value: -1, label: '审核拒绝', tagType: 'danger' },
                { value: 0, label: '待审核', tagType: 'info' },
                { value: 1, label: '审核通过', tagType: 'success' },
              ],
            },
            { key: '_add_time', title: '添加时间', type: 'time', width: 150, sortable: 'custom' },
          ],
          customRightBtns: [
            {
              title: '审核',
              type: 'primary',
              icon: 'el-icon-edit',
              onClick: (item) => {
                this.examine(item);
              },
            },
          ],
          batchBtns: [
            {
              title: '批量审核通过',
              type: 'success',
              confirm: true,
              onClick: (items) => {
                this.batchAudit(items, 1);
              },
            },
            {
              title: '批量审核拒绝',
              type: 'danger',
              confirm: true,
              onClick: (items) => {
                this.batchAudit(items, -1);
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
            { key: 'remark', title: '评价内容', type: 'text', width: 160, mode: '%%' },
            { key: '_add_time', title: '评价时间', type: 'datetimerange', width: 400, mode: '[]' },
          ],
        },
        form1: {
          // 表单请求数据，此处可以设置默认值
          data: {},
          // 表单属性
          props: {
            // 表单请求地址
            action: '',
            // 表单字段显示规则
            columns: [{ key: 'text', title: '金额', type: 'text', placeholder: '请输入xxx' }],
            // 表单验证规则
            rules: {},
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
      // 监听 - 查询表单折叠面板变化事件
      collapseChange() {
        // 执行表格重新布局
        this.$refs.table1.doLayout();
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
      // 删除按钮
      deleteBtn({ item, deleteFn }) {
        deleteFn({
          action: 'template/db_api/sys/delete',
          data: {
            _id: item._id,
          },
        });
      },
      // 导出Excel
      exportExcel() {
        this.$refs.table1.exportExcel({
          showColumnSelector: true,
        });
      },
      // 显示审核页面
      examine(item) {
        this.formData1.show = true;
        this.form1 = item;
      },
      examineSuccess({ data }) {
        let item = this.getCurrentRow(true);
        this.formData1.show = false;
        item.status = data.status;
      },
      // 批量审核
      batchAudit(items, status) {
        let ids = items.map((item) => item._id);
        vk.callFunction({
          url: 'admin/business/sys.goodsComment.update',
          title: '请求中...',
          data: {
            ids,
            status,
          },
          success: (data) => {
            this.$notify({
              message: '批量操作成功!',
              type: 'success',
            });
            this.refresh();
          },
        });
      },
    },
    // 监听属性
    watch: {},
    // 计算属性
    computed: {},
  };
</script>
<style lang="scss" scoped></style>
