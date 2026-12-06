<script setup lang="ts">
import { ApprovalTypeOptions } from '@/constants/enums/approval';
import { RepaymentTypeOptions } from '@/constants/enums/repaymentType';
import { ApprovalTypeNameOptions, LoanRequestStatusOptions } from '@/types/enums/global';
import { BaseBreadcrumb, CustomDataTable } from '@amirjalili1374/ui-kit';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { DateConverter } from '@/utils/date-convertor';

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
    title: 'شماره نسخه',
    key: 'revId',
    sortable: true,
    width: 150
  },
  {
    title: 'مبلغ تسهیلات',
    key: 'amount',
    sortable: true,
    width: 150
  },
  {
    title: 'مبلغ پیش‌پرداخت',
    key: 'advancePayment',
    sortable: true,
    width: 150
  },
  {
    title: 'نوع تأیید',
    key: 'approvalType',
    sortable: true,
    width: 150,
    translate: true,
    options: ApprovalTypeOptions
  },
  {
    title: 'نوع درخواست',
    key: 'loanRequestType',
    sortable: true,
    width: 150,
    translate: true,
    options: ApprovalTypeNameOptions
  },
  {
    title: 'نوع ارز',
    key: 'currency',
    sortable: true,
    width: 150
  },
  {
    title: 'مدت قرارداد (روز)',
    key: 'durationDay',
    sortable: true,
    width: 150
  },
  {
    title: 'نوع بازپرداخت',
    key: 'repaymentType',
    sortable: true,
    width: 150,
    translate: true,
    options: RepaymentTypeOptions
  },
  {
    title: 'نوع درخواست',
    key: 'requestType',
    sortable: true,
    width: 150
  },
  {
    title: 'وضعیت درخواست در این نسخه',
    key: 'status',
    sortable: true,
    width: 200,
    translate: true,
    options: LoanRequestStatusOptions
  },
  {
    title: 'کد رهگیری',
    key: 'trackingCode',
    sortable: true,
    width: 200
  },
  {
    title: 'نام مشتری',
    key: 'customerName',
    sortable: true,
    width: 200
  },
  {
    title: 'شماره مشتری',
    key: 'cif',
    sortable: true,
    width: 150
  },
  {
    title: 'کد ملی',
    key: 'nationalCode',
    sortable: true,
    width: 150
  },
  {
    title: 'کد شعبه',
    key: 'branchCode',
    sortable: true,
    width: 150
  },
  {
    title: 'نام شعبه',
    key: 'branchName',
    sortable: true,
    width: 200
  },
  {
    title: 'تاریخ ایجاد',
    key: 'createdAt',
    sortable: true,
    formatter: (value: any, item: any) => {
      return `${new Date(value).toLocaleTimeString('fa-IR', {
        hour: '2-digit',
        minute: '2-digit'
      })} -- ${DateConverter.toShamsi(value)}`;
    },
    width: 300
  },
  {
    title: 'تاریخ آخرین تغییر',
    key: 'updatedAt',
    sortable: true,
    isDate: true,
    width: 300
  },
  {
    title: 'توضیحات',
    key: 'description',
    sortable: true,
    width: 300
  }
]);

// Computed property for API resource based on active tab
const apiResource = computed(() => {
  return `back/api/v1/cartable/${id.value}/loan-request-history/${detailId.value}/detail`;
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <div class="approval-section">
    <!-- Single Data Table with dynamic query params based on active tab -->
    <CustomDataTable :apiResource="apiResource" :headers="header" :auto-fetch="true" :height="450" :showPagination="false" />
  </div>
</template>

<style lang="scss" scoped>
.loan-request-history-section {
  margin-top: 16px;
}
</style>
