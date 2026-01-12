<script setup lang="ts">
import { api } from '@/services/api';
import { usePermissionsStore } from '@/stores/permissions';
import type { ActionData, SubmitReferencePayload, ValidRole } from '@/types/cartable/cartableTypes';
import { ConfirmDialog, ShamsiDatePicker } from '@amirjalili1374/ui-kit';
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const props = defineProps<{
  item?: any;
  onSuccess?: () => void;
  cartableId?: string;
  currentStep?: number;
  totalSteps?: number;
  onNextStep?: () => void;
}>();

const confirmDialog = ref(false);
const permissionsStore = usePermissionsStore();
const tableRef = ref();
const emit = defineEmits(['close', 'success']);

const actionsData = ref<ActionData[]>([]);
const selectedAction = ref<ActionData | null>(null);
const selectedRole = ref<ValidRole | null>(null);
const snackbarMessage = ref<string>('');
const snackbarColor = ref<string>('');
const snackbar = ref<boolean>(false);
const error = ref<string>('');
const showError = ref(false);
const selectedDate = ref<string | undefined>(undefined);

// Watch for error changes
watch(error, (newError) => {
  showError.value = !!newError;
});
const route = useRoute();
const id = computed(() => route.params.id as string);

const fetchValidUsers = async () => {
  const cartableId = Number(id.value);
  const res = await api.cartable.getValidRoles(cartableId, undefined, 'APPROVED');
  if (res?.data) {
    actionsData.value = res.data;
    // Auto-select first action and its first role (from roleOptions)
    if (actionsData.value.length > 0) {
      selectedAction.value = actionsData.value[0];
      if (roleOptions.value.length > 0) {
        selectedRole.value = roleOptions.value[0] as any;
      }
    }
  }
};

onMounted(async () => {
  await fetchValidUsers();
});
const required = (v: any) => !!v || 'این فیلد الزامی است';
// When action changes, auto-select its first role (from roleOptions)
watch(selectedAction, () => {
  if (roleOptions.value.length > 0) {
    selectedRole.value = roleOptions.value[0] as any;
  } else {
    selectedRole.value = null;
  }
});

// When role changes, fetch valid users
watch(selectedRole, (newRole) => {
  if (newRole) {
    handleValidUser(newRole);
  } else {
    validUserOptions.value = [];
    selectedValidUser.value = [];
  }
});

const description = ref('');

const loading = ref(false);

const submitForm = async () => {
  // Validate user selection before submitting
  if (userSelectionError.value) {
    error.value = userSelectionError.value;
    snackbarMessage.value = error.value;
    snackbarColor.value = 'error';
    snackbar.value = true;
    return;
  }

  try {
    loading.value = true;
    const payload: SubmitReferencePayload = {
      cartableId: Number(id.value),
      roleDTO: {
        name: selectedRole.value?.roleName ?? '',
        code: Number(selectedRole.value?.roleCode ?? 0)
      },
      description: description.value,
      actionType: selectedAction.value?.actionType ?? '',
      usernameList: selectedValidUser.value.map((user) => user.username), // Extract usernames from selected users array
      correctionDeadline: selectedDate?.value ?? undefined,
      expertReportIsSeen: props.item?.expertReportIsSeen ?? false
    };
    const response = await api.cartable.submitReference(payload);
    if (response.status === 200) {
      snackbarMessage.value = 'با موفقیت ثبت شد';
      snackbarColor.value = 'success';
      snackbar.value = true;
      props.onSuccess?.();
      emit('success');
      return true;
    } else {
      throw new Error(response.statusText || 'خطا در ثبت اطلاعات');
    }
  } catch (e: any) {
    error.value = e?.message ?? 'خطایی رخ داد';
    snackbarMessage.value = error.value;
    snackbarColor.value = 'error';
    snackbar.value = true;
    throw e;
  } finally {
    loading.value = false;
  }
};

const percent = ref<number | null>(null);

const validUserOptions = ref<any[]>([]);
const selectedValidUser = ref<any[]>([]); // Changed from any | null to any[]

// Validation for user selection
const userSelectionError = computed(() => {
  if (!selectedRole.value) return '';

  const minUsers = selectedRole.value.minUserNumber || 0;
  const maxUsers = selectedRole.value.maxUserNumber || 0;
  const selectedCount = selectedValidUser.value.length;

  if (minUsers > 0 && selectedCount < minUsers) {
    return `حداقل ${minUsers} کاربر باید انتخاب شود`;
  }

  if (maxUsers > 0 && selectedCount > maxUsers) {
    return `حداکثر ${maxUsers} کاربر می‌تواند انتخاب شود`;
  }

  return '';
});

const userSelectionHelperText = computed(() => {
  if (!selectedRole.value) return '';

  const minUsers = selectedRole.value.minUserNumber || 0;
  const maxUsers = selectedRole.value.maxUserNumber || 0;

  if (minUsers > 0 && maxUsers > 0) {
    return `انتخاب ${minUsers} تا ${maxUsers} کاربر`;
  } else if (minUsers > 0) {
    return `حداقل ${minUsers} کاربر`;
  } else if (maxUsers > 0) {
    return `حداکثر ${maxUsers} کاربر`;
  }

  return '';
});

// Check if all required fields are valid
const isFormValid = computed(() => {
  // Check if action is selected
  if (!selectedAction.value) return false;

  // Check if role is selected
  if (!selectedRole.value) return false;

  // Check if users are selected and meet validation requirements
  if (userSelectionError.value) return false;

  // If role has minimum user requirements, ensure users are selected
  const minUsers = selectedRole.value.minUserNumber || 0;
  if (minUsers > 0 && selectedValidUser.value.length < minUsers) return false;

  return true;
});

const handleValidUser = async (role: ValidRole) => {
  if (!role || !selectedAction.value) return;
  const res = await api.cartable.getValidUser({
    id: Number(id.value),
    actionType: selectedAction.value.actionType,
    roleName: String(role.roleName)
  });
  if (res?.data) {
    validUserOptions.value = res.data;
    console.log(validUserOptions.value);
    selectedValidUser.value = []; // Reset to empty array instead of null
  } else {
    validUserOptions.value = [];
    selectedValidUser.value = [];
  }
};

const roleOptions = computed(() =>
  selectedAction.value
    ? selectedAction.value.validRoles.map((role) => ({
        ...role,
        display: `${role.roleDescription} - ${role.departmentLevelName}`
      }))
    : []
);

// Expose methods for parent component
const openConfirmDialog = () => {
  if (isFormValid.value) {
    confirmDialog.value = true;
  }
};

const submitData = async () => {
  return await submitForm();
};

defineExpose({
  openConfirmDialog,
  submitData,
  isFormValid
});

// watch(validUserOptions, (newOptions) => {
//   if (newOptions.length > 0) {
//     selectedValidUser.value = []; // Reset to empty array instead of selecting first item
//   } else {
//     selectedValidUser.value = [];
//   }
// });
</script>

<template>
  <form @submit.prevent="submitForm" ref="formRef" class="approval-section">
    <v-row>
      <v-col cols="12" md="4">
        <v-select
          v-model="selectedAction"
          :items="actionsData"
          item-title="actionName"
          item-value="actionType"
          label="انتخاب عملیات"
          variant="outlined"
          return-object
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-select
          v-model="selectedRole as any"
          :items="roleOptions"
          item-title="display"
          item-value="roleCode"
          label="انتخاب نقش"
          variant="outlined"
          return-object
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-select
          v-if="validUserOptions.length"
          v-model="selectedValidUser"
          :items="validUserOptions"
          item-title="name"
          item-value="username"
          label="انتخاب کاربر"
          variant="outlined"
          return-object
          multiple
          chips
          closable-chips
          :error-messages="userSelectionError"
          :hint="userSelectionHelperText"
          persistent-hint
          :color="userSelectionError ? 'error' : 'primary'"
          :rules="[required]"
        />
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" md="12">
        <v-text-field v-model="description" label="توضیحات" variant="outlined" clearable />
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" md="6">
        <ShamsiDatePicker
          v-if="selectedRole?.canSetCorrectionDeadline === true"
          v-model="selectedDate"
          label="تاریخ مهلت اصلاح شعبه"
          variant="outlined"
          clearable
        />
      </v-col>
    </v-row>
  </form>

  <ConfirmDialog
    v-model="confirmDialog"
    confirmText="تایید"
    :message="`آیا از عملیات ${selectedAction?.actionName} به ${selectedRole?.roleDescription} (${selectedValidUser.map((user) => user.name)}) اطمینان دارید؟`"
    cancelText="انصراف"
    :loading="loading"
    color="primary"
    @confirm="
      async () => {
        await submitForm();
      }
    "
  >
  </ConfirmDialog>
  <v-snackbar v-if="error" v-model="showError" color="error" timeout="2500">
    {{ error }}
  </v-snackbar>
  <v-snackbar v-if="snackbar" v-model="snackbar" :color="snackbarColor" timeout="2500">
    {{ snackbarMessage }}
  </v-snackbar>
</template>
