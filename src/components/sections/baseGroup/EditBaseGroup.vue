<script setup lang="ts">
import apiService from '@/services/apiService';
import axiosInstance from '@/services/axiosInstance';
import { IconDeviceFloppy, IconTrash, IconX } from '@tabler/icons-vue';
import { computed, onMounted, ref, watch } from 'vue';

const emit = defineEmits(['close']);

const snackbarMessage = ref<string>('');
const snackbarColor = ref<string>('');
const snackbar = ref<boolean>(false);
const error = ref<string>('');

const props = defineProps<{
  item: any;
  onSuccess?: () => void;
}>();
console.log(props.item.children)

const id = ref(props.item?.id ?? '');
const name = ref('');
const loading = ref(false);

// Children selection
const childrenOptions = computed(() => props.item?.children || []);
const selectedChildren = ref<any[]>([]);

// Initialize selected children with active items
const initializeChildren = () => {
  if (Array.isArray(childrenOptions.value) && childrenOptions.value.length > 0) {
    const activeChildren = childrenOptions.value.filter((child: any) => child?.active === true);
    selectedChildren.value = [...activeChildren];
  } else {
    selectedChildren.value = [];
  }
};

// Form validation
const required = (v: any) => !!v || 'این فیلد الزامی است';

// Initialize form data when item changes
const initializeFormData = () => {
  if (props.item) {
    name.value = props.item.name || '';
    initializeChildren();
  }
};

// Check if a child item is disabled
const isChildDisabled = (child: any) => {
  return child?.disabled === true;
};

// Handle children selection change - prevent deselection of disabled items
const handleChildrenSelectionChange = (newSelection: any[]) => {
  // Get currently selected disabled children that should remain selected
  const currentDisabledSelected = selectedChildren.value.filter((child: any) => isChildDisabled(child));
  
  // Start with the new selection
  const finalSelection = [...newSelection];
  
  // Ensure all previously selected disabled children remain in the selection
  currentDisabledSelected.forEach((disabledChild: any) => {
    const exists = finalSelection.some((c: any) => c.id === disabledChild.id || c.code === disabledChild.code);
    if (!exists) {
      finalSelection.push(disabledChild);
    }
  });
  
  selectedChildren.value = finalSelection;
};

// Handle chip close - remove child from selection (only if not disabled)
const handleChipClose = (childToRemove: any) => {
  if (!isChildDisabled(childToRemove)) {
    selectedChildren.value = selectedChildren.value.filter((child: any) => {
      // Use id if available, otherwise use code, otherwise direct comparison
      if (childToRemove.id !== undefined && child.id !== undefined) {
        return child.id !== childToRemove.id;
      }
      if (childToRemove.code !== undefined && child.code !== undefined) {
        return child.code !== childToRemove.code;
      }
      return child !== childToRemove;
    });
  }
};

const submitForm = async () => {
  try {
    loading.value = true;
    error.value = '';

    // Validate form
    if (!name.value || name.value.trim() === '') {
      error.value = 'عنوان گروه الزامی است';
      snackbarMessage.value = error.value;
      snackbarColor.value = 'error';
      snackbar.value = true;
      loading.value = false;
      return;
    }

    // Prepare update payload
    const updatePayload = {
      id: id.value,
      name: name.value.trim(),
    };

    // Call update API using the public-category resource
    const response = await apiService(axiosInstance, 'public-category').update(updatePayload);
    
    if (response.status === 200) {
      snackbarMessage.value = 'گروه با موفقیت بروزرسانی شد';
      snackbarColor.value = 'success';
      snackbar.value = true;
      
      // Call success callback if provided
      props.onSuccess?.();
      
      // Close the dialog
      emit('close');
    } else {
      new Error(response.statusText || 'خطا در بروزرسانی گروه');
    }
  } catch (err: any) {
    console.error('Error updating baseGroup:', err);
    error.value = err?.response?.data?.message || err?.message || 'خطا در بروزرسانی گروه';
    snackbarMessage.value = error.value;
    snackbarColor.value = 'error';
    snackbar.value = true;
  } finally {
    loading.value = false;
  }
};

// Watch for item changes and initialize form
watch(() => props.item, initializeFormData, { immediate: true });

onMounted(() => {
  initializeFormData();
});
</script>

<template>
  <form @submit.prevent="submitForm">
    <v-row>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="props.item.groupId"
          label="نوع گروه"
          variant="outlined"
          readonly
          density="comfortable"
        />
      </v-col>
      <v-col cols="12" md="6">
        <v-text-field
          v-model="name"
          label="عنوان گروه"
          variant="outlined"
          density="comfortable"
          :rules="[required]"
          :error-messages="error"
        />
      </v-col>
    </v-row>
    <v-row v-if="childrenOptions.length > 0">
      <v-col cols="12" md="12">
        <v-select
          :model-value="selectedChildren"
          @update:model-value="handleChildrenSelectionChange"
          :items="childrenOptions"
          item-title="description"
          item-value="id"
          label="زیر مجموعه ها"
          variant="outlined"
          return-object
          multiple
          :item-disabled="isChildDisabled"
          density="comfortable"
          :menu-props="{ attach: 'body', zIndex: 10000 }"
        >
          <template #selection="{ item, index }">
            <v-chip :key="index" class="ma-1 d-inline-flex align-center">
              <span>{{ (item.raw as any).description }}</span>
              <IconTrash
                v-if="!isChildDisabled(item.raw as any)"
                size="16"
                color="red"
                class="mr-2"
                style="cursor: pointer;"
                @click.stop="handleChipClose(item.raw as any)"
              />
            </v-chip>
          </template>
        </v-select>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12" md="12" class="d-flex justify-center gap-3">
        <v-btn 
          type="submit" 
          color="primary" 
          :loading="loading"
        >
          <IconDeviceFloppy size="16" class="ml-1" />
          بروزرسانی گروه
        </v-btn>
        <v-btn 
          color="grey" 
          variant="outlined"
          @click="emit('close')"
          :disabled="loading"
        >
          <IconX size="16" class="ml-1" />
          انصراف
        </v-btn>
      </v-col>
    </v-row>
  </form>
  
  <!-- Success/Error Messages -->
  <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="3000" location="top">
    {{ snackbarMessage }}
  </v-snackbar>
</template>

<style scoped>
.gap-3 {
  gap: 12px;
}

:deep(.v-field--readonly .v-field__input) {
  color: #666;
}
</style>
