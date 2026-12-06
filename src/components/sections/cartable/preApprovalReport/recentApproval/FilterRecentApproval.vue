<script setup lang="ts">
import { computed } from 'vue'
import { ShamsiDatePicker, MoneyInput } from '@amirjalili1374/ui-kit'
import { LoanRequestTypeOptions } from '@/types/enums/global'

interface ModelShape {
  creditApprovalNo: string
  creditApprovalDate: string
  loanRequestType: string
  cashDeposit: number | null
  approvalCollaterals: number | null
  activeRemainAmount: number | null
  depositAmount: string
  estateAmount: number | null
  chequeAmount: number | null
  promissoryNoteAmount: number | null
}

const empty: ModelShape = {
  creditApprovalNo: '',
  creditApprovalDate: '',
  loanRequestType: '',
  cashDeposit: null,
  approvalCollaterals: null,
  activeRemainAmount: null,
  depositAmount: '',
  estateAmount: null,
  chequeAmount: null,
  promissoryNoteAmount: null
}

const props = defineProps<{
  modelValue?: Partial<ModelShape>
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: ModelShape): void
  (e: 'apply', v: ModelShape): void
}>()

const model = computed<ModelShape>({
  get: () => ({
    ...empty,
    ...(props.modelValue ?? {})
  }),
  set: (val) => emit('update:modelValue', val)
})
function updateField<K extends keyof ModelShape>(key: K, value: ModelShape[K]) {
  model.value = {
    ...model.value,
    [key]: value
  }
}



function apply() {
  emit('apply', { ...model.value })
}

function reset() {
  model.value = { ...empty }
  emit('apply', { ...empty })
}

function updateDate(value: string | [string, string]) {
  if (typeof value === 'string') {
    updateField('creditApprovalDate', value)
  }
}
</script>

<template>
  <v-form @submit.prevent="apply">
    <v-row>
      <v-col cols="12" md="4">
        <v-text-field
          :model-value="model.creditApprovalNo"
          @update:model-value="v => updateField('creditApprovalNo', v)"
          label="شماره مصوبه"
        />
      </v-col>

      <v-col cols="12" md="4">
        <ShamsiDatePicker
  :model-value="model.creditApprovalDate"
  @update:model-value="updateDate"
  mode="single"
  format="YYYY-MM-DD"
  displayFormat="jYYYY/jMM/jDD"
  output-format="date-only"
/>
      </v-col>

      <v-col cols="12" md="4">
        <v-autocomplete
          :model-value="model.loanRequestType"
          @update:model-value="v => updateField('loanRequestType', v)"
          label="تعهدات / تسهیلات"
          variant="outlined"
          hide-details="auto"
          :items="LoanRequestTypeOptions"
          item-title="title"
          item-value="value"
          :menu-props="{ attach: 'body', zIndex: 10000 }"
        />
      </v-col>

      <v-col cols="12" md="4">
        <MoneyInput
          :model-value="model.cashDeposit"
          @update:model-value="v => updateField('cashDeposit', v)"
          label="سپرده نقدی"
        />
      </v-col>

      <v-col cols="12" md="4">
        <MoneyInput
          :model-value="model.approvalCollaterals"
          @update:model-value="v => updateField('approvalCollaterals', v)"
          label="وثایق طبق مصوبه"
        />
      </v-col>

      <v-col cols="12" md="4">
        <MoneyInput
          :model-value="model.activeRemainAmount"
          @update:model-value="v => updateField('activeRemainAmount', v)"
          label="مانده فعال"
        />
      </v-col>

      <v-col cols="12" md="4">
        <v-text-field
          :model-value="model.depositAmount"
          @update:model-value="v => updateField('depositAmount', v)"
          label="ضمانت نامه / سپرده"
        />
      </v-col>

      <v-col cols="12" md="4">
        <MoneyInput
          :model-value="model.estateAmount"
          @update:model-value="v => updateField('estateAmount', v)"
          label="وثیقه غیر منقول"
        />
      </v-col>

      <v-col cols="12" md="4">
        <MoneyInput
          :model-value="model.chequeAmount"
          @update:model-value="v => updateField('chequeAmount', v)"
          label="چک / وثیقه"
        />
      </v-col>

      <v-col cols="12" md="4">
        <MoneyInput
          :model-value="model.promissoryNoteAmount"
          @update:model-value="v => updateField('promissoryNoteAmount', v)"
          label="وثیقه - سفته"
        />
      </v-col>
    </v-row>
  </v-form>
</template>

<style scoped>
</style>
