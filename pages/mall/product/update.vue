<template>
  <view class="page-body">
    <vk-page-header :title="page.title" @back="goBack"></vk-page-header>
    <view style="height: 10px"></view>
    <view class="page-body">
      <vk-data-form
        ref="form1"
        v-model="data"
        :rules="form1.rules"
        :action="form1.action"
        :form-type="form1.formType"
        :columns="form1.columns"
        label-width="120px"
        :footer-show="false"
        :before-action="form1.beforeAction"
        @success="formSuccess"
      >
      </vk-data-form>
    </view>
    <view class="page-footer">
      <!-- 页面底部内容开始 -->
      <el-button plain class="footer-back-btn" @click="goBack">返回</el-button>
      <el-button :loading="loading" type="primary" class="footer-update-btn" @click="submitForm" style="margin-left: 50px">
        {{ page.submitText }}
      </el-button>
      <!-- 页面底部内容开始 -->
    </view>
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
        page: {
          title: '',
          submitText: '',
          backPage: '/pages/mall/product/index',
        },
        // 表单请求数据，此处可以设置默认值
        data: {
          price_type: 0,
          freight_type: 1,
          status: 1,
          spec_list: [],
          sku_list: [],
          total_sell_count: 0,
          initial_sell_count: 0,
          real_sell_count: 0,
          comment_count: 0,
          view_count: 0,
          sort: 0,
          cart_rule: {
            step: 1, //步进值
            min: 1, //最少起购量
            max: 100000, //单次最大购买数量(0为不限制)
            step_strictly: false, //是否只能输入对应的倍数
          },
          limit_buy_rule: {
            activity_limit_num: 0, //活动期间内总限购 0代表不限购
            every_day_limit_num: 0, //常规每日限购 0代表不限购
            limit_time: [],
          },
          integral_rule: {
            is_calc: false,
            is_fixed_calc: false,
            proportion_value: '',
            fixed_value: '',
            is_level_k: true,
          },
        },
        form1: {
          // 表单请求地址
          action: 'admin/mall/product/sys/updateOrCreate',
          // 表单字段显示规则
          columns: [
            // 基本信息
            { key: '', title: '基本信息', type: 'bar-title' },
            {
              key: 'name',
              title: '商品名称',
              type: 'text',
              width: 600,
            },
            {
              key: 'cover',
              title: '商品主图',
              type: 'file-select',
              placeholder: '请选择图片',
              fileType: 'image',
              tips: '建议尺寸：640*640像素，限1张',
              imageFit: 'cover',
            },
            {
              key: 'images',
              title: '商品图片',
              type: 'file-select',
              placeholder: '请选择图片',
              fileType: 'image',
              multiple: true,
              multipleLimit: 9,
              tips: '建议尺寸：640*640像素，最多上传9张',
              imageFit: 'cover',
            },
            {
              key: 'video',
              title: '商品视频',
              type: 'file-select',
              fileType: 'video',
              tips: '填写视频链接或上传视频，视频链接必须为mp4格式的源链接，视频大小须在50MB以内',
            },
            {
              key: 'point',
              title: '商品卖点',
              type: 'text',
              width: 600,
              maxlength: 60,
              showWordLimit: true,
              tips: '在商品详情页标题下面展示卖点信息，建议60字以内',
            },
            {
              key: 'category_ids',
              title: '选择分类',
              type: 'cascader',
              width: 600,
              action: 'admin/mall/category/kh/select',
              props: {
                list: 'rows',
                value: '_id',
                label: 'name',
                children: 'children',
                checkStrictly: false,
                emitPath: true,
                multiple: true,
              },
              tips: '准确选择商品分类有助于完善商品信息与数据分析。',
            },
            { key: 'group_ids', title: '商品分组', type: 'checkbox', action: 'admin/mall/group/sys/select', width: 600 },
            { key: 'service_ids', title: '商品服务', type: 'checkbox', action: 'admin/mall/service/sys/select', width: 600 },
            { key: 'procode', title: '商品编码', type: 'text', width: 600 },
            { key: 'barcode', title: '商品条码', type: 'text', width: 600 },
            {
              key: 'price_type',
              title: '价格模式',
              type: 'radio',
              data: [
                { label: '默认', value: 0 },
                { label: '询价', value: 1 },
              ],
              tips: '默认：展示售价，详情页展示购买和加入购物车，可下单；询价：不设置售价时不展示，详情页展示联系按钮（点击展示系统设置的商家名称和服务电话），不可下单。',
            },
            {
              key: 'freight_type',
              title: '运费模板',
              type: 'radio',
              itemWidth: 80,
              data: [
                { value: 1, label: '全部模板' },
                { value: 0, label: '选择模板' },
                { value: 2, label: '在线卡密' },
                // { value: 3, label: "自动发货" },
              ],
            },
            {
              key: 'freight_ids',
              title: '',
              placeholder: '请选择运费模板',
              type: 'table-select',
              action: 'admin/setting/freight/sys/getList',
              multiple: true,
              showRule: 'freight_type==0',
            },
            // 多规格
            { key: '', title: '商品规格', type: 'bar-title' },
            { key: 'goods_sku', title: '设置规格', type: 'goods-sku', props: { spec_list: 'spec_list', sku_list: 'sku_list' } },
            { key: '', title: '商品详情', type: 'bar-title' },
            { key: 'content', title: '商品详情', type: 'editor', width: '750px' },

            { key: '', title: '购物车规则', type: 'bar-title' },
            {
              key: 'cart_rule',
              title: '',
              type: 'object',
              width: 600,
              showLabel: false,
              columns: [
                { key: 'step', title: '购物车步长', type: 'number', controls: true, width: 180, tips: '每按一次+后，增加的数量X' },
                { key: 'min', title: '最少起购量', type: 'number', controls: true, width: 180, tips: '用户购买时，每单最低需购买的数量' },
                { key: 'max', title: '每单最多购', type: 'number', controls: true, width: 180, tips: '用户购买时，每单最多可购买的数量' },
                {
                  key: 'step_strictly',
                  title: '必须是步长的倍数',
                  type: 'switch',
                  labelWidth: 140,
                  tips: '如需要用户下单必须是X的倍数（如必须是3的倍数，3，6，9，...），则开启此项',
                },
              ],
            },

            { key: '', title: '商品限购规则', type: 'bar-title' },
            {
              key: 'limit_buy_rule',
              title: '',
              type: 'object',
              width: 600,
              showLabel: false,
              columns: [
                { key: 'every_day_limit_num', title: '常规每日限购', type: 'number', controls: true, width: 180, tips: '0代表不限购' },
                { key: 'activity_limit_num', title: '活动内总限购', type: 'number', controls: true, width: 180, tips: '0代表不限购' },
                {
                  key: 'limit_time',
                  title: '限购时间区间',
                  type: 'date',
                  dateType: 'datetimerange',
                  width: 400,
                  tips: '表示用于计算总限购活动的时间区间，注意：若当前时间不在此区间则用户无法购买。若不设置，则视为时间区间为永久生效',
                },
              ],
            },
            { key: '', title: '积分规则', type: 'bar-title' },
            {
              key: 'integral_rule',
              title: '',
              type: 'object',
              width: 180,
              showLabel: false,
              columns: [
                {
                  key: 'is_calc',
                  title: '是否赠送积分',
                  type: 'switch',
                  activeValue: true,
                  inactiveValue: false,
                  tips: '积分在付款后就会获得，若商品发生退款，积分会扣除，若积分不够扣除，则用户无法申请退款（商家主动退款依然可以，此时积分会清0）',
                },
                {
                  key: 'is_fixed_calc',
                  title: '积分计算方式',
                  type: 'radio',
                  itemWidth: 80,
                  data: [
                    { value: false, label: '百分比' },
                    { value: true, label: '固定值' },
                  ],
                  showRule: (res) => {
                    return vk.pubfn.getData(res, 'integral_rule.is_calc', false);
                  },
                },
                {
                  key: 'proportion_value',
                  title: '百分比',
                  type: 'percentage',
                  width: 180,
                  tips: '购买后按付款金额*百分比计算积分',
                  showRule: (res) => {
                    return vk.pubfn.getData(res, 'integral_rule.is_calc', false) && vk.pubfn.getData(res, 'integral_rule.is_fixed_calc') == false;
                  },
                },
                {
                  key: 'fixed_value',
                  title: '固定值',
                  type: 'number',
                  width: 180,
                  tips: '购买后赠送多少积分',
                  showRule: (res) => {
                    return vk.pubfn.getData(res, 'integral_rule.is_calc', false) && vk.pubfn.getData(res, 'integral_rule.is_fixed_calc') == true;
                  },
                },
                {
                  key: 'is_level_k',
                  title: '受VIP影响',
                  type: 'switch',
                  activeValue: true,
                  inactiveValue: false,
                  tips: '开启后，会乘以VIP等级中的积分倍率',
                  showRule: (res) => {
                    return vk.pubfn.getData(res, 'integral_rule.is_calc', false);
                  },
                },
              ],
            },
            { key: '', title: '其他信息', type: 'bar-title' },
            { key: 'initial_sell_count', title: '初始销量', type: 'number', width: 150 },
            {
              key: 'seller_note',
              title: '商家备注',
              type: 'textarea',
              width: 600,
              autosize: { minRows: 4, maxRows: 10 },
              maxlength: 200,
              showWordLimit: true,
              tips: '此备注仅商家可见',
            },
            { key: 'sort', title: '排序值', type: 'number', width: 600, tips: '值越大，商品显示越在前面。' },
            {
              key: 'status',
              title: '状态',
              type: 'radio',
              data: [
                { label: '已上架', value: 1 },
                { label: '未上架', value: 0 },
              ],
            },
            // goods_detail_body 富文本字段
          ],
          // 表单验证规则
          rules: {
            name: [
              { required: true, message: '商品名称为必填字段', trigger: 'blur' },
              { min: 2, max: 40, message: '商品名长度为2-40个字符', trigger: 'blur' },
            ],
            cover: [{ required: true, message: '请上传商品主图', trigger: ['blur', 'change'] }],
            sku_list: [{ required: true, message: '商品规格为必填字段', trigger: 'blur' }],
          },
          // add 代表添加 update 代表修改
          formType: '',
          // 是否显示表单的弹窗
          show: false,
          beforeAction: function (formData) {
            // 不勾选的不进行提交
            let saveinfo = [...that.data.sku_list];
            for (let i = 0; i < saveinfo.length; i++) {
              let item = saveinfo[i];
              if (item.disabled || vk.pubfn.isNullAll(item.price, item.stock, item.weight)) {
                saveinfo.splice(i, 1);
                i--;
              }
            }
            return {
              sku_list: saveinfo,
            };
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
        console.log(options);
        originalForms['form1'] = vk.pubfn.copyObject(that.form1);
        that.form1.formType = options.mode;
        that.data.mode = options.mode;
        if (options.mode === 'update') {
          that.page.title = '编辑商品';
          that.page.submitText = '修改';
          vk.callFunction({
            url: 'admin/mall/product/sys/getInfo',
            title: '请求中...',
            data: {
              _id: options.id,
            },
            success: function (data) {
              let form1 = vk.pubfn.copyObject(that.data);
              that.data = vk.pubfn.objectAssign(form1, data.info);
            },
          });
        } else {
          that.page.title = '添加商品';
          that.page.submitText = '添加';
          that.data.spec_list = [{ name: '默认', list: [{ name: '默认' }] }];
          if (options.id) {
            vk.callFunction({
              url: 'admin/mall/product/sys/getInfo',
              title: '请求中...',
              data: {
                _id: options.id,
              },
              success: function (data) {
                let form1 = vk.pubfn.copyObject(that.data);
                let goodsInfo = data.info;
                delete goodsInfo._id;
                delete goodsInfo._add_time;
                delete goodsInfo._add_time_str;
                delete goodsInfo.on_sale_time;
                delete goodsInfo.update_time;
                delete goodsInfo.delete_time;
                delete goodsInfo.seller_note;
                goodsInfo.initial_sell_count = 0;
                goodsInfo.total_sell_count = 0;
                goodsInfo.real_sell_count = 0;
                goodsInfo.comment_count = 0;
                goodsInfo.view_count = 0;
                goodsInfo.name = goodsInfo.name + '-copy';
                that.data = vk.pubfn.objectAssign(form1, goodsInfo);
                that.getSortMax();
              },
            });
          } else {
            that.getSortMax();
          }
        }
      },
      goBack(res = {}) {
        if (res.formType == 'update') {
          const eventChannel = this.getOpenerEventChannel();
          if (eventChannel.emit) eventChannel.emit('update', res.data.info);
        } else if (res.formType == 'add') {
          const eventChannel = this.getOpenerEventChannel();
          if (eventChannel.emit) eventChannel.emit('add');
        }
        const pages = getCurrentPages();
        if (pages.length > 1 && pages[0].route !== that.$page.route) {
          vk.navigateBack();
        } else if (that.page.backPage) {
          vk.navigateTo(that.page.backPage);
        }
        setTimeout(() => {
          vk.menuTabs.closeTabs('/pages/goods/edit');
        }, 600);
      },
      getSortMax() {
        vk.callFunction({
          url: 'admin/mall/product/sys/getMaxSort',
          data: {},
          success: (data) => {
            // that.data.sort = data.sort + 1;
            vk.pubfn.setData(that.data, 'sort', data.sort + 1);
          },
        });
      },
      // 表单重置
      resetForm() {
        vk.pubfn.resetForm(originalForms, that);
      },
      // 表单提交
      submitForm() {
        this.data.mode = this.options.mode;
        if (this.options.mode == 'copy') {
          this.data.mode = 'add';
        }
        this.$refs.form1.submitForm();
      },
      formSuccess(res) {
        if (that.form1.formType == 'add') {
          that.$alert('商品添加成功', '提示', {
            confirmButtonText: '好的',
            callback: () => {
              that.goBack(res);
            },
          });
        } else {
          that.$alert('商品修改成功', '提示', {
            confirmButtonText: '好的',
            callback: () => {
              that.goBack(res);
            },
          });
        }
      },
    },
    // 监听属性
    watch: {},
    // 计算属性
    computed: {},
  };
</script>
<style lang="scss" scoped></style>
