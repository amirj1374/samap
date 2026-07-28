<template>
  <div class="approval-section">
    <v-form v-if="customerType" ref="formRef" v-model="isValid" lazy-validation>
      <!-- Financial Metrics -->
      <v-row>
        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <MoneyInput
            v-model="form.employmentCount"
            :rules="[nonNegative]"
            label="تعداد اشتغال موجود"
            variant="outlined"
            density="comfortable"
          />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <MoneyInput v-model="form.exportValue" :rules="[nonNegative]" label="صادرات" variant="outlined" density="comfortable" />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <MoneyInput
            v-model="form.operatingRevenue"
            :rules="[nonNegative]"
            label="درآمدهای عملیاتی"
            variant="outlined"
            density="comfortable"
          />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <MoneyInput
            v-model="form.operatingCosts"
            :rules="[nonNegative]"
            label="بهای تمام شده درآمدهای عملیاتی"
            variant="outlined"
            density="comfortable"
          />
        </v-col>
        <v-col v-if="customerType === CustomerTypeEnum.Individual" cols="12" md="3">
          <MoneyInput v-model="form.goodsPurchased" :rules="[nonNegative]" label="خرید کالا" variant="outlined" density="comfortable" />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Individual" cols="12" md="3">
          <MoneyInput v-model="form.operatingProfit" label="سود عملیاتی" variant="outlined" density="comfortable" />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Individual" cols="12" md="3">
          <MoneyInput v-model="form.netProfit" label="سود (زیان) خالص" variant="outlined" density="comfortable" />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <v-text-field
            v-model.number="form.currentRatio"
            type="number"
            step="0.01"
            :rules="[ratio]"
            label="نسبت جاری"
            variant="outlined"
            density="comfortable"
          />
        </v-col>
        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <v-text-field
            v-model.number="form.otherRatio"
            type="number"
            step="0.01"
            :rules="[ratio]"
            label="نسبت آتی"
            variant="outlined"
            density="comfortable"
          />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Individual" cols="12" md="3">
          <MoneyInput
            v-model="form.tradeReceivables"
            :rules="[nonNegative]"
            label="دریافتی های تجاری و غیرتجاری"
            variant="outlined"
            density="comfortable"
          />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Individual" cols="12" md="3">
          <MoneyInput
            v-model="form.inventoryValue"
            :rules="[nonNegative]"
            label="موجودی مواد و کالا"
            variant="outlined"
            density="comfortable"
          />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Individual" cols="12" md="3">
          <MoneyInput v-model="form.totalAssets" :rules="[nonNegative]" label="جمع کل دارایی‌ها" variant="outlined" density="comfortable" />
        </v-col>
        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <MoneyInput
            v-model="form.shareholdersEquity"
            :rules="[nonNegative]"
            label="جمع حقوق صاحبان سهام"
            variant="outlined"
            density="comfortable"
          />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <MoneyInput v-model="form.retainedEarnings" label="سود (زیان) انباشته" variant="outlined" density="comfortable" />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <v-text-field
            v-model.number="form.debtRatio"
            type="number"
            step="0.01"
            label="نسبت بدهی"
            variant="outlined"
            density="comfortable"
          />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3" class="d-flex align-center">
          <v-switch v-model="form.hasReturnedChecks" inset color="primary" hide-details class="me-2" />
          <span>چک برگشتی نزد سیستم بانکی</span>
        </v-col>
        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <MoneyInput
            v-model="form.guaranteeOutstanding"
            :rules="[nonNegative]"
            label="مانده ضمانتنامه‌های صادره"
            variant="outlined"
            density="comfortable"
          />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <MoneyInput
            v-model="form.creditOutstanding"
            :rules="[nonNegative]"
            label="مانده گشایش اعتبار اسنادی"
            variant="outlined"
            density="comfortable"
          />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <MoneyInput v-model="form.debtOutstanding" :rules="[nonNegative]" label="مانده بدهی" variant="outlined" density="comfortable" />
        </v-col>

        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <ShamsiDatePicker
            v-model="form.lastVisit"
            label="بازدید"
            variant="outlined"
            density="comfortable"
            mode="single"
            format="YYYY-MM-DD"
            displayFormat="jYYYY/jMM/jDD"
            placeholder="تاریخ بازدید را انتخاب کنید"
            output-format="date-only"
          />
        </v-col>
        <v-col cols="12" md="3" v-if="customerType === CustomerTypeEnum.Individual">
          <MoneyInput v-model="form.netSales" :rules="[nonNegative]" label="فروش خالص" variant="outlined" density="comfortable" />
        </v-col>
        <v-col cols="12" md="3" v-if="customerType === CustomerTypeEnum.Individual">
          <MoneyInput
            v-model="form.tradeAndOtherPayables"
            :rules="[nonNegative]"
            label="پرداختی های تجاری و سایر پرداختی ها"
            variant="outlined"
            density="comfortable"
          />
        </v-col>
        <v-col cols="12" md="3" v-if="customerType === CustomerTypeEnum.Individual">
          <MoneyInput
            v-model="form.receivedFinancialFacilities"
            :rules="[nonNegative]"
            label="تسهیلات مالی دریافتی"
            variant="outlined"
            density="comfortable"
          />
        </v-col>
        <v-col v-if="customerType === CustomerTypeEnum.Corporate" cols="12" md="3">
          <v-text-field
            v-model="form.financialSummaryYear"
            :rules="[nonNegative]"
            label="سال خلاصه وضعیت مالی"
            variant="outlined"
            density="comfortable"
          />
        </v-col>
        <v-col cols="12" md="3" v-if="customerType === CustomerTypeEnum.Individual">
          <v-text-field v-model.number="form.activityLicenses" label="مجوزهای فعالیت" variant="outlined" density="comfortable" />
        </v-col>
        <v-col v-if="customerType === CustomerTypeEnum.Individual" cols="12" md="3">
          <v-text-field v-model.number="form.ownership" label="مالکیت" variant="outlined" density="comfortable" />
        </v-col>
        <v-col cols="12" md="3" v-if="customerType === CustomerTypeEnum.Corporate">
          <ShamsiDatePicker
            v-model="form.startCreditActivityDate"
            label="تاریخ شروع فعالیت اعتباری"
            variant="outlined"
            density="comfortable"
            mode="single"
            format="YYYY-MM-DD"
            displayFormat="jYYYY/jMM/jDD"
            placeholder="تاریخ شروع فعالیت اعتباری را انتخاب کنید"
            output-format="date-only"
          />
        </v-col>
        <v-col cols="12" md="3" v-if="customerType === CustomerTypeEnum.Corporate">
          <v-text-field v-model="form.majorShareholders" label="سهامداران / شرکای عمده" variant="outlined" density="comfortable" />
        </v-col>
        <v-col cols="12" md="3" v-if="customerType === CustomerTypeEnum.Corporate">
          <v-text-field v-model="form.boardMembers" label="اعضای هیئت مدیره و مدیرعامل" variant="outlined" density="comfortable" />
        </v-col>
        <v-col cols="12" md="3" v-if="customerType === CustomerTypeEnum.Corporate">
          <v-text-field
            v-model.number="form.paidUpCapitalPercentage"
            type="number"
            min="0"
            max="100"
            step="0.01"
            :rules="[percentage]"
            label="درصد پرداخت‌شده سرمایه"
            variant="outlined"
            density="comfortable"
          />
        </v-col>
      </v-row>
    </v-form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { api } from '@/services/api';
import type { CreditApprovalFinancialSummaryDTO } from '@/types/preApproval/preApprovalTypes';
import { CustomerTypeEnum, type CustomerType } from '@/types/enums/global';
import { ShamsiDatePicker, MoneyInput } from '@amirjalili1374/ui-kit';
const props = defineProps<{
  cartableId: string;
}>();

const formRef = ref();
const isValid = ref(false);
const customerType = ref<CustomerType | null>(null);

const form = ref({
  employmentCount: null as number | null,
  exportValue: null as number | null,
  operatingRevenue: null as number | null,
  operatingCosts: null as number | null,
  goodsPurchased: null as number | null,
  operatingProfit: null as number | null,
  netProfit: null as number | null,

  currentRatio: null as number | null,
  otherRatio: null as number | null,

  tradeReceivables: null as number | null,
  inventoryValue: null as number | null,
  totalAssets: null as number | null,
  shareholdersEquity: null as number | null,
  retainedEarnings: null as number | null,

  debtRatio: null as number | null,

  hasReturnedChecks: false,

  guaranteeOutstanding: null as number | null,
  creditOutstanding: null as number | null,
  debtOutstanding: null as number | null,

  netSales: null as number | null,
  tradeAndOtherPayables: null as number | null,
  receivedFinancialFacilities: null as number | null,
  financialSummaryYear: null as number | null,

  activityLicenses: '',
  ownership: '',

  lastVisit: '',

  startCreditActivityDate: null as string | null,
  majorShareholders: '',
  boardMembers: '',
  paidUpCapitalPercentage: null as number | null
});

const nonNegative = (v: unknown) => {
  if (v === null || v === undefined || v === '') return true;

  let num: number;

  if (typeof v === 'number') {
    num = v;
  } else {
    const cleaned = String(v).replace(/,/g, '');
    num = Number(cleaned);
  }

  return (!isNaN(num) && num >= 0) || 'باید ≥ 0 باشد';
};

const ratio = (v: number | null) => v === null || (v >= 0 && v <= 9999) || 'مقدار نامعتبر';
const percentage = (v: number | null) => v === null || (v >= 0 && v <= 100) || 'درصد باید بین ۰ تا ۱۰۰ باشد';

onMounted(async () => {
  try {
    const res = await api.cartable.getCreditApproval(props.cartableId);

    if (res?.status === 200 && res.data) {
      customerType.value = res.data.customerType ?? null;

      const d = res.data.creditApprovalFinancialSummaryDTO;

      if (d) {
        form.value = {
          employmentCount: d.employmentCount ?? null,
          exportValue: d.exportValue ?? null,
          operatingRevenue: d.operatingRevenue ?? null,
          operatingCosts: d.operatingCosts ?? null,
          goodsPurchased: d.goodsPurchased ?? null,
          operatingProfit: d.operatingProfit ?? null,
          netProfit: d.netProfit ?? null,

          currentRatio: d.currentRatio ?? null,
          otherRatio: d.otherRatio ?? null,

          tradeReceivables: d.tradeReceivables ?? null,
          inventoryValue: d.inventoryValue ?? null,
          totalAssets: d.totalAssets ?? null,
          shareholdersEquity: d.shareholdersEquity ?? null,
          retainedEarnings: d.retainedEarnings ?? null,

          debtRatio: d.debtRatio ?? null,

          hasReturnedChecks: d.hasReturnedChecks ?? false,

          guaranteeOutstanding: d.guaranteeOutstanding ?? null,
          creditOutstanding: d.creditOutstanding ?? null,
          debtOutstanding: d.debtOutstanding ?? null,

          lastVisit: d.lastVisit ?? null,

          netSales: d.netSales ?? null,
          tradeAndOtherPayables: d.tradeAndOtherPayables ?? null,
          receivedFinancialFacilities: d.receivedFinancialFacilities ?? null,
          financialSummaryYear: d.financialSummaryYear ?? null,
          activityLicenses: d.activityLicenses ?? '',
          ownership: d.ownership ?? '',

          startCreditActivityDate: d.startCreditActivityDate ?? null,
          majorShareholders: d.majorShareholders ?? '',
          boardMembers: d.boardMembers ?? '',
          paidUpCapitalPercentage: d.paidUpCapitalPercentage ?? null
        };
      }
    }
  } catch (e) {
    console.error(e);
  }
});

const submitData = async () => {
  const result = await formRef.value?.validate();

  if (result?.valid === false) return Promise.reject('لطفاً خطاهای فرم را برطرف کنید');

  const payload: CreditApprovalFinancialSummaryDTO = {
    cartableId: Number(props.cartableId),

    employmentCount: form.value.employmentCount,
    exportValue: form.value.exportValue,
    operatingRevenue: form.value.operatingRevenue,
    operatingCosts: form.value.operatingCosts,
    goodsPurchased: form.value.goodsPurchased,
    operatingProfit: form.value.operatingProfit,
    netProfit: form.value.netProfit,

    tradeReceivables: form.value.tradeReceivables,
    inventoryValue: form.value.inventoryValue,
    totalAssets: form.value.totalAssets,
    shareholdersEquity: form.value.shareholdersEquity,
    retainedEarnings: form.value.retainedEarnings,

    guaranteeOutstanding: form.value.guaranteeOutstanding,
    creditOutstanding: form.value.creditOutstanding,
    debtOutstanding: form.value.debtOutstanding,

    currentRatio: form.value.currentRatio,
    otherRatio: form.value.otherRatio,
    debtRatio: form.value.debtRatio,

    hasReturnedChecks: form.value.hasReturnedChecks,
    netSales: form.value.netSales,
    tradeAndOtherPayables: form.value.tradeAndOtherPayables,
    receivedFinancialFacilities: form.value.receivedFinancialFacilities,
    financialSummaryYear: form.value.financialSummaryYear,
    activityLicenses: form.value.activityLicenses,
    ownership: form.value.ownership,

    lastVisit: form.value.lastVisit,

    startCreditActivityDate: form.value.startCreditActivityDate,
    majorShareholders: form.value.majorShareholders,
    boardMembers: form.value.boardMembers,
    paidUpCapitalPercentage: form.value.paidUpCapitalPercentage,

    createdAt: null,
    updatedAt: null,
    createdBy: null,
    updatedBy: null,
    id: null
  };

  const res = await api.cartable.saveCreditApproval(props.cartableId, payload);

  if (res?.status === 200) return Promise.resolve();

  return Promise.reject('خطا در ثبت اطلاعات');
};

defineExpose({ submitData });
</script>

<style scoped>
.credit-approval-form {
  padding: 8px;
}
</style>
