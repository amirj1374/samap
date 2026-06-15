<script setup lang="ts">
import { CustomAutocomplete } from '@amirjalili1374/ui-kit';
import { api } from '@/services/api';
import type { ContractType, FacilityDto, FacilitySelection } from '@/types/approval/approvalType';
import { computed, reactive, ref, watch } from 'vue';

interface FacilitySelectionPayload {
  contractType: ContractType;
  facility: FacilityDto | null;
}

/* ---------------------------------- Props --------------------------------- */

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    contractTypes: ContractType[];
    existingSelections?: FacilitySelection[];
    requireFacility?: boolean;
  }>(),
  {
    requireFacility: true
  }
);

/* ---------------------------------- Emits --------------------------------- */

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  save: [payload: FacilitySelection];
}>();

/* ---------------------------------- State ---------------------------------- */

const form = reactive<{
  contractType: ContractType | null;
  facility: FacilityDto | null;
}>({
  contractType: null,
  facility: null
});

const facilityOptions = ref<FacilityDto[]>([]);
const loadingFacilities = ref(false);
const errorMessage = ref('');

/* -------------------------------- Computed -------------------------------- */

const dialogTitle = computed(() => 'افزودن محصول');

const isFacilityRequired = computed(() => props.requireFacility);

/* -------------------------------- Validation ------------------------------- */

const rules = {
  contractType: [(v: ContractType | null) => !!v || 'لطفا نوع عقد را انتخاب کنید.'],
  facility: [(v: FacilityDto | null) => !isFacilityRequired.value || !!v || 'لطفا نوع محصول را انتخاب کنید.']
};

const validateForm = (): boolean => {
  errorMessage.value = '';

  const contractValid = rules.contractType.every((r) => r(form.contractType) === true);
  if (!contractValid) {
    errorMessage.value = rules.contractType[0](form.contractType) as string;
    return false;
  }

  const facilityValid = rules.facility.every((r) => r(form.facility) === true);
  if (!facilityValid) {
    errorMessage.value = rules.facility[0](form.facility) as string;
    return false;
  }

  return true;
};

/* -------------------------------- Duplicate -------------------------------- */

const isDuplicate = (): boolean => {
  if (!form.contractType) return false;

  return !!props.existingSelections?.some((item) => {
    const sameContract =
      item.contractType?.coreId === form.contractType?.coreId;

    if (!isFacilityRequired.value) {
      return sameContract;
    }

    return (
      sameContract &&
      item.facility?.facilityCode === form.facility?.facilityCode
    );
  });
};


/* -------------------------------- Actions ---------------------------------- */

const resetForm = () => {
  form.contractType = null;
  form.facility = null;
  facilityOptions.value = [];
  errorMessage.value = '';
};

const closeDialog = () => {
  emit('update:modelValue', false);
  resetForm();
};

const handleContractTypeChange = async (contractType: ContractType | null) => {
  form.facility = null;
  facilityOptions.value = [];

  if (!contractType) return;

  loadingFacilities.value = true;

  try {
    const response = await api.approval.getFacilities(contractType.coreId, 'ContractCode');

    facilityOptions.value = response.data.facilityDtoList || [];
  } catch (error) {
    errorMessage.value = 'خطا در دریافت لیست محصولات مرتبط با عقد انتخاب شده.';
    console.error('getFacilities error:', error);
  } finally {
    loadingFacilities.value = false;
  }
};

const handleSave = () => {
  if (!validateForm()) return;

  if (isDuplicate()) {
    errorMessage.value = 'این ترکیب قبلاً اضافه شده است.';
    return;
  }

  emit('save', {
  contractType: form.contractType,
  facility: form.facility
});

  closeDialog();
};

/* -------------------------------- Watchers -------------------------------- */

watch(
  () => props.modelValue,
  (value) => {
    if (value) resetForm();
  }
);
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="700px" persistent @update:model-value="closeDialog">
    <v-card>
      <v-card-title>
        <span class="text-h5">{{ dialogTitle }}</span>
      </v-card-title>

      <v-card-text>
        <v-container>
          <v-row>
            <v-col cols="12">
              <CustomAutocomplete
                v-model="form.contractType"
                :items="contractTypes"
                :fields="{ title: 'longTitle', value: 'coreId' }"
                display-style="detailed"
                label="نوع عقد"
                placeholder="جستجو در انواع عقد..."
                density="comfortable"
                return-object
                clearable
                :rules="rules.contractType"
                @update:model-value="handleContractTypeChange"
              />
            </v-col>

            <v-col cols="12">
              <v-autocomplete
                v-model="form.facility"
                :items="facilityOptions"
                :loading="loadingFacilities"
                item-title="facilityName"
                item-value="facilityCode"
                :label="isFacilityRequired ? 'نوع محصول' : 'نوع محصول (اختیاری)'"
                variant="outlined"
                density="comfortable"
                return-object
                clearable
                :rules="rules.facility"
                :disabled="loadingFacilities || !form.contractType"
              />
            </v-col>
          </v-row>

          <v-row v-if="errorMessage">
            <v-col cols="12">
              <v-alert type="error" density="compact" class="mt-3">
                {{ errorMessage }}
              </v-alert>
            </v-col>
          </v-row>
        </v-container>
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <div class="d-flex justify-space-evenly w-100">
          <v-btn color="primary" variant="outlined" @click="handleSave"> ذخیره </v-btn>
          <v-btn color="error" variant="tonal" @click="closeDialog"> انصراف </v-btn>
        </div>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
