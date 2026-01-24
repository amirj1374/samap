<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
  <AppStepper v-model="stepper" :steps="steps" :step-props="stepProps" contentMinHeight="60vh" ref="stepperRef" />
  <v-alert variant="tonal" type="error" v-if="!accessApprove">با توجه به حدود اختیار شعبه شما ، امکان ادامه فرآیند برای شما موجود نیست</v-alert>
  <div class="actions">
    <v-btn v-if="stepper < totalSteps" color="secondary" @click="nextStep" :loading="submitting" :disabled="!accessApprove"> مرحله بعد </v-btn>
    <v-btn v-else color="secondary" @click="handleSubmit" :loading="submitting" :disabled="!isVerificationFormValid">ثبت تایید</v-btn>
    <v-btn @click="prevStep" :disabled="stepper === 1"> مرحله قبلی </v-btn>
  </div>
  <v-snackbar v-model="showError" color="error" timeout="2500">
    {{ error }}
  </v-snackbar>
</template>

<script lang="ts" setup>
import AppStepper from '@/components/common/AppStepper.vue';
import { BaseBreadcrumb } from '@amirjalili1374/ui-kit';
import { computed, defineAsyncComponent, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/services/api';

const { id } = useRoute().params;
const router = useRouter();
const stepper = ref(1);
const stepperRef = ref();
const submitting = ref(false);
const error = ref<string | null>(null);
const showError = ref(false);
const loanRequestId = ref<string>('');
const accessApprove = ref<boolean>(false);

// Check if verification form is valid (only relevant on last step)
const isVerificationFormValid = computed(() => {
  if (stepper.value !== totalSteps) return true;
  const currentStepComponent = stepperRef.value?.currentStepComponentRef;
  return currentStepComponent?.isFormValid ?? true;
});

onMounted(async () => {
  if (id) {
    try {
      const res = await api.approval.checkVerifyAuthority(id as string);
      if (res.status === 200) {
        accessApprove.value = res.data
        console.log('API Response:', res.data); // Debug log
      }
    } catch (err) {
      console.error('Error fetching approval data:', err);
    }
  }
});
// Steps array for AppStepper
const steps = [
  {
    title: 'مشاهده وضعیت پرونده ',
    section: defineAsyncComponent(() => import('./review/review.vue'))
  },
  {
    title: 'پیشنهاد اعتباری',
    section: defineAsyncComponent(() => import('./creditOffer/creditOffer.vue'))
  },
  {
    title: 'مشاهده گزارش ابلاغیه',
    section: defineAsyncComponent(() => import('./directivePdfPreview/DirectivePdfPreview.vue'))
  },
  {
    title: 'عملیات تایید',
    section: defineAsyncComponent(() => import('./verification/verification.vue'))
  }
];

const totalSteps = steps.length;

// Props to pass to all step components
const stepProps = computed(() => ({
  loanRequestId: loanRequestId.value,
  cartableId: id as string,
  currentStep: stepper.value,
  totalSteps: totalSteps,
  onNextStep: () => {
    if (stepper.value < totalSteps) {
      stepper.value++;
    }
  },
  onSuccess: () => {
    // Navigate to cartable after successful submission
    router.push({ name: 'Cartable' });
  }
}));

// Navigation handlers
const nextStep = async () => {
  submitting.value = true;
  try {
    console.log('nextStep called, current step:', stepper.value);

    // If we're on the verification step (last step), open confirm dialog instead
    if (stepper.value === totalSteps) {
      const currentStepComponent = stepperRef.value?.currentStepComponentRef;
      if (currentStepComponent && typeof currentStepComponent.openConfirmDialog === 'function') {
        currentStepComponent.openConfirmDialog();
        submitting.value = false;
        return;
      }
    }

    // Try to call submitData on the current step component if it exists
    const currentStepComponent = stepperRef.value?.currentStepComponentRef;
    console.log('currentStepComponent:', currentStepComponent);

    if (currentStepComponent && typeof currentStepComponent.submitData === 'function') {
      console.log('Calling submitData on current step component');
      await currentStepComponent.submitData();
      console.log('submitData completed successfully');
    } else {
      console.log('No submitData method found on current step component');
    }

    if (stepper.value < totalSteps) {
      console.log('Moving to next step');
      stepper.value++;
    }
  } catch (err) {
    console.error('Error in nextStep:', err);
    error.value = `${err}`;
    showError.value = true;
  } finally {
    submitting.value = false;
  }
};

const prevStep = () => {
  if (stepper.value > 1) stepper.value--;
};

// Final submission
const handleSubmit = async () => {
  submitting.value = true;
  try {
    // For verification step, open confirm dialog instead of submitting directly
    const currentStepComponent = stepperRef.value?.currentStepComponentRef;
    if (currentStepComponent && typeof currentStepComponent.openConfirmDialog === 'function') {
      currentStepComponent.openConfirmDialog();
      submitting.value = false;
      return;
    }

    // Call submitData on the current step component if it exists
    if (currentStepComponent && typeof currentStepComponent.submitData === 'function') {
      await currentStepComponent.submitData();
    }

    // Here you can add logic to submit the entire report
    console.log('Submitting pre-approval report for loan request:', loanRequestId.value);

    // Navigate back to cartable after successful submission
    router.push({ name: 'Cartable' });
  } catch (err) {
    error.value = typeof err === 'string' ? err : 'خطا در ثبت گزارش';
    showError.value = true;
  } finally {
    submitting.value = false;
  }
};

const breadcrumbs = ref([
  {
    title: 'کارتابل ها',
    disabled: false,
    to: { name: 'Cartable' }
  },
  {
    title: 'گزارش ابلاغیه',
    disabled: false,
    href: '#'
  }
]);

const page = ref({ title: 'گزارش ابلاغیه' });
</script>

<style scoped>
.actions {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
  flex-direction: row-reverse;
}
</style>
