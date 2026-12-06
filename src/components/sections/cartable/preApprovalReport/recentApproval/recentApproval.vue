<template>
  <div class="approval-section">
    <CustomDataTable
      ref="dataTableRef"
      :headers="headers"
      :api-resource="`back/api/v1/recently-approved/${props.cartableId}`"
      :auto-fetch="true"
      :height="250"
      :form-component="FilterRecentApproval"
      :actions="['create', 'edit']"
      :date-with-timezone="true"
    />

    <v-divider />

    <v-row class="mt-2">
      <v-col cols="12" md="4">
        <v-text-field
          v-model="formData.recentApprovalsDesc"
          label="شرح مصوبات اخیر"
          variant="outlined"
          density="comfortable"
        />
      </v-col>

      <v-col cols="12" md="4">
        <MoneyInput
          v-model="formData.remainDebtParsian"
          label="مانده بدهی و تعهدات گروه نزد بانک پارسیان"
          variant="outlined"
          density="comfortable"
        />
      </v-col>

      <v-col cols="12" md="4">
        <v-text-field
          v-model="formData.creditEstimation"
          label="ظرفیت سنجی اعتباری"
          variant="outlined"
          density="comfortable"
        />
      </v-col>
    </v-row>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive } from 'vue';
import { CustomDataTable, MoneyInput } from '@amirjalili1374/ui-kit';
import FilterRecentApproval from '@/components/sections/cartable/preApprovalReport/recentApproval/FilterRecentApproval.vue';
import { api } from '@/services/api';
import { LoanRequestTypeOptions } from '@/types/enums/global';

interface FormDataShape {
  recentApprovalsDesc: string;
  remainDebtParsian: number | null;
  creditEstimation: string;
}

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

const formData = reactive<FormDataShape>({
  recentApprovalsDesc: '',
  remainDebtParsian: null,
  creditEstimation: ''
});

onMounted(async () => {
  const response = await api.cartable.getRecentlyApproved(props.cartableId);

  if (response.status === 200) {
    formData.recentApprovalsDesc = response.data?.recentApprovalsDesc ?? '';
    formData.remainDebtParsian = response.data?.remainDebtParsian ?? null;
    formData.creditEstimation = response.data?.creditEstimation ?? '';
  }
});

const headers = [
  {
    title: 'شماره مصوبه',
    key: 'creditApprovalNo',
    type: 'number',
    editable: true,
    sortable: true,
    width: 250
  },
  {
    title: 'تاریخ مصوبه',
    key: 'creditApprovalDate',
    sortable: true,
    isDate: true,
    width: 250
  },
  {
    title: 'تعهدات / تسهیلات',
    key: 'loanRequestType',
    sortable: true,
    width: 250,
    translate: true,
    options: LoanRequestTypeOptions
  },
  {
    title: 'سپرده نقدی',
    key: 'cashDeposit',
    sortable: true,
    width: 250,
    type: 'money'
  },
  {
    title: 'وثایق طبق مصوبه',
    key: 'approvalCollaterals',
    sortable: true,
    width: 250,
    type: 'money'
  },
  {
    title: 'مانده فعال',
    key: 'activeRemainAmount',
    sortable: true,
    width: 200,
    type: 'money'
  },
  {
    title: 'ضمانت نامه / سپرده',
    key: 'depositAmount',
    sortable: true,
    width: 350,
    type: 'money'
  },
  {
    title: 'وثیقه غیر منقول',
    key: 'estateAmount',
    sortable: true,
    width: 200,
    type: 'money'
  },
  {
    title: 'چک / وثیقه',
    key: 'chequeAmount',
    sortable: true,
    width: 400,
    type: 'money'
  },
  {
    title: 'وثیقه - سفته',
    key: 'promissoryNoteAmount',
    sortable: true,
    width: 250,
    type: 'money'
  }
];

const submitData = async () => {
  try {
    const payload = {
      ...formData
    };

    const response = await api.cartable.addRecentlyApproved(props.cartableId, payload);

    if (response.status === 200) {
      return Promise.resolve();
    }

    return Promise.reject(response.data?.message);
  } catch (error) {
    return Promise.reject(error);
  }
};

defineExpose({ submitData });
</script>
