function resolveValue(str, props) {
  if (typeof str !== 'string') return str;
  return str.replace(/\$\{([^}]+)\}/g, (_, expr) => {
    try {
      const fn = new Function('props', `with(props) { return ${expr}; }`);
      return fn(props);
    } catch {
      return str;
    }
  });
}

function parseClass(cls, props) {
  if (Array.isArray(cls)) {
    return cls.map(c => parseClass(c, props)).flat();
  }
  if (typeof cls === 'object') {
    const result = [];
    for (const [key, val] of Object.entries(cls)) {
      try {
        const fn = new Function('props', `with(props) { return ${val}; }`);
        if (fn(props)) result.push(key);
      } catch {}
    }
    return result;
  }
  return typeof cls === 'string' ? resolveValue(cls, props) : cls;
}

function parseStyle(style, props) {
  if (!style) return {};
  const result = {};
  for (const [key, val] of Object.entries(style)) {
    result[key] = typeof val === 'string' ? resolveValue(val, props) : val;
  }
  return result;
}

function parseAttrs(attrs, props) {
  if (!attrs) return {};
  const result = {};
  for (const [key, val] of Object.entries(attrs)) {
    result[key] = typeof val === 'string' ? resolveValue(val, props) : val;
  }
  return result;
}

function evaluate(expr, props) {
  try {
    const fn = new Function('props', `with(props) { return ${expr}; }`);
    return fn(props);
  } catch {
    return false;
  }
}

const platformTagMap = {
  navigator: 'navigator',
  a: 'navigator',
};

function parseSchema(schema, props, h, context = {}) {
  if (!schema) return null;

  const hasTag = !!schema.tag;
  let tag = schema.tag || 'div';

  if (schema.if) {
    if (!evaluate(schema.if, props)) return null;
    if (!hasTag) {
      let result = [];
      if (schema.children) {
        for (const child of schema.children) {
          if (child.type === 'text') {
            const text = resolveValue(child.bind, props);
            if (text !== undefined) result.push(text);
          } else if (child.repeat) {
            const items = evaluate(child.repeat, props);
            if (Array.isArray(items)) {
              const itemKey = child.itemKey || 'item';
              for (const item of items) {
                const itemProps = { ...props, [itemKey]: item };
                const node = parseSchema(child, itemProps, h, context);
                if (node) result.push(node);
              }
            }
          } else {
            const node = parseSchema(child, props, h, context);
            if (node) result.push(node);
          }
        }
      }
      return result.length > 0 ? result : null;
    }
  }

  if (platformTagMap[tag]) {
    tag = platformTagMap[tag];
  }

  const data = {
    class: parseClass(schema.class || [], props),
    style: parseStyle(schema.style, props),
    attrs: parseAttrs(schema.attrs, props),
  };

  if (tag === 'navigator' && schema.url) {
    data.attrs.url = resolveValue(schema.url, props);
    data.attrs['open-type'] = schema.openType || 'navigate';
  }

  if (schema.on) {
    data.on = {};
    for (const [event, handler] of Object.entries(schema.on)) {
      if (typeof handler === 'string') {
        data.on[event] = () => {
          if (context.designMode) return;
          const fn = new Function('props', 'context', `with(props) { with(context) { return ${handler}; } }`);
          fn(props, context);
        };
      } else if (typeof handler === 'function') {
        data.on[event] = handler;
      }
    }
  }

  let children = [];
  if (schema.children) {
    for (const child of schema.children) {
      if (child.type === 'text') {
        const text = resolveValue(child.bind, props);
        if (text !== undefined) children.push(text);
      } else if (child.repeat) {
        const items = evaluate(child.repeat, props);
        if (Array.isArray(items)) {
          const itemKey = child.itemKey || 'item';
          for (const item of items) {
            const itemProps = { ...props, [itemKey]: item };
            children.push(parseSchema(child, itemProps, h, context));
          }
        }
      } else {
        const node = parseSchema(child, props, h, context);
        if (node) children.push(node);
      }
    }
  }

  return h(tag, data, children);
}

export { parseSchema, resolveValue, evaluate };
