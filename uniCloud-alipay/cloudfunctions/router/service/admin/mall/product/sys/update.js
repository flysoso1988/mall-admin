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
    let {
      _id,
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
      total_sell_count,
      initial_sell_count,
      comment_count,
      view_count,
      real_sell_count,
      content,
      sort,
      cart_rule,
      limit_buy_rule,
      integral_rule,
      status,
    } = data;
    // 这里需要把 params1 params2 params3 改成你数据库里允许用户添加的字段
    if (vk.pubfn.isNullOne(_id)) {
      return { code: -1, msg: "参数错误" };
    }

    const transaction = await vk.baseDao.startTransaction();
    try {
      const updateRes = await vk.baseDao.updateById({
        db: transaction,
        dbName: "vk-mall-product",
        id: _id,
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
          spec_list,
          total_sell_count,
          initial_sell_count,
          comment_count,
          view_count,
          real_sell_count,
          content,
          sort,
          cart_rule,
          limit_buy_rule,
          integral_rule,
          status,
          update_time: Date.now(),
        },
      });

      if (!updateRes) {
        await transaction.rollback();
        return {
          code: -1,
          msg: "数据更新失败",
        };
      }

      for (let i = 0; i < sku_list.length; i++) {
        let item = sku_list[i];
        sku_list[i]["sku_name"] = item.sku_name_arr.join(" / ");
		sku_list[i]["name"] = name;
        sku_list[i]["product_id"] = _id;
      }

	  const addRes = await vk.baseDao.adds({
		db: transaction,
		dbName:"vk-mall-product-sku",
		dataJson:sku_list,
	  })

	  if(!addRes) {
		await transaction.rollback();
		return {
			code:-1,
			msg:"数据更新失败",
		}
	  }

	  const delRes = await vk.baseDao.del({
		dbName:"vk-mall-product-sku",
		whereJson:{
			product_id:_id,
		}
	  })

	  await transaction.commit();

    } catch (err) {
		console.log(err)
		await transaction.rollback();
		return {
			code:-1,
			msg:"数据更新失败",
		}
	}
    // 业务逻辑结束-----------------------------------------------------------
    return res;
  },
};
