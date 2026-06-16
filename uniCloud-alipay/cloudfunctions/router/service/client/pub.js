'use strict';
var vk = uniCloud.vk; // 全局vk实例
// 涉及的表名
const dbName = {
  //test: "vk-test", // 测试表
};

var db = uniCloud.database(); // 全局数据库引用
var _ = db.command; // 数据库操作符
var $ = _.aggregate; // 聚合查询操作符
/**
 * 权限注意：访问以下链接查看
 * 文档地址：https://vkdoc.fsq.pub/client/uniCloud/cloudfunctions/cloudObject.html#内置权限
 */
var cloudObject = {
  isCloudObject: true, // 标记为云对象模式
  /**
   * 请求前处理，主要用于调用方法之前进行预处理，一般用于拦截器、统一的身份验证、参数校验、定义全局对象等。
   * 文档地址：https://vkdoc.fsq.pub/client/uniCloud/cloudfunctions/cloudObject.html#before-预处理
   */
  _before: async function () {
    vk = uniCloud.vk; // 将vk定义为全局对象
    // let { customUtil, uniID, config, pubFun } = this.getUtil(); // 获取工具包
  },
  /**
   * 请求后处理，主要用于处理本次调用方法的返回结果或者抛出的错误
   * 文档地址：https://vkdoc.fsq.pub/client/uniCloud/cloudfunctions/cloudObject.html#after-后处理
   */
  _after: async function (options) {
    let { err, res } = options;
    if (err) {
      return; // 如果方法抛出错误，直接return;不处理
    }
    return res;
  },
  getHome: async function (data) {
    let res = { code: 0, msg: '' };
    res.data = {
      title: '商城首页',
      backgroundColor: '#f5f5f9',
      components: [
        {
          type: 'search',
          params: {
            placeholder: '搜索',
            backgroundColor: '#fff',
            borderRadius: '20px',
            padding: '10px 15px',
            margin: '0 15px',
            style: {
              backgroundColor: '#fff',
              padding: '24rpx 32rpx 34rpx',
            },
          },
          data: {},
        },
        {
          type: 'swiper',
          params: {
            height: '300rpx',
            autoplay: true,
            interval: 3000,
            borderRadius: '0',
            style: {
              backgroundColor: '#fff',
              padding: '0 32rpx 34rpx',
            },
          },
          data: [
            {
              image: 'https://wot-ui.cn/assets/panda.jpg',
              link: '',
            },
            {
              image: 'https://wot-ui.cn/assets/panda.jpg',
              link: '',
            },
            {
              image: 'https://wot-ui.cn/assets/panda.jpg',
              link: '',
            },
          ],
        },
        {
          id: 'grid',
          type: 'grid',
          params: {
            column: 5,
            clickable: true,
            style: {
              backgroundColor: '#fff',
              padding: '0 0 34rpx',
              marginBottom: '20rpx',
            },
          },
          data: [
            {
              icon: 'picture',
              text: '文字',
              link: '',
            },
            {
              icon: 'picture',
              text: '文字',
              link: '',
            },
            {
              icon: 'picture',
              text: '文字',
              link: '',
            },
            {
              icon: 'picture',
              text: '文字',
              link: '',
            },
            {
              icon: 'picture',
              text: '文字',
              link: '',
            },
            {
              icon: 'picture',
              text: '文字',
              link: '',
            },
            {
              icon: 'picture',
              text: '文字',
              link: '',
            },
            {
              icon: 'picture',
              text: '文字',
              link: '',
            },
            {
              icon: 'picture',
              text: '文字',
              link: '',
            },
            {
              icon: 'picture',
              text: '文字',
              link: '',
            },
          ],
        },
        {
          id: 'product',
          type: 'product',
          params: {
            column: 2,
          },
          data: [
            {
              _id: '693b84262d6bd8d79cab97be',
              _add_time: 1754188496746,
              _add_time_str: '2025-08-03 10:34:56',
              barcode: '122123',
              cart_rule: { min: 1, max: 100000, step: 1, step_strictly: false },
              category_ids: ['677110d46c4ec755c3de0013'],
              comment_count: 0,
              cover: 'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
              freight_type: 1,
              group_ids: ['map[$oid:67421121149854f45bad5b5b]'],
              images: [
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
              ],
              initial_sell_count: 444,
              integral_rule: { fixed_value: '', is_fixed_calc: false, is_calc: false, is_level_k: true, proportion_value: '' },
              limit_buy_rule: { every_day_limit_num: 0, activity_limit_num: 0, limit_time: [] },
              name: '士大夫首发式',
              point: '啊沙发上',
              price_type: 0,
              procode: '242423',
              real_sell_count: 0,
              service_ids: ['676d5220d3d3a9851296686b', '676d5244f0f91cb3a30b5bdd'],
              sort: 1,
              spec_list: [
                { name: '颜色', list: [{ name: '红色' }, { name: '黄色' }, { name: '绿色' }] },
                { name: '尺码', list: [{ name: 'L' }, { name: 'XL' }] },
              ],
              status: 1,
              total_sell_count: 0,
              update_time: 1765765914929,
              view_count: 0,
            },
            {
              _id: '693f5fa87c280e407b2ba784',
              _add_time: 1765760935267,
              _add_time_str: '2025-12-15 09:08:55',
              barcode: '不不不',
              cart_rule: { max: 100000, min: 1, step: 1, step_strictly: false },
              category_ids: ['67710bd42fe5bae637fb8069'],
              comment_count: 0,
              cover: 'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2024/12/21/85954201-77393192-a4d56cb79638d4cdefb2b147760dd684.jpg',
              freight_type: 1,
              group_ids: ['map[$oid:67421121149854f45bad5b5b]'],
              images: [
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2024/12/21/85954201-77393192-a4d56cb79638d4cdefb2b147760dd684.jpg',
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2024/12/21/85954201-77393192-a4d56cb79638d4cdefb2b147760dd684.jpg',
              ],
              initial_sell_count: 0,
              integral_rule: { fixed_value: '', is_calc: false, is_fixed_calc: false, is_level_k: true, proportion_value: '' },
              limit_buy_rule: { activity_limit_num: 0, every_day_limit_num: 0, limit_time: [] },
              name: '测试1',
              point: '测试',
              price_type: 0,
              procode: '啊啊啊',
              real_sell_count: 0,
              service_ids: ['676d5244f0f91cb3a30b5bdd', '676d52404f87b21f7cff7ba2'],
              sort: 2,
              spec_list: [{ list: [{ name: '默认' }], name: '默认' }],
              status: 1,
              total_sell_count: 0,
              update_time: 1765765951539,
              view_count: 0,
            },
            {
              _id: '693f602614caa75d72eb2700',
              _add_time: 1765761061492,
              _add_time_str: '2025-12-15 09:11:01',
              barcode: 'bbbbb',
              cart_rule: { max: 100000, min: 1, step: 1, step_strictly: false },
              category_ids: ['677112ca0f88ddd2f86e1238'],
              comment_count: 0,
              cover: 'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2024/12/22/97816825-95946422-2b73866f93b39f76fe900a5e08237851cc68d25c28d799kDtrNB_fw1200.png',
              freight_type: 1,
              group_ids: ['map[$oid:67421156c3b5c9b7d2c41793]'],
              images: ['https://env-00jxhkg5oec5.normal.cloudstatic.cn/2024/12/22/97816825-95946422-2b73866f93b39f76fe900a5e08237851cc68d25c28d799kDtrNB_fw1200.png'],
              initial_sell_count: 0,
              integral_rule: { fixed_value: '', is_calc: false, is_fixed_calc: false, is_level_k: true, proportion_value: '' },
              limit_buy_rule: { activity_limit_num: 0, every_day_limit_num: 0, limit_time: [] },
              name: '测试2',
              point: '测试2',
              price_type: 0,
              procode: 'aaaa',
              real_sell_count: 0,
              service_ids: ['676d5244f0f91cb3a30b5bdd', '676d523dbb861798f11b9c9e'],
              sort: 3,
              spec_list: [{ list: [{ name: '默认' }], name: '默认' }],
              status: 1,
              total_sell_count: 0,
              update_time: 1765765972990,
              view_count: 0,
            },
            {
              _id: '693f740a9f151a19a6704281',
              _add_time: 1765766153628,
              _add_time_str: '2025-12-15 10:35:53',
              barcode: '122123',
              cart_rule: { max: 100000, min: 1, step: 1, step_strictly: false },
              category_ids: ['677110d46c4ec755c3de0013'],
              comment_count: 0,
              cover: 'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
              freight_type: 1,
              group_ids: ['map[$oid:67421121149854f45bad5b5b]'],
              images: [
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
              ],
              initial_sell_count: 0,
              integral_rule: { fixed_value: '', is_calc: false, is_fixed_calc: false, is_level_k: true, proportion_value: '' },
              limit_buy_rule: { activity_limit_num: 0, every_day_limit_num: 0, limit_time: [] },
              name: '士大夫首发式-copy',
              point: '啊沙发上',
              price_type: 0,
              procode: '242423',
              real_sell_count: 0,
              service_ids: ['676d5220d3d3a9851296686b', '676d5244f0f91cb3a30b5bdd'],
              sort: 8,
              spec_list: [
                { list: [{ name: '红色' }, { name: '黄色' }, { name: '绿色' }], name: '颜色' },
                { list: [{ name: 'L' }, { name: 'XL' }], name: '尺码' },
              ],
              status: 1,
              total_sell_count: 0,
              update_time: 1765766153628,
              view_count: 0,
            },
            {
              _id: '693f7f6e7b64db8e755902aa',
              _add_time: 1765769068996,
              _add_time_str: '2025-12-15 11:24:28',
              barcode: '122123',
              cart_rule: { max: 100000, min: 1, step: 1, step_strictly: false },
              category_ids: ['677110d46c4ec755c3de0013'],
              comment_count: 0,
              cover: 'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
              freight_type: 1,
              group_ids: ['map[$oid:67421121149854f45bad5b5b]'],
              images: [
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
                'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
              ],
              initial_sell_count: 0,
              integral_rule: { fixed_value: '', is_calc: false, is_fixed_calc: false, is_level_k: true, proportion_value: '' },
              limit_buy_rule: { activity_limit_num: 0, every_day_limit_num: 0, limit_time: [] },
              name: '士大夫首发式-copy',
              point: '啊沙发上',
              price_type: 0,
              procode: '242423',
              real_sell_count: 0,
              service_ids: ['676d5220d3d3a9851296686b', '676d5244f0f91cb3a30b5bdd'],
              sort: 1,
              spec_list: [
                { list: [{ name: '红色' }, { name: '黄色' }, { name: '绿色' }], name: '颜色' },
                { list: [{ name: 'L' }, { name: 'XL' }], name: '尺码' },
              ],
              status: 1,
              total_sell_count: 0,
              update_time: 1765769068996,
              view_count: 0,
            },
            {
              _id: '693f6351cbe5c88a55158102',
              _add_time: 1765761872224,
              _add_time_str: '2025-12-15 09:24:32',
              cart_rule: { max: 100000, min: 1, step: 1, step_strictly: false },
              comment_count: 0,
              cover: 'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
              freight_type: 1,
              group_ids: [],
              images: [],
              initial_sell_count: 0,
              integral_rule: { fixed_value: '', is_calc: false, is_fixed_calc: false, is_level_k: true, proportion_value: '' },
              limit_buy_rule: { activity_limit_num: 0, every_day_limit_num: 0, limit_time: [] },
              name: '测试5',
              price_type: 0,
              real_sell_count: 0,
              service_ids: [],
              sort: 6,
              spec_list: [{ list: [{ name: '默认' }], name: '默认' }],
              status: 1,
              total_sell_count: 0,
              update_time: 1765769456951,
              view_count: 0,
            },
            {
              _id: '693f641a761cdece338ac75a',
              _add_time: 1765762073271,
              _add_time_str: '2025-12-15 09:27:53',
              cart_rule: { max: 100000, min: 1, step: 1, step_strictly: false },
              comment_count: 0,
              cover: 'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2025/07/28/58166830-95615459-O1CN01qv1s5j2L70GIX2m4j_2207507929644.jpg',
              freight_type: 1,
              group_ids: [],
              images: [],
              initial_sell_count: 0,
              integral_rule: { fixed_value: '', is_calc: false, is_fixed_calc: false, is_level_k: true, proportion_value: '' },
              limit_buy_rule: { activity_limit_num: 0, every_day_limit_num: 0, limit_time: [] },
              name: '测试6',
              price_type: 0,
              real_sell_count: 0,
              service_ids: [],
              sort: 7,
              spec_list: [{ list: [{ name: '红色' }, { name: '白色' }, { name: '蓝色' }], name: '颜色' }],
              status: 1,
              total_sell_count: 0,
              update_time: 1765765609402,
              view_count: 0,
            },
            {
              _id: '693f618da6c61b2206b8c29a',
              _add_time: 1765761420374,
              _add_time_str: '2025-12-15 09:17:00',
              barcode: 'ccc',
              cart_rule: { max: 100000, min: 1, step: 1, step_strictly: false },
              category_ids: ['677110d46c4ec755c3de0013'],
              comment_count: 0,
              cover: 'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2024/12/21/85954201-77393192-a4d56cb79638d4cdefb2b147760dd684.jpg',
              freight_type: 1,
              group_ids: ['map[$oid:67421121149854f45bad5b5b]'],
              images: ['https://env-00jxhkg5oec5.normal.cloudstatic.cn/2024/12/21/85954201-77393192-a4d56cb79638d4cdefb2b147760dd684.jpg'],
              initial_sell_count: 0,
              integral_rule: { fixed_value: '', is_calc: false, is_fixed_calc: false, is_level_k: true, proportion_value: '' },
              limit_buy_rule: { activity_limit_num: 0, every_day_limit_num: 0, limit_time: [] },
              name: '测试3',
              point: '测试3',
              price_type: 0,
              procode: 'ccc',
              real_sell_count: 0,
              service_ids: ['676d5244f0f91cb3a30b5bdd', '676d5220d3d3a9851296686b', '676d523848ba38e12bcb825b'],
              sort: 4,
              spec_list: [{ list: [{ name: '默认' }], name: '默认' }],
              status: 1,
              total_sell_count: 0,
              update_time: 1765765993924,
              view_count: 0,
            },
            {
              _id: '693f622a6e82682bc2d7ea4e',
              _add_time: 1765761577186,
              _add_time_str: '2025-12-15 09:19:37',
              cart_rule: { max: 100000, min: 1, step: 1, step_strictly: false },
              comment_count: 0,
              cover: 'https://env-00jxhkg5oec5.normal.cloudstatic.cn/2024/12/21/85954201-77393192-a4d56cb79638d4cdefb2b147760dd684.jpg',
              freight_type: 1,
              group_ids: [],
              images: ['https://env-00jxhkg5oec5.normal.cloudstatic.cn/2024/12/21/85954201-77393192-a4d56cb79638d4cdefb2b147760dd684.jpg'],
              initial_sell_count: 0,
              integral_rule: { fixed_value: '', is_calc: false, is_fixed_calc: false, is_level_k: true, proportion_value: '' },
              limit_buy_rule: { activity_limit_num: 0, every_day_limit_num: 0, limit_time: [] },
              name: '测试4',
              price_type: 0,
              real_sell_count: 0,
              service_ids: [],
              sort: 5,
              spec_list: [{ list: [{ name: '默认' }], name: '默认' }],
              status: 1,
              total_sell_count: 0,
              update_time: 1765846858204,
              view_count: 0,
              category_ids: ['677112ca0f88ddd2f86e1238'],
            },
          ],
        },
        {
          id: 'tabs',
          type: 'tabs',
          params: {
            active: 0,
          },
          data: [
            { id: '001', name: '标签1' },
            { id: '002', name: '标签2' },
          ],
        },
      ],
    };

    return res;
  },
  getComponentsList: async function (data) {
    let res = { code: 0, msg: '' };
    const { name, ids } = data;

    let andArr = [];

    if (name) {
      andArr.push({ name: _.eq(name) });
    }
    if (ids) {
      andArr.push({ id: _.in(ids) });
    }

    res.list = await vk.baseDao.selects({
      dbName: 'vk-components-dynamic',
      pageIndex: 1,
      pageSize: -1,
      getMain: true,
      whereJson: _.and(andArr),
    });

    return res;
  },
  getTabbar: async function (data) {
    let res = {
      code: 0,
      msg: '',
    };
    res.data = {
      list: [
        {
          iconPath: 'home',
          selectedIconPath: 'home-fill',
          text: '首页',
          pagePath: '/pages/index/index', // 1.5.6新增，路径需要以"/"开头
        },
        {
          iconPath: 'vk-icon-news',
          selectedIconPath: 'vk-icon-news_fill_light',
          text: '新闻',
          pagePath: '/pages/article/index/index', // 1.5.6新增，路径需要以"/"开头
        },
        {
          iconPath: 'vk-icon-circle',
          selectedIconPath: 'vk-icon-circlefill',
          text: '活动',
          pagePath: '/pages/index/main', // 1.5.6新增，路径需要以"/"开头
        },
        {
          iconPath: 'vk-icon-cart',
          selectedIconPath: 'vk-icon-cartfill',
          text: '购物车',
          pagePath: '/pages/order/cart/cart', // 1.5.6新增，路径需要以"/"开头
        },
        {
          iconPath: 'vk-icon-my',
          selectedIconPath: 'vk-icon-myfill',
          text: '我的',
          pagePath: '/pages/index/mine', // 1.5.6新增，路径需要以"/"开头
        },
      ],
      bgColor: '#fff',
      // height:"50",
      iconSize: 40,
      midButtonSize: 90,
      midButton: false,
      activeColor: '#E95D58',
      inactiveColor: '#606266',
    };

    return res;
  },
  /**
   * 获取列表
   * @url client/pub.getComponentsList.getList 前端调用的url参数地址
   */
  getList: async function (data) {
    let res = { code: 0, msg: '' };
    let { uid } = this.getClientInfo(); // 获取客户端信息
    // 业务逻辑开始-----------------------------------------------------------

    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
  /**
   * 模板函数
   * @url client/pub.getComponentsList.test 前端调用的url参数地址
   */
  test: async function (data) {
    let res = { code: 0, msg: '' };
    let { uid } = this.getClientInfo(); // 获取客户端信息
    // 业务逻辑开始-----------------------------------------------------------

    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
  /**
   * 模板函数
   * @url client/pub.getComponentsList.test 前端调用的url参数地址
   */
  getRegion: async function (data) {
    let res = { code: 0, msg: '' };
    let { uid } = this.getClientInfo(); // 获取客户端信息
    // 业务逻辑开始-----------------------------------------------------------
    res = await vk.baseDao.selects({
      dbName: 'opendb-city-china',
      pageIndex: 1,
      pageSize: -1,
      whereJson: {
        parent_code: null,
      },
      sortArr: [{ name: 'code', type: 'asc' }],
      // 树状结构参数
      treeProps: {
        id: 'code',
        parent_id: 'parent_code',
        children: 'children',
        level: 3,
      },
    });
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
  getMchInfo: async function (data) {
    let res = { code: 0, msg: '' };
    let { uid } = this.getClientInfo(); // 获取客户端信息
    // 业务逻辑开始-----------------------------------------------------------

    res.mchInfo = {};
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
};

module.exports = cloudObject;
