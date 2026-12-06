<script setup lang="ts">
import { BaseBreadcrumb, CustomDataTable } from '@amirjalili1374/ui-kit';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

// Get id from route params
const route = useRoute();
const id = computed(() => route.params.id as string);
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
    href: '#'
  }
]);
const page = ref({ title: `تاریخچه مصوبه : ${id.value}` });
const header = ref([
  {
    title: 'نوع عملیات',
    key: 'revType',
    sortable: true,
    width: 200
  },
  {
    title: 'کاربر ایجاد کننده',
    key: 'createBy',
    sortable: true,
    width: 200
  },
  {
    title: 'تاریخ ایجاد',
    key: 'createAt',
    sortable: true,
    isDate: true,
    width: 200
  },
  {
    title: 'تاریخ ویرایش',
    key: 'updateAt',
    sortable: true,
    isDate: true,
    width: 200
  },
  {
    title: 'کاربر ویرایش کننده',
    key: 'updateBy',
    sortable: true,
    width: 200
  }
]);

// Computed property for API resource based on active tab
const apiResource = computed(() => {
  const baseUrl = `back/api/v1/cartable/${id.value}/loan-request-history`;
  return baseUrl;
});

// Computed property for query params based on active tab
const queryParams = computed(() => {
  const params: Record<string, any> = {};

  // Send the active tab value as requestType in query params
  if (activeTab.value) {
    params.requestType = activeTab.value;
  }

  return params;
});

// Function for routes that can access item data
const getLoanRequestHistoryDetails = (item: any) => {
  // Use the id directly as it's already in the format "historyId*revId" from API
  const detailId = item.id;
  // Use full path with both parameters
  return {
    'جزییات تاریخچه مصوبه': `/loanRequestHistory/${id.value}/details/${detailId}`
  };
};
// Counter for group index - reset when table re-renders
const groupIndexRef = ref(0);

// Group header template function to show index
const getGroupHeaderTemplate = (groupKey: string | number, groupItems: any[]): string => {
  groupIndexRef.value++;
  return `${groupIndexRef.value} : (${groupItems.length} مصوبه)`;
};

// Key for forcing table re-render when tab changes
const tableKey = computed(() => `history-table-${activeTab.value}`);

// Reset counter when table key changes (when tab changes)
watch(
  tableKey,
  () => {
    groupIndexRef.value = 0;
  },
  { immediate: true }
);
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <div class="approval-section">
    <v-tabs v-model="activeTab" class="mb-2">
      <v-tab value="ContractCode">تسهیلات</v-tab>
      <v-tab value="GuaranteeType">ضمانت‌نامه</v-tab>
      <v-tab value="LetterOfCredit">اعتبار اسنادی</v-tab>
      <v-tab value="greenLicense">تضامین جواز سبز</v-tab>
    </v-tabs>
    <!-- Single Data Table with dynamic query params based on active tab -->
    <CustomDataTable
      :key="tableKey"
      :apiResource="apiResource"
      :headers="header"
      :auto-fetch="true"
      :height="450"
      :queryParams="queryParams"
      :routes="getLoanRequestHistoryDetails"
      :showPagination="false"
      :default-expanded="false"
      group-by="historyId"
      :group-header-template="getGroupHeaderTemplate"
    />
  </div>
</template>

<style lang="scss" scoped>
.loan-request-history-section {
  margin-top: 16px;
}
</style>
