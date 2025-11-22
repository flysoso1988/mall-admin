module.exports = {
  /**
   * 添加单条数据
   * @url admin/design/component/sys/add 前端调用的url参数地址
   * data 请求参数 说明
   * res 返回参数说明
   * @param {Number} code 错误码，0表示成功
   * @param {String} msg 详细信息
   */
  main: async (event) => {
    let { data = {}, userInfo, util, filterResponse, originalParam } = event;
    let { customUtil, uniID, config, pubFun, vk, db, _ } = util;
    let { key, name, type, icon, template, style, config: componentConfig, defaultProps, props, sort = 0, status = 1 } = data;
    let res = { code: 0, msg: "添加成功" };
    // 业务逻辑开始-----------------------------------------------------------

    // 验证规则开始 -----------------------------------------------------------
    const formRules = require("../util/formRules.js");
    let formRulesRes = await formRules.add(event);
    if (formRulesRes.code !== 0) {
      // 表单验证未通过
      return formRulesRes;
    }
    // 表单验证通过，下面写自己的业务逻辑

    // 检查组件是否重复
    const dbName = "vk-design-components";

    const count = await vk.baseDao.count({
      dbName,
      whereJson: _.or([{ key: key }, { name: name }]),
    });

    if (count > 0) {
      return { code: -1, msg: "组件标识或名称已存在" };
    }

    // 添加组件
    res.id = await vk.baseDao.add({
      dbName,
      dataJson: {
        key,
        name,
        type,
        icon,
        template,
        style,
        config: componentConfig,
        defaultProps,
        props, // 保持向后兼容
        sort,
        status,
      },
    });

    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
};
