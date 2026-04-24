<template>
  <component :is="renderComponent" />
</template>

<script>
import { parseSchema } from './SchemaParser.js';

export default {
  name: 'SchemaRenderer',
  props: {
    schema: {
      type: Object,
      required: true,
    },
    props: {
      type: Object,
      default: () => ({}),
    },
    isDynamic: {
      type: Boolean,
      default: false,
    },
    fetchFn: {
      type: Function,
      default: null,
    },
    itemKey: {
      type: String,
      default: 'item',
    },
  },
  data() {
    return {
      dynamicData: null,
      loading: false,
    };
  },
  computed: {
    mergedProps() {
      if (!this.isDynamic || !this.dynamicData) return this.props;
      return { ...this.props, ...this.dynamicData };
    },
    renderComponent() {
      const self = this;
      return {
        render(h) {
          const mergedProps = self.dynamicData
            ? { ...self.props, ...self.dynamicData }
            : self.props;
          const schema = self.schema;
          if (!schema) return h('div', 'No schema');

          return parseSchema(schema, mergedProps, h, {
            fetch: self.fetchFn,
            itemKey: self.itemKey,
            designMode: true,
            vk: uni.vk,
            navigateTo: (url) => {
              if (!url) return;
              if (url.startsWith('/')) {
                uni.navigateTo({ url });
              } else if (url.startsWith('http')) {
                window.open(url);
              } else {
                uni.navigateTo({ url });
              }
            },
          });
        },
      };
    },
  },
  watch: {
    props: {
      handler() {
        if (this.isDynamic && this.fetchFn) {
          this.fetchData();
        }
      },
      deep: true,
    },
  },
  created() {
    if (this.isDynamic && this.fetchFn) {
      this.fetchData();
    }
  },
  methods: {
    async fetchData() {
      if (!this.props.api) return;
      this.loading = true;
      try {
        const res = await this.fetchFn(this.props.api, this.props.params || {});
        const listKey = this.props.listKey || 'list';
        this.dynamicData = { [listKey]: res[listKey] || [] };
      } catch (e) {
        console.error('SchemaRenderer fetch error:', e);
        this.dynamicData = { [this.props.listKey || 'list']: [] };
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
