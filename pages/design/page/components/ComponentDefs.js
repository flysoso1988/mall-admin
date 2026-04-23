export const componentDefs = [
  {
    type: 'text',
    label: '文本',
    icon: 'el-icon-document',
    category: 'basic',
    isDynamic: false,
    defaultProps: {
      content: '请输入文本',
      fontSize: 14,
      color: '#333333',
      textAlign: 'left',
      bold: false,
    },
    propsConfig: [
      { key: 'content', label: '文本内容', type: 'textarea' },
      { key: 'fontSize', label: '字体大小', type: 'number' },
      { key: 'color', label: '文字颜色', type: 'color' },
      { key: 'textAlign', label: '对齐方式', type: 'select', options: [{ label: '左对齐', value: 'left' }, { label: '居中', value: 'center' }, { label: '右对齐', value: 'right' }] },
      { key: 'bold', label: '加粗', type: 'switch' },
    ],
    schema: {
      tag: 'div',
      class: ['canvas-render'],
      style: {
        fontSize: '${fontSize}px',
        color: '${color}',
        textAlign: '${textAlign}',
        fontWeight: '${bold ? \'bold\' : \'normal\'}',
      },
      children: [
        { type: 'text', bind: 'content' },
      ],
    },
  },
  {
    type: 'image',
    label: '图片',
    icon: 'el-icon-picture',
    category: 'basic',
    isDynamic: false,
    defaultProps: {
      src: '',
      width: '100%',
      height: '200px',
      borderRadius: '0',
    },
    propsConfig: [
      { key: 'src', label: '图片地址', type: 'text' },
      { key: 'width', label: '宽度', type: 'text' },
      { key: 'height', label: '高度', type: 'text' },
      { key: 'borderRadius', label: '圆角', type: 'text' },
    ],
    schema: {
      tag: 'div',
      class: ['canvas-render'],
      style: {
        width: '${width}',
        height: '${height}',
        borderRadius: '${borderRadius}',
        overflow: 'hidden',
      },
      if: 'src',
      children: [
        { tag: 'img', attrs: { src: '${src}' }, style: { width: '100%', height: '100%', display: 'block' } },
      ],
    },
    placeholderSchema: {
      tag: 'div',
      class: ['canvas-render', 'image-placeholder'],
      children: [
        { tag: 'i', class: ['el-icon-picture'] },
        { tag: 'span', children: [{ type: 'text', bind: '暂无图片' }] },
      ],
    },
  },
  {
    type: 'button',
    label: '按钮',
    icon: 'el-icon-circle-plus',
    category: 'basic',
    isDynamic: false,
    defaultProps: {
      text: '按钮',
      bgColor: '#409EFF',
      textColor: '#ffffff',
      width: '120px',
      height: '40px',
      borderRadius: '4px',
    },
    propsConfig: [
      { key: 'text', label: '按钮文字', type: 'text' },
      { key: 'bgColor', label: '背景颜色', type: 'color' },
      { key: 'textColor', label: '文字颜色', type: 'color' },
      { key: 'width', label: '宽度', type: 'text' },
      { key: 'height', label: '高度', type: 'text' },
      { key: 'borderRadius', label: '圆角', type: 'text' },
    ],
    schema: {
      tag: 'div',
      class: ['canvas-render'],
      children: [
        {
          tag: 'button',
          style: {
            width: '${width}',
            height: '${height}',
            backgroundColor: '${bgColor}',
            color: '${textColor}',
            borderRadius: '${borderRadius}',
            border: 'none',
            cursor: 'pointer',
          },
          children: [
            { type: 'text', bind: 'text' },
          ],
        },
      ],
    },
  },
  {
    type: 'swiper',
    label: '轮播',
    icon: 'el-icon-picture-outline',
    category: 'basic',
    isDynamic: false,
    defaultProps: {
      images: [],
      autoplay: true,
      interval: 3000,
      indicatorDots: true,
    },
    propsConfig: [
      { key: 'images', label: '图片列表(JSON)', type: 'array' },
      { key: 'autoplay', label: '自动播放', type: 'switch' },
      { key: 'interval', label: '间隔时间(ms)', type: 'number' },
      { key: 'indicatorDots', label: '显示指示器', type: 'switch' },
    ],
    schema: {
      tag: 'div',
      class: ['canvas-render', 'swiper-box'],
      if: 'images && images.length > 0',
      children: [
        {
          tag: 'div',
          class: ['swiper-item'],
          repeat: '${images}',
          children: [
            { tag: 'img', attrs: { src: '${item.src}' } },
          ],
        },
      ],
    },
    placeholderSchema: {
      tag: 'div',
      class: ['canvas-render', 'swiper-placeholder'],
      children: [
        { tag: 'i', class: ['el-icon-picture-outline'] },
        { tag: 'span', children: [{ type: 'text', bind: '请添加轮播图片' }] },
      ],
    },
  },
  {
    type: 'goodsCard',
    label: '商品卡片',
    icon: 'el-icon-goods',
    category: 'basic',
    isDynamic: false,
    defaultProps: {
      image: '',
      title: '商品标题',
      price: 0,
      originalPrice: 0,
    },
    propsConfig: [
      { key: 'image', label: '商品图片', type: 'text' },
      { key: 'title', label: '商品标题', type: 'text' },
      { key: 'price', label: '现价', type: 'number' },
      { key: 'originalPrice', label: '原价', type: 'number' },
    ],
    schema: {
      tag: 'div',
      class: ['canvas-render', 'goods-card'],
      children: [
        {
          tag: 'img',
          if: 'image',
          attrs: { src: '${image}' },
          class: ['goods-image'],
        },
        {
          tag: 'div',
          if: '!image',
          class: ['goods-image-placeholder'],
          children: [
            { tag: 'i', class: ['el-icon-goods'] },
          ],
        },
        {
          tag: 'div',
          class: ['goods-info'],
          children: [
            {
              tag: 'div',
              class: ['goods-title'],
              children: [{ type: 'text', bind: 'title' }],
            },
            {
              tag: 'div',
              class: ['goods-price'],
              children: [
                {
                  tag: 'span',
                  class: ['price'],
                  children: [{ type: 'text', bind: '"￥" + price' }],
                },
                {
                  tag: 'span',
                  if: 'originalPrice > 0',
                  class: ['original-price'],
                  children: [{ type: 'text', bind: '"￥" + originalPrice' }],
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    type: 'goodsList',
    label: '商品列表',
    icon: 'el-icon-goods',
    category: 'product',
    isDynamic: true,
    defaultProps: {
      api: 'admin/goods/getList',
      params: { pageSize: 10 },
      listKey: 'list',
      itemStyle: { width: '50%' },
    },
    propsConfig: [
      { key: 'api', label: '数据接口', type: 'text' },
      { key: 'params', label: '请求参数', type: 'object' },
      { key: 'listKey', label: '列表字段名', type: 'text' },
      { key: 'itemStyle', label: '列表项样式', type: 'object' },
    ],
    schema: {
      tag: 'div',
      class: ['canvas-render', 'goods-list'],
      children: [
        {
          tag: 'div',
          class: ['goods-item'],
          style: '${itemStyle}',
          repeat: '${list}',
          children: [
            {
              tag: 'img',
              attrs: { src: '${item.image}' },
              class: ['goods-image'],
              if: 'item.image',
            },
            {
              tag: 'div',
              class: ['goods-info'],
              children: [
                { tag: 'div', class: ['goods-title'], children: [{ type: 'text', bind: 'item.title' }] },
                { tag: 'div', class: ['goods-price'], children: [{ type: 'text', bind: '"￥" + item.price' }] },
              ],
            },
          ],
        },
      ],
    },
  },
];
