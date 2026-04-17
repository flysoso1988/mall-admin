module.exports = {
  /**
   * 获取页面设计数据
   * @url admin/design/page/sys/getInfo 前端调用的url参数地址
   * data 请求参数 说明
   * @param {String} _id 页面ID
   * res 返回参数说明
   * @param {Number} code 错误码，0表示成功
   * @param {String} msg 详细信息
   * @param {Object} data 页面数据
   */
  main: async (event) => {
    let { data = {}, userInfo, util, filterResponse, originalParam } = event;
    let { customUtil, uniID, config, pubFun, vk, db, _ } = util;
    let { uid,id } = data;
    let res = { code: 0, msg: '' };
    // 业务逻辑开始-----------------------------------------------------------
    // 验证页面ID是否存在
    if (!id) return {code: -1,msg: '页面ID不能为空'};
    const dbName = "vk-design-page";
    // 查询页面数据
    res.data = await vk.baseDao.findById({
        dbName: "vk-design-page",
        id: id,
        fieldJson: {
          title: true,
          components: true,
          backgroundColor: true,
          backgroundImage: true,
          forceLogin: true,
          needPay: true,
          splashAd: true,
        }
    });
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  }
} 