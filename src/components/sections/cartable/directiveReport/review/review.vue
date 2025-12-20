<template>
  <div class="approval-section">
    <v-form ref="formRef" @submit.prevent="submitForm">
      <v-row>
        <v-col cols="12" md="12">
          <ApprovalRequestViewer :cartable-id-case="props.cartableId" />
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
import { ref, onMounted } from 'vue';
import { api } from '@/services/api';
import { icons } from '@/plugins/mdi-icon';
import ApprovalRequestViewer from '@/components/approval/ApprovalRequestViewer.vue';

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

// Fetch existing data
const fetchData = async () => {
  // const response = await api.cartable.getApprovalByCase(props.cartableId);
  // if (response.status === 200) {
  //   console.log(response.data);
  // }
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
