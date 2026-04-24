module.exports = {
  /**
   * 修改数据
   * @url admin/design/component/sys/update 前端调用的url参数地址
   * data 请求参数 说明
   * res 返回参数说明
   * @param {Number} code 错误码，0表示成功
   * @param {String} msg 详细信息
   */
  main: async (event) => {
    let { data = {}, userInfo, util, filterResponse, originalParam } = event;
    let { customUtil, uniID, config, pubFun, vk, db, _ } = util;
    let { _id, key, name, icon, category, isDynamic, props, schema, sort = 0, status = 1 } = data;
    let res = { code: 0, msg: "更新成功" };

    // 验证规则开始 -----------------------------------------------------------
    const formRules = require("../util/formRules.js");
    let formRulesRes = await formRules.update(event);
    if (formRulesRes.code !== 0) {
      // 表单验证未通过
      return formRulesRes;
    }
    // 表单验证通过，下面写自己的业务逻辑

    // 业务逻辑开始-----------------------------------------------------------
    const dbName = "vk-design-components";

    const updateCount = await vk.baseDao.updateById({
      dbName,
      id: _id,
      dataJson: {
        key,
        name,
        icon,
        category,
        isDynamic,
        props,
        schema,
        sort,
        status,
      },
    });

    if (updateCount === 0) {
      return { code: -1, msg: "更新失败" };
    }

    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
};
