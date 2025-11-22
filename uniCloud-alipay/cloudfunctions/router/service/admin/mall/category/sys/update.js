module.exports = {
  /**
   * 修改数据
   * @url admin/kong/sys/update 前端调用的url参数地址
   * data 请求参数 说明
   * res 返回参数说明
   * @param {Number} code 错误码，0表示成功
   * @param {String} msg 详细信息
   */
  main: async (event) => {
    let { data = {}, userInfo, util, filterResponse, originalParam } = event;
    let { customUtil, uniID, config, pubFun, vk, db, _ } = util;
    let { uid } = data;
    let res = { code: 0, msg: "ok" };
    // 业务逻辑开始-----------------------------------------------------------
    let { _id, parent_id = "", name, cover = "", sort = 100, status = 1 } = data;
    // 这里需要把 params1 params2 params3 改成你数据库里允许用户添加的字段
    if (vk.pubfn.isNull(_id)) {
      return { code: -1, msg: "参数错误" };
    }

    const formRules = require("../util/formRules");
    // 开始进行验证
    let formRulesRes = await formRules.update(data);
    if (formRulesRes.code !== 0) {
      // 表单验证未通过
      return formRulesRes;
    }
    // 表单验证通过，下面写自己的业务逻辑

    let dbName = "vk-mall-category";
    await vk.baseDao.updateById({
      dbName,
      id: _id,
      dataJson: { parent_id, name, cover, sort, status },
    });
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
};
