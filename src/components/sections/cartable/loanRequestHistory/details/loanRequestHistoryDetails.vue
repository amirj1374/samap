<script setup lang="ts">
import { BaseBreadcrumb, CustomDataTable } from '@amirjalili1374/ui-kit';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';

const props = defineProps<{
  item: any;
  onSuccess?: () => void;
}>();

// Get params from route
const route = useRoute();
const id = computed(() => route.params.id as string); // Cartable ID
const detailId = computed(() => route.params.detailId as string); // Detail ID (may contain historyId*revId)

// Extract historyId and revId from detailId if it contains *
const historyId = computed(() => {
  if (detailId.value && detailId.value.includes('*')) {
    return detailId.value.split('*')[0];
  }
  return detailId.value;
});

const revId = computed(() => {
  if (detailId.value && detailId.value.includes('*')) {
    return detailId.value.split('*')[1];
  }
  return null;
});

// Tab Management
const activeTab = ref('ContractCode');

const breadcrumbs = ref([
  {
    title: 'کارتابل',
    disabled: false,
    to: { name: 'Cartable' }
  },
  {
    title: 'تاریخچه مصوبه ها',
    disabled: false,
    to: { name: 'loanRequestHistory', params: { id } }
  },
  {
    title: 'جزییات تاریخچه مصوبه',
    disabled: false,
    href: '#'
  }
]);
const page = ref({ title: 'جرییات تاریخچه مصوبه' });
const header = ref([
  {
    title: 'شناسه',
    key: 'id',
    sortable: true,
    width: 200
  },
  {
    title: 'کاربر ویرایش کننده',
    key: 'updateBy',
    sortable: true,
    width: 200
  },
  {
    title: 'تاریخ ویرایش',
    key: 'updateAt',
    sortable: true,
    isDate: true,
    width: 200
  }
]);

// Computed property for API resource based on active tab
const apiResource = computed(() => {
  return `back/api/v1/cartable/${id.value}/loan-request-history-detail/${detailId.value}`;
});

</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <div class="approval-section">
    <!-- Single Data Table with dynamic query params based on active tab -->
    <CustomDataTable :apiResource="apiResource" :headers="header" :auto-fetch="true" :height="450" />
  </div>
</template>

<style lang="scss" scoped>
.loan-request-history-section {
  margin-top: 16px;
}
</style>
