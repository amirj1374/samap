<template>
  <div class="approval-section">
    <v-form ref="formRef" @submit.prevent="submitForm">
      <v-row>
        <v-col cols="12" md="3" v-if="attachmentData.formLetterUrl">
          <DownloadButton
            :url="attachmentData.formLetterUrl"
            title="دانلود گزارش ابلاغیه"
            color="secondary"
            variant="tonal"
            filename="directive-report.pdf"
          />
        </v-col>
        <v-col cols="12" md="3" v-if="attachmentData.expertReportUrl">
          <DownloadButton
            :url="attachmentData.expertReportUrl"
            title="دانلود گزارش کارشناسی"
            color="secondary"
            variant="tonal"
            filename="expert-report.pdf"
          />
        </v-col>
        <v-col cols="12" md="3" v-if="attachmentData.report1016Url">
          <DownloadButton
            :url="attachmentData.report1016Url"
            title="دانلود فرم 1016"
            color="secondary"
            variant="tonal"
            filename="form-1016.pdf"
          />
        </v-col>
        <v-col cols="12" md="3" v-if="attachmentData.formCreditApprovalUrl">
          <DownloadButton
            :url="attachmentData.formCreditApprovalUrl"
            title="دانلود فرم پیش مصوبه اعتبارات"
            color="secondary"
            variant="tonal"
            filename="credit-approval-form.pdf"
          />
        </v-col>
      </v-row>
      <v-row>
        <v-col cols="12" md="12">
          <ApprovalRequestViewer :cartable-id-case="props.cartableId" :period="true" />
        </v-col>
      </v-row>
    </v-form>

    <!-- Success Snackbar -->
    <v-snackbar v-model="showSuccess" color="success" timeout="3000" location="top">
      <div class="d-flex align-center">
        <v-icon class="me-2" :icon="icons.checkCircle"></v-icon>
        {{ successMessage }}
      </div>
    </v-snackbar>

    <!-- Error Snackbar -->
    <v-snackbar v-model="showError" color="error" timeout="5000" location="top">
      <div class="d-flex align-center">
        <v-icon class="me-2" :icon="icons.alertCircle"></v-icon>
        {{ errorMessage }}
      </div>
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import ApprovalRequestViewer from '@/components/approval/ApprovalRequestViewer.vue';
import { icons } from '@/plugins/mdi-icon';
import { api } from '@/services/api';
import { DownloadButton } from '@amirjalili1374/ui-kit';
import { onMounted, ref } from 'vue';

interface Props {
  cartableId: string;
  loanRequestId?: string;
  currentStep?: number;
  totalSteps?: number;
  onSuccess?: () => void;
}

const props = defineProps<Props>();
// Form validation
const formRef = ref();
// Loading and UI states
const showSuccess = ref(false);
const showError = ref(false);
const successMessage = ref('');
const errorMessage = ref('');
const attachmentData = ref<{
  formLetterUrl: string | null;
  expertReportUrl: string | null;
  report1016Url: string | null;
  formCreditApprovalUrl: string | null;
}>({
  formLetterUrl: null,
  expertReportUrl: null,
  report1016Url: null,
  formCreditApprovalUrl: null
});

// Fetch existing data
const fetchData = async () => {
  try {
    const response = await api.cartable.getAttachmentReport(props.cartableId);
    if (response.status === 200 && response.data) {
      attachmentData.value = {
        formLetterUrl: response.data.formLetterUrl || null,
        expertReportUrl: response.data.expertReportUrl || null,
        report1016Url: response.data.report1016Url || null,
        formCreditApprovalUrl: response.data.formCreditApprovalUrl || null
      };
    }
  } catch (err) {
    console.error('Error fetching attachment data:', err);
  }
};

// Submit form
const submitForm = async () => {};

// Load data on mount
onMounted(() => {
  fetchData();
});

// Expose submitData method for parent component to call
const submitData = async () => {};

// Expose methods to parent component
defineExpose({
  submitData
});
</script>

<style scoped>
.credit-suggestion-form {
  max-width: 800px;
  margin: 0 auto;
}

.v-card-title {
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}
</style>
