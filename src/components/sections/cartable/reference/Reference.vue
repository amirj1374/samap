<script setup lang="ts">
import ApprovalRequestViewer from '@/components/approval/ApprovalRequestViewer.vue';
import { api } from '@/services/api';
import { usePermissionsStore } from '@/stores/permissions';
import type { ActionData, SubmitReferencePayload, ValidRole } from '@/types/cartable/cartableTypes';
import { ConfirmDialog, DownloadButton, ShamsiDatePicker } from '@amirjalili1374/ui-kit';
import { IconTrash } from '@tabler/icons-vue';
import { computed, onMounted, ref, watch } from 'vue';

const confirmDialog = ref(false);
const permissionsStore = usePermissionsStore();
const tableRef = ref();
const emit = defineEmits(['close']);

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
const props = defineProps<{
  item: any;
  onSuccess?: () => void;
  expertReportUrl?: string;
}>();

const id = ref(props.item?.id ?? '');

const fetchValidUsers = async (selectedValue: string) => {
  const res = await api.cartable.getValidRoles(Number(selectedValue), 'APPROVED', undefined);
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
  await fetchValidUsers(id.value);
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
      expertReportIsSeen: props.item.expertReportIsSeen
    };
    const response = await api.cartable.submitReference(payload);
    if (response.status === 200) {
      snackbarMessage.value = 'با موفقیت ثبت شد';
      snackbarColor.value = 'success';
      snackbar.value = true;
      props.onSuccess?.();
      emit('close');
    } else {
      throw new Error(response.statusText || 'خطا در ثبت اطلاعات');
    }
  } catch (e: any) {
    error.value = e?.message ?? 'خطایی رخ داد';
    snackbarMessage.value = error.value;
    snackbarColor.value = 'error';
    snackbar.value = true;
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
  const selectedCount = selectedValidUser.value.length;

  if (minUsers > 0 && maxUsers > 0) {
    return `${selectedCount} کاربر انتخاب شده (حداقل ${minUsers} تا حداکثر ${maxUsers})`;
  } else if (minUsers > 0) {
    return `${selectedCount} کاربر انتخاب شده (حداقل ${minUsers})`;
  } else if (maxUsers > 0) {
    return `${selectedCount} کاربر انتخاب شده (حداکثر ${maxUsers})`;
  }

  return `${selectedCount} کاربر انتخاب شده`;
});

// Check if all required fields are valid
const isFormValid = computed(() => {
  // Check if action is selected
  if (!selectedAction.value) return false;

  // Check if role is selected
  if (!selectedRole.value) return false;

  // Button is always enabled - user selection validation is shown as hint/error but doesn't disable button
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
    
    // Auto-select items with active: true
    const activeUsers = validUserOptions.value.filter((user: any) => user.active === true);
    if (activeUsers.length > 0) {
      selectedValidUser.value = [...activeUsers];
    }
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

// Check if a user item is disabled
const isUserDisabled = (user: any) => {
  return user?.disabled === true;
};

// Handle user selection change - prevent deselection of disabled items
const handleUserSelectionChange = (newSelection: any[]) => {
  // Get currently selected disabled users that should remain selected
  const currentDisabledSelected = selectedValidUser.value.filter((user: any) => isUserDisabled(user));
  
  // Start with the new selection
  const finalSelection = [...newSelection];
  
  // Ensure all previously selected disabled users remain in the selection
  currentDisabledSelected.forEach((disabledUser: any) => {
    const exists = finalSelection.some((u: any) => u.username === disabledUser.username);
    if (!exists) {
      finalSelection.push(disabledUser);
    }
  });
  
  selectedValidUser.value = finalSelection;
};

// Handle chip close - remove user from selection (only if not disabled)
const handleChipClose = (userToRemove: any) => {
  if (!isUserDisabled(userToRemove)) {
    selectedValidUser.value = selectedValidUser.value.filter(
      (user: any) => user.username !== userToRemove.username
    );
  }
};
</script>

<template>
  <form @submit.prevent="submitForm">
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
          :menu-props="{ attach: 'body', zIndex: 10000 }"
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
          :menu-props="{ attach: 'body', zIndex: 10000 }"
        />
      </v-col>
      <v-col cols="12" md="4">
        <v-select
          v-if="validUserOptions.length"
          :model-value="selectedValidUser"
          @update:model-value="handleUserSelectionChange"
          :items="validUserOptions"
          item-title="name"
          item-value="username"
          :item-disabled="isUserDisabled"
          label="انتخاب کاربر"
          variant="outlined"
          return-object
          multiple
          :error-messages="userSelectionError"
          :hint="userSelectionHelperText"
          persistent-hint
          :color="userSelectionError ? 'error' : 'primary'"
          :rules="[required]"
          :menu-props="{ attach: 'body', zIndex: 10000 }"
        >
          <template #selection="{ item, index }">
            <v-chip :key="index" class="ma-1 d-inline-flex align-center">
              <span>{{ item.raw.name }}</span>
              <IconTrash
                v-if="!isUserDisabled(item.raw)"
                size="16"
                color="red"
                class="mr-2"
                style="cursor: pointer;"
                @click.stop="handleChipClose(item.raw)"
              />
            </v-chip>
          </template>
        </v-select>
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
    <v-row>
      <v-col cols="12" md="3" v-if="props.item.formLetterUrl && permissionsStore.hasMenuPermission('downloadDirectiveReport')">
        <DownloadButton
          :url="props.item.formLetterUrl"
          title="دانلود گزارش ابلاغیه"
          color="secondary"
          variant="tonal"
          filename="directive-report.pdf"
        />
      </v-col>
      <v-col cols="12" md="3" v-if="props.item.expertReportUrl && permissionsStore.hasMenuPermission('downloadExpertReport')">
        <DownloadButton
          :url="props.item.expertReportUrl"
          title="دانلود گزارش کارشناسی"
          color="secondary"
          variant="tonal"
          filename="expert-report.pdf"
        />
      </v-col>
      <v-col cols="12" md="3" v-if="props.item.report1016Url && permissionsStore.hasMenuPermission('download1016')">
        <DownloadButton
          :url="props.item.report1016Url"
          title="دانلود فرم 1016"
          color="secondary"
          variant="tonal"
          filename="form-1016.pdf"
        />
      </v-col>
      <v-col cols="12" md="3" v-if="props.item.formCreditApprovalUrl && permissionsStore.hasMenuPermission('formCreditApprovalUrl')">
        <DownloadButton
          :url="props.item.formCreditApprovalUrl"
          title="دانلود فرم پیش مصوبه اعتبارات"
          color="secondary"
          variant="tonal"
          filename="credit-approval-form.pdf"
        />
      </v-col>
      <v-col cols="12" md="3" v-if="props.item.expertReportUrl && permissionsStore.hasMenuPermission('reviewExpertReport')">
        <v-switch v-model="props.item.expertReportIsSeen" inset color="primary" hide-details class="me-2" />
        <span>گزارش کارشناسی مشاهده شد</span>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" md="12">
        <ApprovalRequestViewer :loan-request-id="props.item.loanRequestId" />
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" md="12" style="display: flex; justify-content: center; gap: 10px">
        <v-btn variant="tonal" @click="confirmDialog = true" color="primary" :loading="loading" :disabled="!isFormValid">تایید</v-btn>
        <v-btn color="error" @click="emit('close')">انصراف</v-btn>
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
    @confirm="submitForm"
  >
  </ConfirmDialog>
  <v-snackbar v-if="error" v-model="showError" color="error" timeout="2500">
    {{ error }}
  </v-snackbar>
  <v-snackbar v-if="snackbar" v-model="snackbar" :color="snackbarColor" timeout="2500">
    {{ snackbarMessage }}
  </v-snackbar>
</template>
