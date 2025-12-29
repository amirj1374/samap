<script setup lang="ts">
import { BaseBreadcrumb, CustomDataTable } from '@amirjalili1374/ui-kit';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
const props = defineProps<{
  item: any;
  onSuccess?: () => void;
}>();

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
const page = ref({ title: 'تاریخچه مصوبه' });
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
  // Combine historyId and revId with * separator if both exist, otherwise use id
  const detailId = item.historyId && item.revId
    ? `${item.historyId}*${item.revId}`
    : item.id;

  return {
    'جزییات تاریخچه مصوبه': `/loanRequestHistory/${id.value}/details/${detailId}`
  };
};

// Key for forcing table re-render when tab changes
const tableKey = computed(() => `history-table-${activeTab.value}`);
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
    />
  </div>
</template>

<style lang="scss" scoped>
.loan-request-history-section {
  margin-top: 16px;
}
</style>
