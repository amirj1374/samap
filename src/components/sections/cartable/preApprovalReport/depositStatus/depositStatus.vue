<template>
  <div class="approval-section">
    <CustomDataTable
      ref="dataTableRef"
      :headers="headers"
      api-resource="back/api/v1/deposit-info/selected"
      :queryParams="{ loanRequestId: props.loanRequestId }"
      :auto-fetch="true"
      :height="380"
    />
  </div>
</template>
<script lang="ts" setup>
import { CustomDataTable } from '@amirjalili1374/ui-kit';

const props = defineProps({
  loanRequestId: {
    type: String,
    required: true
  },
  cartableId: {
    type: String,
    required: true
  },
  currentStep: {
    type: Number,
    required: true
  },
  totalSteps: {
    type: Number,
    required: true
  }
});

const headers = [
  {
    title: 'شماره حساب',
    key: 'accountNo',
    sortable: true,
    width: 250
  },
  {
    title: 'عنوان حساب',
    key: 'accountTitle',
    sortable: true,
    width: 250
  },
  {
    title: 'تاریخ افتتاح',
    key: 'openingDate',
    sortable: true,
    width: 250,
    isDate: true
  },

  {
    title: 'شعبه',
    key: 'branch',
    sortable: true,
    width: 250
  },
  {
    title: 'میانگین موجودی شش ماه گذشته',
    key: 'avgBalanceHalf',
    sortable: true,
    width: 500,
    type: 'money'
  },
  {
    title: 'مبلغ گردش بدهکار',
    key: 'debitTurnoverHalf',
    sortable: true,
    width: 400,
    type: 'money'
  },
  {
    title: 'تعداد گردش بدهکار',
    key: 'countDebitTurnoverHalf',
    sortable: true,
    width: 400
  },
  {
    title: 'تعداد گردش بستانکار',
    key: 'countCreditTurnoverHalf',
    sortable: true,
    width: 400
  },
  {
    title: 'مبلغ گردش بستانکار',
    key: 'creditTurnoverHalf',
    sortable: true,
    width: 250,
    type: 'money'
  },
  {
    title: 'مانده موجودی',
    key: 'finalBalance',
    sortable: true,
    width: 250,
    type: 'money'
  }
];

// Submit data method for stepper
const submitData = async () => {
  try {
    // Add your validation and submission logic here
    console.log('Submitting deposit status data for loan request:', props.loanRequestId);

    // Example: Validate data before proceeding
    // if (!someRequiredData) {
    //   throw new Error('اطلاعات الزامی وارد نشده است');
    // }

    return Promise.resolve();
  } catch (error) {
    return Promise.reject(error);
  }
};

// Expose the submitData method for the stepper
defineExpose({ submitData });
</script>
