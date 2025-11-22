"use strict";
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
  getComponentsList: async function (data) {
    let res = { code: 0, msg: "" };
    const { name, ids } = data;

    let andArr = [];

    if (name) {
      andArr.push({ name: _.eq(name) });
    }
    if (ids) {
      andArr.push({ id: _.in(ids) });
    }

    res.list = await vk.baseDao.selects({
      dbName: "vk-components-dynamic",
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
      msg: "",
    };
    res.data = {
      list: [
        {
          iconPath: "home",
          selectedIconPath: "home-fill",
          text: "首页",
          pagePath: "/pages/index/index", // 1.5.6新增，路径需要以"/"开头
        },
        {
          iconPath: "vk-icon-news",
          selectedIconPath: "vk-icon-news_fill_light",
          text: "新闻",
          pagePath: "/pages/article/index/index", // 1.5.6新增，路径需要以"/"开头
        },
        {
          iconPath: "vk-icon-circle",
          selectedIconPath: "vk-icon-circlefill",
          text: "活动",
          pagePath: "/pages/index/main", // 1.5.6新增，路径需要以"/"开头
        },
        {
          iconPath: "vk-icon-cart",
          selectedIconPath: "vk-icon-cartfill",
          text: "购物车",
          pagePath: "/pages/order/cart/cart", // 1.5.6新增，路径需要以"/"开头
        },
        {
          iconPath: "vk-icon-my",
          selectedIconPath: "vk-icon-myfill",
          text: "我的",
          pagePath: "/pages/index/mine", // 1.5.6新增，路径需要以"/"开头
        },
      ],
      bgColor: "#fff",
      // height:"50",
      iconSize: 40,
      midButtonSize: 90,
      midButton: false,
      activeColor: "#E95D58",
      inactiveColor: "#606266",
    };

    return res;
  },
  /**
   * 获取列表
   * @url client/pub.getComponentsList.getList 前端调用的url参数地址
   */
  getList: async function (data) {
    let res = { code: 0, msg: "" };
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
    let res = { code: 0, msg: "" };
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
    let res = { code: 0, msg: "" };
    let { uid } = this.getClientInfo(); // 获取客户端信息
    // 业务逻辑开始-----------------------------------------------------------
    res = await vk.baseDao.selects({
      dbName: "opendb-city-china",
      pageIndex: 1,
      pageSize: -1,
      whereJson: {
        parent_code: null,
      },
      sortArr: [{ name: "code", type: "asc" }],
      // 树状结构参数
      treeProps: {
        id: "code",
        parent_id: "parent_code",
        children: "children",
        level: 3,
      },
    });
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
  getMchInfo: async function (data) {
    let res = { code: 0, msg: "" };
    let { uid } = this.getClientInfo(); // 获取客户端信息
    // 业务逻辑开始-----------------------------------------------------------

    res.mchInfo = {};
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
};

module.exports = cloudObject;
