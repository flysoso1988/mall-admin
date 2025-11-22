<template>
  <view class="page-body">
    <!-- 页面内容开始 -->
    <!-- 自定义按钮区域开始 -->
    <el-row type="flex" justify="space-between">
      <div>
        <el-button type="success" size="medium" icon="el-icon-circle-plus-outline" @click="addBtn">添加</el-button>
        <!-- 批量操作 -->
        <el-dropdown v-if="table1.multipleSelection" :split-button="false" trigger="click" @command="batchBtn">
          <el-button type="danger" size="medium" style="margin-left: 20rpx" :disabled="table1.multipleSelection.length === 0">
            批量操作<i class="el-icon-arrow-down el-icon--right"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item :command="1">批量操作1</el-dropdown-item>
            <el-dropdown-item :command="2">批量操作2</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>
      <!-- 表格搜索组件开始 -->
      <vk-data-table-query v-model="queryForm1.formData" :columns="queryForm1.columns" @search="search"></vk-data-table-query>
      <!-- 表格搜索组件结束 -->
    </el-row>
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
    <vk-data-dialog v-model="form1.props.show" :title="form1.props.title" width="1100px" mode="form" :close-on-click-modal="false">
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
      >
        <template slot="freight_rules" slot-scope="{ form, keyName, val }">
          <el-button type="primary" size="mini" @click="select_province">添加可配送区域</el-button>
          <el-table :data="val" fit border class="" size="small" style="margin-top: 10px">
            <el-table-column label="可配送区域" min-width="240">
              <template slot-scope="scope">
                <text>{{ scope.row.province_names.join("、") }}</text>
              </template>
            </el-table-column>
            <el-table-column label="首重（KG）" width="140" align="center">
              <template slot-scope="scope">
                <vk-data-input-number
                  v-model="scope.row.first_weight"
                  :precision="0"
                  placeholder="请输入首重"
                  size="small"
                ></vk-data-input-number>
              </template>
            </el-table-column>
            <el-table-column label="运费（元）" width="140" align="center">
              <template slot-scope="scope">
                <vk-data-input-money v-model="scope.row.first_weight_price" placeholder="请输入运费" size="small"></vk-data-input-money>
              </template>
            </el-table-column>
            <el-table-column label="续重（KG）" width="140" align="center">
              <template slot-scope="scope">
                <vk-data-input-number
                  v-model="scope.row.continuous_weight"
                  :precision="0"
                  placeholder="请输入续重"
                  size="small"
                ></vk-data-input-number>
              </template>
            </el-table-column>
            <el-table-column label="续费（元）" width="135" align="center">
              <template slot-scope="scope">
                <vk-data-input-money
                  v-model="scope.row.continuous_weight_price"
                  placeholder="请输入续费"
                  size="small"
                ></vk-data-input-money>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" align="center">
              <template slot-scope="scope">
                <view style="display: flex; justify-content: center">
                  <el-link :underline="false" type="primary" @click="updateProvinceBtn(scope.row, scope.$index)"> 修改 </el-link>
                  <el-link :underline="false" type="danger" @click="deleteProvinceBtn(scope.$index)" style="margin-left: 20px">
                    删除
                  </el-link>
                </view>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <template slot="pick_pre_hour" slot-scope="{ form, keyName, val }">
          下单时间早于可选时间
          <el-input v-model="form1.data.pick_pre_hour" size="mini"></el-input>
          小时以上
        </template>
      </vk-data-form>
    </vk-data-dialog>
    <!-- 添加或编辑的弹窗结束 -->
    <vk-data-dialog
      v-model="formDatas.show"
      title="省份选择"
      center
      @close="
        checkProvinceList = [];
        updateProvinceBtn_flag = false;
      "
    >
      <view class="checkbox">
        <el-checkbox-group v-model="checkProvinceList">
          <el-checkbox v-for="(value, index) in province" :key="index" :label="value.code" :disabled="value.code | disabled_list">
            {{ value.name }}
          </el-checkbox>
        </el-checkbox-group>
      </view>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" :disabled="!checkProvinceList.length" @click="selectProvinceSubmit"> 确定 </el-button>
      </span>
    </vk-data-dialog>
    <!-- 页面内容结束 -->
  </view>
</template>

<script>
var that; // 当前页面对象
var vk = uni.vk; // vk实例
var originalForms = {}; // 表单初始化数据
var province = vk.addressUtil.getProvinces();
export default {
  data() {
    // 页面数据变量
    return {
      province,
      checkProvinceList: [],
      tableData: [],
      choice: true,
      updateProvinceBtn_index: 0, //更新的列表
      updateProvinceBtn_flag: false, //是否点击了更新
      updateProvinceBtn_arr: [],
      // 页面是否请求中或加载中
      loading: false,
      // init请求返回的数据
      data: {},
      // 表格相关开始 -----------------------------------------------------------
      table1: {
        // 表格数据请求地址
        action: "admin/setting/freight/sys/getList",
        // 表格字段显示规则
        columns: [
          { key: "name", title: "运费模板名称", type: "text", minWidth: 200 },
          { key: "max_weight", title: "拆包重量", type: "text", width: 100, defaultValue: "不拆包" },
          {
            key: "freight_rules",
            title: "运费规则",
            type: "table",
            minWidth: 200,
            show: ["detail"],
            maxHeight: 600,
            columns: [
              { key: "province_names", title: "省列表", type: "text", minWidth: 200, align: "left" },
              { key: "first_weight", title: "首重（KG）", type: "text", width: 80 },
              { key: "first_weight_price", title: "首重价格（元）", type: "money", width: 80 },
              { key: "continuous_weight", title: "续重（KG）", type: "text", width: 80 },
              { key: "continuous_weight_price", title: "续重价格（元）", type: "money", width: 80 },
            ],
          },
          { key: "remark", title: "备注", type: "text", minWidth: 200 },
          { key: "is_default", title: "是否默认", type: "switch", activeValue: true, inactiveValue: false },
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
        // 查询表单的字段规则 fieldName:指定数据库字段名,不填默认等于key
        columns: [{ key: "name", title: "名称", type: "text", width: 160, mode: "%%" }],
      },
      form1: {
        // 表单请求数据，此处可以设置默认值
        data: {
          type: 1,
          name: "普通快递",
          cost_type: 1,
          max_weight: "",
          comment: "",
          freight_rules: [],
          store_type: 0,
          pick_time_set: 0,
          need_contact: 1,
        },
        // 表单属性
        props: {
          // 表单请求地址
          action: "",
          // 表单字段显示规则
          columns: [
            {
              key: "type",
              title: "配送方式",
              type: "radio",
              data: [
                { label: "普通快递", value: 1 },
                { label: "到店自提", value: 2 },
                { label: "同城配送", value: 3 },
              ],
              watch: ({ formData, column, index, value, option, $set }) => {
                formData.name = option.label;
              },
            },
            { key: "name", title: "显示名称", type: "text" },
            // {
            //   key: "cost_type",
            //   title: "计价方式",
            //   type: "radio",
            //   data: [
            //     { label: "按重量", value: 1 },
            //     { label: "按件数", value: 2 },
            //   ],
            //   showRule: "type==1",
            // },
            { key: "freight_rules", title: "区域及价格", type: "text", data: province, showRule: "type==1" },
            { key: "free_set", title: "满额包邮", type: "switch", activeValue: 1, inactiveValue: 0, showRule: "type==1" },
            {
              key: "store_type",
              title: "自提门店",
              type: "radio",
              data: [
                { label: "全部", value: 0 },
                { label: "选择", value: 1 },
              ],
              showRule: "type==2",
            },
            { key: "strore_id", title: "选择门店", type: "checkbox", action: "", showRule: "store_type==1" },
            {
              key: "pick_time_set",
              title: "提货时间",
              type: "radio",
              data: [
                { label: "关闭", value: 0 },
                { label: "开启", value: 1 },
              ],
              showRule: "type==2",
            },
            { key: "pick_time", title: "可选时间", type: "time", showRule: "pick_time_set==1" },
            { key: "pick_pre_hour", title: "可选条件", type: "text", showRule: "pick_time_set==1" },
            {
              key: "need_contact",
              title: "联系方式",
              type: "radio",
              data: [
                { label: "必填", value: 1 },
                { label: "选填", value: 0 },
              ],
              showRule: "type==2",
            },
            { key: "service_fee", title: "服务费", type: "money",rightText: "元", showRule: "type==2" },
            // { key: "is_default", title: "是否默认", type: "switch", activeValue: true, inactiveValue: false, tips: "是否设为默认运费模板" },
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
      formDatas: {
        columns: [
          {
            key: "max_weight",
            title: "拆包重量",
            type: "number",
            placeholder: "请输入拆包重量（KG）",
          },
        ],
        show: false,
      },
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
      that.form1.props.action = "admin/setting/freight/sys/add";
      that.form1.props.formType = "add";
      that.form1.props.title = "添加";
      that.form1.props.show = true;
    },
    // 显示修改页面
    updateBtn({ item }) {
      that.form1.props.action = "admin/setting/freight/sys/update";
      that.form1.props.formType = "update";
      that.form1.props.title = "编辑";
      that.form1.props.show = true;
      that.form1.data = item;
    },
    // 删除按钮
    deleteBtn({ item, deleteFn }) {
      deleteFn({
        action: "admin/setting/freight/sys/delete",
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
    // 打开选择省份的弹窗
    select_province() {
      that.formDatas.show = true;
    },
    // 选择省份的弹窗点击确认按钮
    selectProvinceSubmit() {
      let { checkProvinceList } = that;
      let province_codes = checkProvinceList;
      let province_names = [];
      for (let i in province_codes) {
        let item = vk.pubfn.getListItem(province, "code", province_codes[i]);
        province_names.push(item.name);
      }
      // 判断是否点击了修改按钮
      if (this.updateProvinceBtn_flag) {
        //若是修改状态，则只改变当条数据的省列表和省id列表并将修改按钮开关关闭
        let item = that.form1.data.freight_rules[this.updateProvinceBtn_index];
        item.province_codes = province_codes;
        item.province_names = province_names;
        // 将修改按钮开关关闭
        this.updateProvinceBtn_flag = false;
      } else {
        if (province_codes.length) {
          //当选着有数据时才能够添加
          // 添加一条新的列表数据
          that.form1.data.freight_rules.push({
            province_codes,
            province_names,
            first_weight: 1,
            first_weight_price: "",
            continuous_weight: 1,
            continuous_weight_price: "",
          });
        }
      }
      that.checkProvinceList = [];
      that.formDatas.show = false;
    },
    // 修改按钮
    updateProvinceBtn(item, index) {
      // 打开修改开关
      this.updateProvinceBtn_flag = true;
      // 修改的当前数据index
      this.updateProvinceBtn_index = index;
      that.checkProvinceList = item.province_codes;
      that.formDatas.show = true;
    },
    // 删除按钮
    deleteProvinceBtn(index) {
      that.form1.data.freight_rules.splice(index, 1);
    },
  },
  // 监听属性
  watch: {},
  // 计算属性
  computed: {
    checkedProvinceCom() {
      let freight_rules = that.form1.data.freight_rules;
      let arr = [];
      for (let i in freight_rules) {
        arr = arr.concat(freight_rules[i].province_codes);
      }
      return arr;
    },
    submit_disabled() {
      //添加的按钮是否禁用
      let freight = that.form1.data.freight_rules;
      // 没有可配送区域时，禁用按钮
      // 运费和续费不填时(不等于空)，禁用按钮
      if (!freight.length) return true;
      return freight.some((value, index, arr) => {
        return !vk.pubfn.isNotNullAll(value.first_weight_price, value.continuous_weight_price);
      });
    },
  },
  // 过滤器
  filters: {
    disabled_list(code) {
      // 获取到所有的列表数据
      let freight_rules = that.form1.data.freight_rules;
      // 获取到是否处于修改状态
      let flag = that.updateProvinceBtn_flag;
      // 获取到要修改的当前行的行号
      let index = that.updateProvinceBtn_index;
      // 分析:
      // 1选择省份时，只需要把所有列表数据对应code的checked禁用
      // 2修改时，除了当前行的所有列表数据的cdoe给禁用。
      // 3若所有列表数据为空时，则不做任何处理，直接返回false(不禁用)
      if (freight_rules.length) {
        //列表数据为空时，则不做任何处理(刚开始时)
        let code_list = []; //code列表
        if (flag) {
          //修改状态
          // 获取除了当前修改行所有code数据
          for (let [key, value] of freight_rules.entries()) {
            if (key != index) {
              //index(当前修改所在的行号)，
              code_list = code_list.concat(value.province_codes);
            }
          }
        } else {
          //不修改状态 。当传入进来的code是否在code_list(已经选中过的了)里面，若在返回true(禁用)，反之亦然。
          // 获取到所有的列表数据的code
          for (let [key, value] of freight_rules.entries()) {
            code_list = code_list.concat(value.province_codes);
          }
        }
        return code_list.includes(code);
      } else {
        return false;
      }
    },
  },
};
</script>
<style lang="scss" scoped>
// 主体部分
.checkbox {
  .el-checkbox {
    width: 20%;
    margin-top: 15px;
  }
  .el-button {
    margin-left: auto;
  }
}
::v-deep .el-dialog {
  display: flex;
  flex-direction: column;
}
::v-deep .el-dialog__body {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.el-header {
  display: flex;
  justify-content: center;
  align-items: center;
  ::v-deep .header_input {
    flex: 0.4;
    &:first-of-type {
      margin-right: 50px;
    }
  }
}
</style>
