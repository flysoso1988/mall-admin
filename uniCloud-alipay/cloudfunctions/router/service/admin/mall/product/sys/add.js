module.exports = {
  /**
   * 添加单条数据
   * @url admin/kong/sys/add 前端调用的url参数地址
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
    let {
      name,
      cover,
      images,
      video,
      point,
      category_ids,
      group_ids,
      service_ids,
      procode,
      barcode,
      price_type,
      freight_type,
      freight_ids,
      spec_list,
      sku_list,
      content,
      total_sell_count,
      initial_sell_count,
      comment_count,
      view_count,
      real_sell_count,
      sort,
      cart_rule,
      limit_buy_rule,
      integral_rule,
      status,
    } = data;

    const transaction = await vk.baseDao.startTransaction();
    try {
      res.id = await vk.baseDao.add({
        db: transaction,
        dbName: "vk-mall-product",
        dataJson: {
          name,
          cover,
          images,
          video,
          point,
          category_ids,
          group_ids,
          service_ids,
          procode,
          barcode,
          price_type,
          freight_type,
          freight_ids,
          content,
          spec_list,
          total_sell_count,
          initial_sell_count,
          comment_count,
          view_count,
          real_sell_count,
          sort,
          cart_rule,
          limit_buy_rule,
          integral_rule,
          status,
          update_time: Date.now(),
        },
      });

      for (let i = 0; i < sku_list.length; i++) {
        let item = sku_list[i];
        sku_list[i]["sku_name"] = item.sku_name_arr.join(" / ");
        sku_list[i]["name"] = name;
        sku_list[i]["product_id"] = res.id;
      }
      await vk.baseDao.adds({
        db: transaction,
        dbName: "vk-mall-product-sku",
        dataJson: sku_list,
      });
      await transaction.commit();
    } catch (err) {
      // 事务回滚
      await transaction.rollback();
      console.error(`transaction error`, err);
      return {
        code: -1,
        msg: "数据库写入异常,事务已回滚",
        err: {
          message: err.message,
          stack: err.stack,
        },
      };
    }
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
};
